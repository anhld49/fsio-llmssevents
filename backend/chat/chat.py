import json
import uuid
import yaml
from typing import Any, AsyncIterable
from pydantic import BaseModel

from llm.llm import (
    MAX_MESSAGES_TOKENS_COUNT,
    convert_messages,
    count_tokens_from_messages,
    truncate_content,
)
from tools.add import add
from tools.divide import divide
from tools.exec_python import exec_python
from tools.multiply import multiply
from tools.query_titanic import query_titanic
from tools.search_IPCC import search_IPCC
from tools.weather import get_weather
from .context import chat_context_var

MAX_ITERATIONS = 5

all_functions = {
    "add": add,
    "divide": divide,
    "exec_python": exec_python,
    "get_weather": get_weather,
    "multiply": multiply,
    "query_titanic": query_titanic,
    "search_IPCC": search_IPCC,
}


class ChatEvent(BaseModel):
    type: str


class ChunkEvent(ChatEvent):
    type: str = "llm_chunk"
    content: str


class NewMessageEvent(ChatEvent):
    type: str = "new_message"
    message: Any


class MessagePatchEvent(ChatEvent):
    type: str = "message_patch"
    message_id: str
    patch: Any


async def process_chat_with_tools(init_messages, chat, tools=[]) -> AsyncIterable[str]:
    emit_event, _, _ = chat_context_var.get()
    messages = init_messages.copy()

    available_functions = {
        key: value for key, value in all_functions.items() if key in tools
    }
    # https://python.langchain.com/docs/modules/model_io/chat/function_calling
    if len(available_functions):
        chat = chat.bind_tools(available_functions.values())

    completion_count = 0

    while completion_count < MAX_ITERATIONS:
        completion_count += 1
        message_id = str(uuid.uuid4())
        new_assistant_message = {
            "role": "assistant",
            "content": "",
            "events": [],
            "tool_calls": [],
            "id": message_id,
        }
        await emit_event(NewMessageEvent(message={**new_assistant_message}))
        truncated_messages = truncate_message(messages)
        response_content, tool_calls = await complete(chat, truncated_messages)
        messages.append(new_assistant_message)
        new_assistant_message["content"] = response_content
        new_assistant_message["tool_calls"] = tool_calls
        await emit_event(
            MessagePatchEvent(
                message_id=message_id,
                patch=[{"op": "add", "path": "/tool_calls", "value": tool_calls}],
            )
        )

        if not tool_calls:
            break

        # extend conversation with assistant's reply
        # above needed or Invalid parameter: messages with role 'tool' must be a response to a preceding message with 'tool_calls'.
        # https://community.openai.com/t/new-api-changes-on-chat-completion-broke-some-previous-working-stuff/504311
        for tool_call in tool_calls:
            if tool_call["type"] != "function":
                continue
            new_tool_message = await process_tool_call(tool_call, message_id)
            messages.append(new_tool_message)


def truncate_message(messages):
    for message in messages:
        message["content"] = truncate_content(message["content"])
    while (
        count_tokens_from_messages(
            [
                {"role": message["role"], "content": message["content"]}
                for message in messages
            ]
        )
        > MAX_MESSAGES_TOKENS_COUNT
    ):
        messages = messages[1:]
    return messages


async def process_tool_call(tool_call, message_id):
    emit_event, _, _ = chat_context_var.get()
    function_response = ""
    function_response = await call_tool(tool_call, message_id=message_id)
    new_content = truncate_content(
        (
            function_response
            if function_response is str
            else yaml.dump(function_response)
        ),
        tokens_max=4000,
    )
    new_tool_message = {
        "id": str(uuid.uuid4()),
        "role": "tool",
        "tool_call_id": tool_call["id"],
        "content": new_content,
    }
    await emit_event(NewMessageEvent(message={**new_tool_message}))
    return new_tool_message


async def call_tool(tool_call, message_id):
    emit_event, _, _ = chat_context_var.get()
    function_name = tool_call["function"]["name"]
    tool_call_id = tool_call["id"]
    function_to_call = all_functions[function_name]
    function_args = json.loads(tool_call["function"]["arguments"])
    await emit_event(
        MessagePatchEvent(
            message_id=message_id,
            patch=[
                {
                    "op": "add",
                    "path": "/events/-",
                    "value": {
                        "status": "loading",
                        "name": function_name,
                        "args": function_args,
                        "tool_call_id": tool_call_id,
                    },
                }
            ],
        )
    )
    try:
        function_response = await function_to_call(**function_args)
        await emit_event(
            MessagePatchEvent(
                message_id=message_id,
                patch=[
                    {
                        "op": "add",
                        "path": "/events/-",
                        "value": {
                            "status": "success",
                            "name": function_name,
                            "args": function_args,
                            "data": function_response,
                            "tool_call_id": tool_call_id,
                        },
                    }
                ],
            )
        )
    except Exception as e:
        await emit_event(
            MessagePatchEvent(
                message_id=message_id,
                patch=[
                    {
                        "op": "add",
                        "path": "/events/-",
                        "value": {
                            "status": "error",
                            "name": function_name,
                            "args": function_args,
                            "error_message": str(e),
                            "tool_call_id": tool_call_id,
                        },
                    }
                ],
            )
        )
    return function_response


async def complete(chat, messages):
    emit_event, _, _ = chat_context_var.get()
    response_content = ""
    tool_calls = []
    # https://github.com/langchain-ai/langchain/blob/ddaf9de169e629ab3c56a76b2228d7f67054ef04/libs/core/langchain_core/tracers/log_stream.py#L89-L119
    # https://python.langchain.com/docs/modules/agents/how_to/streaming
    # https://python.langchain.com/docs/expression_language/interface#async-stream-intermediate-steps
    chat_messages = convert_messages(messages)
    async for patch in chat.astream_log(chat_messages):
        for op in patch.ops:
            if op["op"] == "add" and op["path"] == "/streamed_output/-":
                content = (
                    op["value"] if isinstance(op["value"], str) else op["value"].content
                )  # output format is not stable depending on langchain subclass
                if content:
                    await emit_event(ChunkEvent(content=content))
            if op["op"] == "replace" and op["path"] == "/final_output":
                if "tool_calls" in getattr(op["value"], "additional_kwargs", {}):
                    tool_calls = op["value"].additional_kwargs["tool_calls"]
                response_content = (
                    op["value"] if isinstance(op["value"], str) else op["value"].content
                )
    return response_content, tool_calls

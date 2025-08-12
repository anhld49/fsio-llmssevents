import asyncio
from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Any, List, Optional
from fastapi.responses import (
    StreamingResponse,
)  # https://fastapi.tiangolo.com/advanced/custom-response/#streamingresponse


from chat.context import build_chat_context, chat_context_var
from llm.llm import get_chat
from chat.chat import ChatEvent, process_chat_with_tools


chat_router = APIRouter()


class Message(BaseModel):
    id: str
    role: str
    content: str
    tool_calls: Optional[List[Any]] = None
    tool_call_id: Optional[str] = None


# https://fastapi.tiangolo.com/tutorial/schema-extra-example/
class ChatPayload(BaseModel):
    messages: List[Message]
    model_name: Optional[str] = "gpt-4o-mini"
    tools: Optional[List[str]] = []

    model_config = {
        "json_schema_extra": {
            "examples": [
                {"messages": [{"id": "0", "role": "user", "content": "Who are you?"}]}
            ]
        }
    }


@chat_router.post("/api/chat")
async def stream(request: Request, payload: ChatPayload):
    messages = [
        {
            "id": message.id,
            "role": message.role,
            "content": message.content,
            "tool_calls": message.tool_calls,
            "tool_call_id": message.tool_call_id,
        }
        for message in payload.messages
    ]
    tools = payload.tools
    model_name = payload.model_name
    chat = get_chat(model_name=model_name)
    return StreamingResponse(
        send_chat_events(messages, chat, tools=tools),
        media_type="text/event-stream",
    )


async def send_chat_events(messages: List[str], chat, tools=[]):
    emit_event, close, queue = build_chat_context()
    chat_context_token = chat_context_var.set((emit_event, close, queue))
    task = asyncio.create_task(process_chat_with_tools(messages, chat, tools))

    async for chat_event in pass_chat_events(task, queue, close):
        print("chat_event", chat_event)
        yield chat_event

    chat_context_var.reset(chat_context_token)


async def pass_chat_events(task, queue, close):
    try:
        monitor_task = asyncio.create_task(monitor_task_completion(task, close))
        while True:
            if task.done() and queue.empty():
                break
            event = await queue.get()
            if isinstance(event, ChatEvent):
                event_json = event.model_dump_json()
                yield f"data: {event_json}\n\n"
            queue.task_done()

    finally:
        if not monitor_task.done():
            monitor_task.cancel()  # Cancel the monitoring task if it's still running


async def monitor_task_completion(task, close):
    """
    Awaits the provided task to complete and then calls the close function to clean up resources.
    """
    await task
    await close()

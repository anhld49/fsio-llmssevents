import pytest
from chat.chat import ChunkEvent, NewMessageEvent, process_chat_with_tools
from chat.context import chat_context_var


from langchain_community.llms.fake import FakeListLLM


@pytest.mark.asyncio
async def test_process_chat_with_tools():
    chat = FakeListLLM(responses=["Hello World!"])
    queue = []

    async def emit_event(event):
        queue.append(event)

    chat_context_token = chat_context_var.set((emit_event, lambda: None, queue))

    await process_chat_with_tools(
        init_messages=[{"role": "user", "content": "Say something!"}], chat=chat
    )

    assert isinstance(
        queue[0], NewMessageEvent
    ), "First event should be a NewMessageEvent"
    assert queue[0].message == {
        "role": "assistant",
        "content": "",
        "events": [],
        "tool_calls": [],
        "id": queue[0].message["id"],
    }, "First event's message structure does not match"
    assert isinstance(queue[1], ChunkEvent), "Second event should be a ChunkEvent"
    assert (
        queue[1].content == "Hello World!"
    ), "Second event's content does not match 'Hello World!'"
    chat_context_var.reset(chat_context_token)

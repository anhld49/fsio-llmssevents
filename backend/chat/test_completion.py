import pytest
from chat.completion import send_completion_events

from langchain_community.llms.fake import FakeListLLM


@pytest.mark.asyncio
async def test_completions():
    chat = FakeListLLM(responses=["Hello World!"])

    events = []
    async for event in send_completion_events(
        messages=[{"role": "user", "content": "Say something!"}], chat=chat
    ):
        events.append(event)

    assert len(events) == 1, "Expected exactly one event"
    assert events[0] == 'data: {"type": "llm_chunk", "content": "Hello World!"}\n\n'

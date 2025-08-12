import asyncio
import contextvars

CLOSING_REF = object()  # Use a unique object to signal closure

chat_context_var = contextvars.ContextVar("chat_context")


def build_chat_context():
    queue = asyncio.Queue()

    async def emit_event(event):
        await queue.put(event)

    async def close():
        await queue.put(CLOSING_REF)

    return emit_event, close, queue

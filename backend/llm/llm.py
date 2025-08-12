import tiktoken

from langchain_openai import ChatOpenAI

# https://python.langchain.com/docs/integrations/platforms/openai
from langchain_core.messages import (
    AIMessage,
    HumanMessage,
    SystemMessage,
    ToolMessage,
)


MODEL_CONTEXT_SIZE = 16000
RESERVED_TOKENS_COUNT = 4000  # tokens we keep available for the completion.
MAX_MESSAGES_TOKENS_COUNT = MODEL_CONTEXT_SIZE - RESERVED_TOKENS_COUNT


def get_chat(model_name="gpt-4o-mini"):
    # OPENAI_API_KEY is read from environment variables
    chat = ChatOpenAI(model_name=model_name)
    return chat


# convert to Langchain
def convert_messages(messages):
    chat_messages = []
    for message in messages:
        if message["role"] == "assistant":
            additional_kwargs = {}
            if message.get("tool_calls") is not None and len(message["tool_calls"]):
                additional_kwargs["tool_calls"] = message["tool_calls"]
            chat_messages.append(
                AIMessage(
                    content=message["content"],
                    additional_kwargs=additional_kwargs,
                )
            )
        elif message["role"] == "user":
            chat_messages.append(HumanMessage(content=message["content"]))
        elif message["role"] == "tool":
            chat_messages.append(
                ToolMessage(
                    tool_call_id=message["tool_call_id"],
                    content=message["content"],
                )
            )
        elif message["role"] == "system":
            chat_messages.append(SystemMessage(content=message["content"]))
    return chat_messages


def truncate_content(content: str, tokens_max=MAX_MESSAGES_TOKENS_COUNT) -> str:
    enc = tiktoken.get_encoding("cl100k_base")
    return enc.decode(
        enc.encode(content)[: tokens_max - 10]
    )  # leaving some place for special tokens


# https://platform.openai.com/docs/guides/gpt/managing-tokens
def count_tokens_from_messages(messages, model="gpt-4o-mini-0613"):
    """Returns the number of tokens used by a list of messages."""
    try:
        encoding = tiktoken.encoding_for_model(model)
    except KeyError:
        encoding = tiktoken.get_encoding("cl100k_base")
    if model == "gpt-4o-mini-0613":  # note: future models may deviate from this
        num_tokens = 0
        for message in messages:
            num_tokens += (
                4  # every message follows <im_start>{role/name}\n{content}<im_end>\n
            )
            for key, value in message.items():
                num_tokens += len(encoding.encode(value))
                if key == "name":  # if there's a name, the role is omitted
                    num_tokens += -1  # role is always required and always 1 token
        num_tokens += 2  # every reply is primed with <im_start>assistant
        return num_tokens
    else:
        raise NotImplementedError(
            f"""num_tokens_from_messages() is not presently implemented for model {model}.
  See https://github.com/openai/openai-python/blob/main/chatml.md for information on how messages are converted to tokens."""
        )

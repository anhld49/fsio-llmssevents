import { describe, it } from "vitest";
import { render } from "@testing-library/react";
import { Chat, useChat } from "./useChat";
import { act } from "react-dom/test-utils";
import { buildSSE, buildMockStream } from "../streaming/mock";
import { UseChatQuery } from "../llm/types";

describe("useChat", () => {
  it("returns an array", () => {
    const chat = setup();

    act(() => chat.setInput("Hello, world!"));

    expect(chat.input).toEqual("Hello, world!");
  });
  it("clear input on submit", async () => {
    const chat = setup();
    act(() => chat.setInput("Hello, world!"));

    await act(async () => chat.submit());

    expect(chat.input).toEqual("");
  });
  it("add input to messages on submit", async () => {
    const chat = setup();
    act(() => chat.setInput("Hello, world!"));

    await act(async () => chat.submit());

    expect(
      chat.messages.filter(({ role }) => role === "user").at(-1)?.content,
    ).toEqual("Hello, world!");
  });
  it("should clear input on reset", async () => {
    const chat = setup();
    act(() => chat.setInput("Hello, world!"));

    act(() => chat.reset());

    expect(chat.input).toEqual("");
  });
  it("should clear messages on reset", async () => {
    const chat = setup();
    act(() => chat.setInput("Hello, world!"));
    await act(async () => chat.submit());

    act(() => chat.reset());

    expect(chat.messages).toEqual([]);
  });
  it("should not be loading after task completion", async () => {
    const chat = setup();
    act(() => chat.setInput("Hello, world!"));

    await act(async () => chat.submit());

    expect(chat.isLoading).toEqual(false);
  });
  it("should be in error state if fetch fails", async () => {
    const chat = setup({
      useChatQuery: () => ({
        data: undefined,
        isLoading: false,
        isError: true,
      }),
    });
    act(() => chat.setInput("Hello, world!"));

    await act(async () => chat.submit());

    expect(chat.isError).toBeTruthy();
  });
  it("should return assistant message", async () => {
    const { reader, controller } = buildMockStream();
    const chat = setup({
      useChatQuery: () => ({ isLoading: false, isError: false, data: reader }),
    });
    act(() => chat.setInput("Who are you?"));

    await act(async () => chat.submit());
    await act(async () => {
      controller.enqueue(
        buildSSE({
          field: "data",
          value: {
            type: "new_message",
            message: { id: "0", role: "assistant", content: "" },
          },
        }),
      );
      controller.enqueue(
        buildSSE({
          field: "data",
          value: { type: "llm_chunk", content: "I am a chat bot" },
        }),
      );
    });

    expect(chat.messages.at(-1)?.role).toEqual("assistant");
    expect(chat.messages.at(-1)?.content).toEqual("I am a chat bot");
    await act(() => controller.close());
  });
  it("should return concatenated assistant message", async () => {
    const { reader, controller } = buildMockStream();
    const chat = setup({
      useChatQuery: () => ({ isLoading: false, isError: false, data: reader }),
    });
    act(() => chat.setInput("Who are you?"));

    await act(async () => chat.submit());
    await act(async () => {
      controller.enqueue(
        buildSSE({
          field: "data",
          value: {
            type: "new_message",
            message: { id: "0", role: "assistant", content: "" },
          },
        }),
      );
      controller.enqueue(
        buildSSE({
          field: "data",
          value: { type: "llm_chunk", content: "I am" },
        }),
      );
    });
    await act(async () => {
      controller.enqueue(
        buildSSE({
          field: "data",
          value: { type: "llm_chunk", content: " a chat bot" },
        }),
      );
    });

    expect(chat.messages.at(-1)?.role).toEqual("assistant");
    expect(chat.messages.at(-1)?.content).toEqual("I am a chat bot");
    await act(() => controller.close());
  });
  it("should be loading as stream is still open", async () => {
    const { reader, controller } = buildMockStream();
    const chat = setup({
      useChatQuery: () => ({ isLoading: false, isError: false, data: reader }),
    });
    act(() => chat.setInput("Who are you?"));

    await act(async () => chat.submit());
    await act(async () => {
      controller.enqueue(
        buildSSE({
          field: "data",
          value: {
            type: "new_message",
            message: { id: "0", role: "assistant", content: "" },
          },
        }),
      );
      controller.enqueue(
        buildSSE({
          field: "data",
          value: { type: "llm_chunk", content: "I am" },
        }),
      );
    });

    expect(chat.isLoading).toBeTruthy();
    await act(() => controller.close());
  });
  it("should stop reading on cancel", async () => {
    const { reader, controller } = buildMockStream();
    const chat = setup({
      useChatQuery: () => ({ isLoading: false, isError: false, data: reader }),
    });
    act(() => chat.setInput("Who are you?"));
    await act(async () => chat.submit());
    await act(async () => {
      controller.enqueue(
        buildSSE({
          field: "data",
          value: {
            type: "new_message",
            message: { id: "0", role: "assistant", content: "" },
          },
        }),
      );
      controller.enqueue(
        buildSSE({
          field: "data",
          value: { type: "llm_chunk", content: "I am" },
        }),
      );
    });

    await act(() => chat.cancel());
    await act(async () => {
      try {
        controller.enqueue(
          buildSSE({
            field: "data",
            value: { type: "llm_chunk", content: " a chat bot" },
          }),
        );
      } catch (e) {
        // controller already closed
      }
    });

    expect(chat.messages.at(-1)?.role).toEqual("assistant");
    expect(chat.messages.at(-1)?.content).toEqual("I am");
  });
});

// https://kentcdodds.com/blog/how-to-test-custom-react-hooks
function setup({
  useChatQuery = buildUseChatMockQuery(),
}: {
  useChatQuery?: UseChatQuery;
} = {}): Chat {
  const returnVal = {} as any;
  function TestComponent() {
    const chat = useChat({ useChatQuery });
    Object.assign(returnVal, chat);
    return null; // No need to render anything
  }
  render(<TestComponent />);
  return returnVal;
}

function buildUseChatMockQuery() {
  const { reader, controller } = buildMockStream();
  controller.close();
  return () => ({
    data: reader,
    isLoading: false,
    isError: false,
  });
}

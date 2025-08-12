import { useCallback, useEffect, useState } from "react";
import { useChatQuery as useChatAPIQuery } from "@/queries/useChatQuery";
import { ServerSentEvent, readTextStream } from "@/streaming/readTextStream";
import { LLMChunkSchema, UseChatQuery } from "../llm/types";

interface Message {
  id: string;
  role: "system" | "user" | "assistant";
  content: string;
}

const defaultMessages: Message[] = [];

export interface Chat {
  input: string;
  isLoading: boolean;
  isError: boolean;
  messages: Message[];
  cancel: () => void;
  submit: () => void;
  reset: () => void;
  setInput: React.Dispatch<React.SetStateAction<string>>;
}

/**
 * @deprecated This method exists for pedagogical purposes
 */
export function useSimpleChat({
  useChatQuery = useChatAPIQuery,
  initMessages = defaultMessages,
  endpoint = "/api/simple-chat",
}: {
  useChatQuery?: UseChatQuery;
  initMessages?: Message[];
  endpoint?: string;
} = {}): Chat {
  const [isReading, setIsReading] = useState(false);
  const [input, setInput] = useState<string>("");
  const [inputMessages, setInputMessages] = useState<Message[]>(initMessages);
  const [messages, setMessages] = useState<Message[]>(initMessages);
  const [error, setError] = useState<any>(null);

  const {
    data: reader,
    isLoading,
    isError,
  } = useChatQuery({ messages: inputMessages, endpoint });

  useEffect(() => {
    if (reader === undefined) return;
    setIsReading(true);
    readTextStream({
      reader,
      onEvent: (event: ServerSentEvent) => {
        const { field, value: rawValue } = event;
        if (field === "data") {
          const LLMChunk = LLMChunkSchema.safeParse(rawValue);
          if (LLMChunk.success) {
            setMessages((prev) => {
              const lastMessage = prev
                .filter(({ role }) => role === "assistant")
                .at(-1);
              if (!lastMessage) return prev;
              const newContent = lastMessage.content + LLMChunk.data.content;
              return [
                ...prev.slice(0, -1),
                { ...lastMessage, content: newContent },
              ];
            });
          }
        }
      },
    })
      .then(() => setIsReading(false))
      .catch((err: any) => {
        console.log("Error reading stream: ", err);
        setError(err);
        setIsReading(false);
      });

      return () => {
        if (reader) reader?.cancel();
      }
  }, [reader]);

  const reset = useCallback(() => {
    setInput("");
    if (reader) {
      reader?.cancel();
    }
    setInputMessages(initMessages)
    setMessages(initMessages);
  }, [initMessages, reader]);

  const cancel = useCallback(() => {
    if (reader) {
      reader?.cancel();
    }
  }, [reader]);

  const submit = useCallback(() => {
    setInput("");
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input,
    };
    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: ""
    };
    setInputMessages((prev) => [...prev, userMessage]);
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
  }, [input]);

  return {
    messages,
    isLoading: isReading || isLoading,
    isError: !!error || isError,
    input,
    cancel,
    reset,
    setInput,
    submit,
  };
}

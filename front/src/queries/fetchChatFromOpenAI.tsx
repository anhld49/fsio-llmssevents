import { Message } from "postcss";

const openAiApiKey = import.meta.env.VITE_OPEN_AI_KEY;
const endpointUrl = "https://api.openai.com/v1/chat/completions";

// WARNING: this code is for demonstration purposes, api calls should be done in the backend to avoid leaking credentials!
export async function fetchChatFromOpenAI({
  messages,
}: {
  messages: Message[];
}) {
  const data = {
    model: "gpt-4o-mini",
    messages,
    stream: true,
  };

  const fetchOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${openAiApiKey}`,
    },
    body: JSON.stringify(data),
  };

  const response = await fetch(endpointUrl, fetchOptions);
  if (!response || !response.ok || !response.body) {
    throw new Error(`Invalid response: ${response}`);
  }

  // This data is a ReadableStream
  // https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream
  const readableStream = response.body;
  return readableStream.getReader();
}

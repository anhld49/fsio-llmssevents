import { Add } from "@/tools/Add.tsx";
import { Multiply } from "@/tools/Multiply.tsx";
import { Weather } from "@/tools/Weather.tsx";
import { Chat } from "../chat/Chat.tsx";
import { ToolEvent } from "@/llm/types.tsx";
import { Config, Layout, MainContent } from "@/layout/Layout.tsx";
import { useState } from "react";
import { Divide } from "@/tools/Divide.tsx";

export function ChatWithToolsView() {
  const description = (
    <div>
      This demonstrate the capabilities of a language model to act as an
      orchestrator, efficiently utilizing various tools to solve problems
      dynamically.
      <br />
      <br />
      This is a demanding use-case that requires state-of-art models, here we
      use GPT-4.
      <br />
      <br />
      The following tools are made available to the model:
      <ul>
        <li> - Open Weather Map API</li>
        <li> - Addition function</li>
        <li> - Division function</li>
        <li> - Multiplication function</li>
      </ul>
      <br />
      <b>Question: </b>What is the average of the temperature of Tokyo and
      Paris?
      <b>Tools: </b>Open Weather Map API (x2), Addition, Division
    </div>
  );
  const config = <Config title="LLM With Tools" description={description} />;

  return (
    <Layout>
      <MainContent config={config}>
        <ChatWithTools />
      </MainContent>
    </Layout>
  );
}

export function ChatWithTools() {
  const id = useUUID();
  return (
    <Chat
      tools={[
        { name: "add", UI: (event: ToolEvent) => <Add {...event} /> },
        { name: "multiply", UI: (event: ToolEvent) => <Multiply {...event} /> },
        { name: "divide", UI: (event: ToolEvent) => <Divide {...event} /> },
        {
          name: "get_weather",
          UI: (event: ToolEvent) => <Weather {...event} />,
        },
      ]}
      initMessages={[
        {
          id,
          role: "system",
          content: `You are an assistant equipped with multiple tools.
           Always explain your actions, review tool usage to make sure the answer is correct.`,
        },
      ]}
      modelName="gpt-4o"
    />
  );
}

function useUUID() {
  const [uuid] = useState(() => crypto.randomUUID());
  return uuid;
}

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StreamedText } from "@/llm/StreamedText";
import { useCompletion } from "@/completion/useCompletion";
import { Message } from "@/llm/types";
import { Layout, MainContent, ContentContainer, Config } from "@/layout/Layout";

export function CompletionView() {
  const description = (
    <p>
      The Emoji conversion feature uses a large language model to convert text
      to emojis.
      <br />
      <br />
      This is a simple completion use-case, adaptable to various situations:
      <br />
      - build a spell-checker
      <br />
      - generate a title for a chat conversation
      <br />
      ...and more.
      <br />
      <br />
      <b>english: </b>To be or not to be
      <br />
      <b>emojis: </b>🤔🐝🚫🐝
    </p>
  );
  const config = <Config title="Emojify" description={description} />;

  return (
    <Layout>
      <MainContent config={config}>
        <ContentContainer>
          <Completion />
        </ContentContainer>
      </MainContent>
    </Layout>
  );
}

function Completion() {
  const [value, setValue] = useState<string>("To be or not to be.");
  const [text, setText] = useState<string>("");
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ height: "calc(100% - 57px)" }}
    >
      <div className="w-72">
        <div className="flex items-center space-x-2">
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Enter your text."
            type="text"
          />
          <Button onClick={() => setText(value)}>Emojify 🪄</Button>
        </div>
        <div className="m-2 h-8">{text ? <Emojis text={text} /> : null}</div>
      </div>
    </div>
  );
}

function Emojis({ text }: { text: string }) {
  const messages: Message[] = useMemo(() => {
    return [
      {
        id: crypto.randomUUID(),
        role: "system",
        content: "Convert text to Emoji",
      },
      { id: crypto.randomUUID(), role: "user", content: `${text}` },
    ];
  }, [text]);
  const { data, isLoading, isError } = useCompletion({ messages });
  if (isError) return <>Error!</>;
  return <StreamedText text={data ?? ""} isLoading={isLoading} />;
}

import { MainContent, Config, Layout } from "@/layout/Layout";
import { Chat } from "./Chat";

export function ChatView() {
  const description = (
    <p>
      The Chat feature, popularized by ChatGPT, utilizes a language model to
      engage in text-based dialogue.
      <br />
      <br />
      It's a flexible tool that can be adapted for multiple use cases:
      <br />
      - simulate interactive narratives or role-playing scenarios
      <br />
      - provide learning assistance through Q&A sessions
      <br />
      - serve as a platform for brainstorming or idea generation
      <br />
      ...and much more.
      <br />
      <br />
      <b>User:</b> Can you explain the theory of relativity?
      <br />
      <b>Assistant:</b> Sure, the theory of relativity, proposed by Albert
      Einstein, encompasses two interrelated theories: special relativity and
      general relativity...
    </p>
  );
  const config = <Config title="Chat" description={description} />;

  return (
    <Layout>
      <MainContent config={config}>
        <Chat />
      </MainContent>
    </Layout>
  );
}

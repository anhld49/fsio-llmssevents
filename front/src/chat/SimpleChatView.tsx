import { MainContent, Config, Layout } from "@/layout/Layout";
import { SimpleChat } from "./SimpleChat";

/**
 * @deprecated This method exists for pedagogical purposes
 */
export function SimpleChatView() {
  const description = (
    <p>
      The Chat feature, popularized by ChatGPT, utilizes a language model to
      engage in text-based dialogue.
    </p>
  );
  const config = <Config title="Chat" description={description} />;

  return (
    <Layout>
      <MainContent config={config}>
        <SimpleChat />
      </MainContent>
    </Layout>
  );
}

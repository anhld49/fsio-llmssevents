import { MainContent, Config, Layout } from "@/layout/Layout";
import { SimpleChat } from "./SimpleChat";

/**
 * @deprecated This method exists for pedagogical purposes
 */
export function SimpleRagView() {
    const description = (
        <p>
          Retrieval-Augmented Generation (RAG) is a pattern that combines the
          strengths of a language model with the retrieval of relevant documents to
          generate responses.
          <br />
          <br />
          In this case, the RAG system uses the IPCC report as a knowledge source,
          allowing the model to pull in specific data and findings to support its
          answers on environmental topics.
          <br />
          <br />
          <b>Question: </b> What are the projected effects of climate change on
          ocean levels?
          <br />
          <b>Response: </b> According to the latest IPCC report, global sea levels
          are projected to continue rising due to thermal expansion and ice loss
          from glaciers and ice sheets. This can lead to increased coastal flooding
          in many regions of the world.
        </p>
      );
  const config = <Config title="Chat" description={description} />;

  return (
    <Layout>
      <MainContent config={config}>
        <SimpleChat endpoint="/api/simple-rag"/>
      </MainContent>
    </Layout>
  );
}

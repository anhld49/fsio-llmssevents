import { Chat } from "@/chat/Chat";
import { Config, Layout, MainContent } from "@/layout/Layout";
import { SearchIPCC } from "@/tools/SearchIPCC";
import { useState } from "react";

export function RAGView() {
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
  const config = (
    <Config title="Climate Question Answering" description={description} />
  );

  return (
    <Layout>
      <MainContent config={config}>
        <RAG />
      </MainContent>
    </Layout>
  );
}

function RAG() {
  const id = useUUID();
  return (
    <Chat
      tools={[{ name: "search_IPCC", UI: SearchIPCC }]}
      initMessages={[
        {
          id,
          role: "system",
          content: `You are question answering assistant using IPCC report to answer question about climate change. 
            
            Use markdown to structure your answer, include quote and source when relevant.`,
        },
      ]}
    />
  );
}

function useUUID() {
  const [uuid] = useState(() => crypto.randomUUID());
  return uuid;
}

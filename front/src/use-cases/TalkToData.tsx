import { ToolEvent } from "@/llm/types.tsx";
import { Chat } from "../chat/Chat.tsx";
import { Config, Layout, MainContent } from "@/layout/Layout.tsx";
import { SQL } from "@/tools/SQL.tsx";
import { ExecPython } from "@/tools/ExecPython.tsx";
import { useState } from "react";

export function TalkToDataView() {
  const description = (
    <p>
      This assistant is designed to execute SQL queries on the Titanic Dataset,
      enabling advanced data analysis capabilities.
      <br />
      <br />
      By integrating SQL execution, the assistant can answer complex questions
      about the dataset.
      <br />
      <br />
      <b>Query:</b> What gender was most likely to survive? Make a chart.
      <br />
      <b>Response:</b> Executes an SQL query to determine which gender had a
      higher survival rate. Then makes a chart with matplotlib.
    </p>
  );
  const config = <Config title="Talk to Data" description={description} />;

  return (
    <Layout>
      <MainContent config={config}>
        <TalkToData />
      </MainContent>
    </Layout>
  );
}

function TalkToData() {
  const id = useUUID();
  return (
    <Chat
      modelName="gpt-4o"
      initMessages={[
        {
          id,
          role: "system",
          content: `As a data analyst, respond to questions regarding the Titanic dataset and generate charts as required.
          Remarks:
          - you can build chart with matplotlib, the show() function will work.
          - the user will see the image from show(), do not display the image yourself.
          `,
        },
      ]}
      tools={[
        {
          name: "query_titanic",
          UI: (event: ToolEvent) => <SQL {...event} />,
        },
        {
          name: "exec_python",
          UI: (event: ToolEvent) => <ExecPython {...event} />,
        },
      ]}
    />
  );
}

function useUUID() {
  const [uuid] = useState(() => crypto.randomUUID());
  return uuid;
}

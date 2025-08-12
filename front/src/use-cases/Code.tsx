import { ToolEvent } from "@/llm/types.tsx";
import { Chat } from "../chat/Chat.tsx";
import { ExecPython } from "@/tools/ExecPython.tsx";
import { Config, Layout, MainContent } from "@/layout/Layout.tsx";

export function CodeView() {
  const description = (
    <p>
      This assistant is equipped to execute Python code directly in response to
      user queries.
      <br />
      <br />
      Integrating Python execution allows the assistant to perform complex
      calculations and automate tasks which significantly expands its
      capability.
      <br />
      <br />
      <b>Query: </b> Compute F(100), F being the fibonacci sequence
      <br />
      <b>Response: </b> Python code to compute the response
    </p>
  );
  const config = <Config title="Code execution" description={description} />;

  return (
    <Layout>
      <MainContent config={config}>
        <Code />
      </MainContent>
    </Layout>
  );
}

function Code() {
  return (
    <Chat
      tools={[
        {
          name: "exec_python",
          UI: (event: ToolEvent) => <ExecPython {...event} />,
        },
      ]}
    />
  );
}

import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CompletionView } from "./completion/Completion.tsx";
import { RAGView } from "./use-cases/RAG.tsx";
import { CodeView } from "./use-cases/Code.tsx";
import { ChatWithToolsView } from "./use-cases/ChatWithTools.tsx";
import { Layout, MainContent } from "@/layout/Layout.tsx";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import { ChatView } from "./chat/ChatView.tsx";
import { SimpleChatView } from "./chat/SimpleChatView.tsx";
import { SimpleRagView } from "./chat/SimpleRagView.tsx";
import { TalkToDataView } from "./use-cases/TalkToData.tsx";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    path: "/",
    element: <CompletionView />,
  },
  {
    path: "completion",
    element: <CompletionView />,
  },
  { path: "simple-chat", element: <SimpleChatView /> },
  { path: "simple-rag", element: <SimpleRagView /> },
  {
    path: "chat",
    element: <ChatView />,
  },
  {
    path: "rag",
    element: <RAGView />,
  },
  {
    path: "llm-with-tools",
    element: <ChatWithToolsView />,
  },
  {
    path: "code",
    element: <CodeView />,
  },
  {
    path: "talk-to-data",
    element: <TalkToDataView />,
  },
  {
    path: "layout",
    element: (
      <Layout>
        <MainContent />
      </Layout>
    ),
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <TooltipProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </TooltipProvider>
  </React.StrictMode>,
);

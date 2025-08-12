import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useChat } from "@/chat/useChat";
import { Message } from "@/llm/types";
import { MessageGroupList } from "./MessageGroupList";
import { Label } from "@/components/ui/label";
import { CornerDownLeft } from "lucide-react";

export interface Tool {
  name: string;
  UI?: (props: any) => JSX.Element;
}

const defaultInitMessages: Message[] = [];
const defaultTools: Tool[] = [];

export function Chat({
  tools = defaultTools,
  initMessages = defaultInitMessages,
  modelName,
}: {
  tools?: Tool[];
  initMessages?: Message[];
  modelName?: string;
}) {
  const { messages, submit, input, setInput, isLoading } = useChat({
    initMessages,
    tools: tools.map(({ name }) => name),
    modelName,
  });
  return (
    <div className="relative flex h-full min-h-[50vh] flex-col overflow-hidden rounded-xl bg-muted/50 lg:col-span-2">
      <div
        className="flex flex-1 flex-col overflow-y-scroll"
        style={{ maxHeight: "calc(100vh - 58px - 32px - 16px - 116px)" }}
      >
        <MessageGroupList
          messages={messages}
          isLoading={isLoading}
          tools={tools}
        />
      </div>
      <form
        className="relative mx-4 overflow-hidden rounded-lg border bg-background focus-within:ring-1 focus-within:ring-ring"
        x-chunk="dashboard-03-chunk-1"
      >
        <Label htmlFor="message" className="sr-only">
          Message
        </Label>
        <Textarea
          id="message"
          placeholder="Type your message here..."
          className="min-h-12 resize-none border-0 p-3 shadow-none focus-visible:ring-0"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="flex items-center p-3 pt-0">
          <Button
            type="submit"
            size="sm"
            className="ml-auto gap-1.5"
            onClick={() => submit()}
            disabled={isLoading || !input}
          >
            Send Message
            <CornerDownLeft className="size-3.5" />
          </Button>
        </div>
      </form>
    </div>
  );
}

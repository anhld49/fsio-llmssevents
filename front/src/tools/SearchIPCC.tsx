import { Skeleton } from "@/components/ui/skeleton";
import { ToolBox } from "./ToolBox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function SearchIPCC(event: {
  tool_call_id: string;
  status: string;
  data?: any;
  args?: any;
}) {
  if (event.status === "error")
    <ToolBox title="Search in IPCC report">Error!</ToolBox>;
  const query = event.args?.query ?? "??";
  console.log("event.data", event.data);
  return (
    <ToolBox title="Search in IPCC report">
      <Accordion type="single" collapsible>
        <AccordionItem value="item-1" className="border-none">
          <AccordionTrigger className="py-2">
            <span>
              <span className="font-bold">Query: </span>
              {query}
            </span>
          </AccordionTrigger>
          <AccordionContent className="pb-0">
            {event.status === "loading" ? (
              <Skeleton className="h-4 rounded-xl" />
            ) : (
              event.data.map(
                ({ content, metadata }: { content: string; metadata: any }) => {
                  return (
                    <div
                      className="mt-2 border-t border-gray-500 py-2"
                      key={content}
                    >
                      <p>{`${content}`}</p>
                      <br />
                      <div>
                        <a
                          href={metadata.source}
                          className="underline hover:no-underline"
                        >
                          {metadata.name}
                        </a>
                        {` - page ${metadata.page}`}
                      </div>
                    </div>
                  );
                },
              )
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </ToolBox>
  );
}

import { Skeleton } from "@/components/ui/skeleton";
import { ToolBox } from "./ToolBox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

export function SQL(event: {
  tool_call_id: string;
  status: string;
  data?: any;
  args?: any;
}) {
  if (event.status === "error") <ToolBox title="SQL">Error!</ToolBox>;
  const query = event.args?.query ?? "??";
  console.log("event.data", event.data);
  return (
    <ToolBox title="SQL">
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
              <Table>
                <TableBody>
                  {(event.data ?? []).map((values: any[], index: number) => (
                    <TableRow key={index}>
                      {values.map((value: any, index) => (
                        <TableCell key={index}>{value}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </ToolBox>
  );
}

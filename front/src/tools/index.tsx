import { Add } from "./Add";
import { Multiply } from "./Multiply";
import { Weather } from "./Weather";
import { SearchIPCC } from "./SearchIPCC";
import { ExecPython } from "./ExecPython";
import { ToolEvent } from "@/llm/types";

export const allTools = [
  { name: "add", UI: (event: ToolEvent) => <Add {...event} /> },
  { name: "multiply", UI: (event: ToolEvent) => <Multiply {...event} /> },
  { name: "get_weather", UI: (event: ToolEvent) => <Weather {...event} /> },
  {
    name: "search_IPCC",
    UI: (event: ToolEvent) => <SearchIPCC {...event} />,
  },
  { name: "exec_python", UI: (event: ToolEvent) => <ExecPython {...event} /> },
];

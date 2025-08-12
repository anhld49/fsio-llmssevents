import { ToolBox } from "./ToolBox";

export function Multiply(event: {
  tool_call_id: string;
  status: string;
  data?: any;
  args?: { a: number | string; b: number | string };
}) {
  if (event.status === "error") <ToolBox title="Multiply">Error!</ToolBox>;
  if (event.status !== "success") return <></>;
  const { a, b } = event.args ?? { a: "??", b: "??" };
  return (
    <ToolBox title="Multiply">
      <p>{`${a} * ${b} = ${event.data}`}</p>
    </ToolBox>
  );
}

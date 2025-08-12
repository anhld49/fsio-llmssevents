import { useEffect, useState } from "react";
import { ToolBox } from "./ToolBox";
import { codeToHtml } from "shiki";

export function ExecPython(event: {
  tool_call_id: string;
  status: string;
  data?: any;
  args?: { code: string };
}) {
  const [pythonHTML, setPythonHtml] = useState<string>();
  const [shellHTML, setShellHTML] = useState<string>();
  useEffect(() => {
    const code = event.args?.code;
    if (code === undefined) return;
    codeToHtml(code, {
      lang: "python",
      theme: "github-dark-default",
    }).then((html) => setPythonHtml(html));
  }, [event.args?.code]);
  useEffect(() => {
    const code = event.args?.code;
    const output =
      (event.data?.stderr || event.data?.results || event.data?.stdout) ??
      (code ? "Executing code..." : undefined);
    if (output === undefined) return;
    codeToHtml(output, {
      lang: "shellsession",
      theme: "github-dark-default",
    }).then((html) => setShellHTML(html));
  }, [event.data, event.args?.code]);
  const imageDatas: string[] = event.data?.pngs ?? [];
  const svgStrings: string[] = event.data?.svgs ?? [];

  if (event.status === "error") <ToolBox>Error!</ToolBox>;
  const borderColor = event.data?.stderr
    ? "border-red-500"
    : "border-emerald-500";

  return (
    <ToolBox title="Python">
      {pythonHTML && (
        <div
          className="mt-2 overflow-x-scroll rounded bg-[#0E1117] p-4"
          dangerouslySetInnerHTML={{ __html: pythonHTML }}
        />
      )}
      {imageDatas.map((imageData, index) => (
        <Base64Image key={index} imageData={imageData} />
      ))}
      {svgStrings.map((svgString, index) => (
        <div
          className={`mt-2 overflow-x-scroll rounded border-l-4 border-emerald-500 bg-[#0E1117] p-4`}
          dangerouslySetInnerHTML={{ __html: svgString }}
          key={index}
        />
      ))}
      {shellHTML && !imageDatas.length && !svgStrings.length && (
        <div
          className={`border-l-4 bg-[#0E1117] p-4 ${borderColor} mt-2 overflow-x-scroll rounded`}
          dangerouslySetInnerHTML={{ __html: shellHTML }}
        />
      )}
    </ToolBox>
  );
}

function Base64Image({ imageData }: { imageData: string }) {
  return (
    <div
      className={`mt-2 overflow-x-scroll rounded border-l-4 border-emerald-500 bg-[#0E1117] p-4`}
    >
      <img src={`data:image/jpeg;base64,${imageData}`} />
    </div>
  );
}

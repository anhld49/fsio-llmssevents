export function ToolBox({
  children,
  title = "",
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <fieldset className="mb-2 rounded-md border p-4 pt-2">
      <legend className="-ml-1 px-1 text-sm font-medium">{title}</legend>
      {children}
    </fieldset>
  );
}

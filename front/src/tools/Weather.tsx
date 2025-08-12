import { Skeleton } from "@/components/ui/skeleton";
import { ToolBox } from "./ToolBox";

export function Weather(event: {
  tool_call_id: string;
  status: string;
  data?: any;
  args?: { city: string };
}) {
  if (event.status === "error")
    <ToolBox title="Open Weather Map">Error!</ToolBox>;
  return (
    <ToolBox title="Open Weather Map">
      <p className="font-semibold">Weather in {event?.args?.city}:</p>
      {event.status === "loading" ? (
        <Skeleton className="h-4 rounded-xl" />
      ) : (
        <>
          <p>
            Description:{" "}
            {event?.data?.weather ? event.data.weather[0].description : ""}
          </p>
          <p>Temperature: {event?.data?.main.temp}°C</p>
          <p>Humidity: {event?.data?.main.humidity}%</p>
        </>
      )}
    </ToolBox>
  );
}

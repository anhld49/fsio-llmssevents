import { describe, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StreamedText } from "./StreamedText";

describe("StreamedText", () => {
  it("renders text", () => {
    render(<StreamedText text="React" isLoading={false} />);

    expect(screen.getByText("React")).toBeInTheDocument();
  });
});

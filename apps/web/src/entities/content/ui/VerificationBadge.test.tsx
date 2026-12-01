import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "@alkok/ui";
import { VerificationBadge } from "./VerificationBadge";

describe("VerificationBadge", () => {
  it("shows verified date by default", () => {
    render(
      <TooltipProvider>
        <VerificationBadge
          status="VALID"
          verifiedAt="2026-11-30T10:00:00.000Z"
          sourceType="COMMUNITY"
        />
      </TooltipProvider>,
    );

    expect(screen.getAllByText("유효").length).toBeGreaterThan(0);
    expect(screen.getAllByText("2026-11-30").length).toBeGreaterThan(0);
  });

  it("hides inline verified date when showDate is false", () => {
    render(
      <TooltipProvider>
        <VerificationBadge
          status="VALID"
          verifiedAt="2026-11-30T10:00:00.000Z"
          sourceType="COMMUNITY"
          showDate={false}
        />
      </TooltipProvider>,
    );

    expect(screen.getAllByText("유효").length).toBeGreaterThan(0);
    expect(screen.queryByText("2026-11-30")).not.toBeInTheDocument();
  });
});

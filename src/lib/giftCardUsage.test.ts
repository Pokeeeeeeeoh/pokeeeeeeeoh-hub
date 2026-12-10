import { describe, expect, it } from "vitest";
import { giftCardUsageFields } from "./giftCardUsage";

describe("gift card redemption records", () => {
  it("records the entered redemption date and marks the card as used", () => {
    expect(giftCardUsageFields("used", "2026-12-09")).toEqual({ status: "used", used_on: "2026-12-09" });
  });
  it("does not guess redemption dates for previously used cards", () => {
    expect(giftCardUsageFields("used", "")).toEqual({ status: "used", used_on: null });
  });
  it("clears the redemption date when a card is changed back to active", () => {
    expect(giftCardUsageFields("active", "2026-12-09")).toEqual({ status: "active", used_on: null });
  });
});
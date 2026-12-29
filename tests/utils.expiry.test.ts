import { describe, it, expect } from "vitest";
import { getExpiry } from "../src/utils/expiry";

const today = new Date(2026, 11, 29, 18, 0);

describe("getExpiry", () => {
  it("flags past dates as expired", () => {
    expect(getExpiry("2026-12-28", "en", today)?.expired).toBe(true);
  });

  it("warns inside the window, including today", () => {
    expect(getExpiry("2026-12-29", "en", today)?.expired).toBe(false);
    expect(getExpiry("2027-02-27", "en", today)).not.toBeNull();
  });

  it("ignores missing and far dates", () => {
    expect(getExpiry(null, "en", today)).toBeNull();
    expect(getExpiry("2027-02-28", "en", today)).toBeNull();
  });
});

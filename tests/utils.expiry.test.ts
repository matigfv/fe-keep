import { describe, it, expect } from "vitest";
import { getExpiry } from "../src/utils/expiry";

const today = new Date(2026, 11, 29, 18, 0);
const color = (date: string) => getExpiry(date, "en", today)?.color;

describe("getExpiry", () => {
  it("is red once the date has passed", () => {
    expect(color("2026-12-28")).toBe("error");
  });

  it("is a warning from today up to 60 days ahead", () => {
    expect(color("2026-12-29")).toBe("warning");
    expect(color("2027-02-27")).toBe("warning");
  });

  it("still shows far dates, without alarm", () => {
    expect(color("2027-02-28")).toBe("default");
  });

  it("ignores files without a date", () => {
    expect(getExpiry(null, "en", today)).toBeNull();
  });
});

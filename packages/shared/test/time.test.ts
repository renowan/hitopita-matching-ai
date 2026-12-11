import { describe, expect, it } from "vitest";
import { addDays, todayInZone } from "../src";

describe("time", () => {
  it("アプリのタイムゾーン（JST）で日付を出す", () => {
    // UTC 15:30 は JST の翌日 0:30
    expect(todayInZone(new Date("2026-12-07T15:30:00Z"))).toBe("2026-12-08");
  });

  it("月をまたいで日数を足せる", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

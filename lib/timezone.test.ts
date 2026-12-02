import { describe, expect, it } from "vitest";
import {
  currentMonthKey,
  daysInMonth,
  monthRange,
  parseISODate,
  shiftMonth,
  todayISO,
} from "@/lib/timezone";

describe("America/Toronto calendar dates", () => {
  it("rejects impossible calendar dates and accepts leap day", () => {
    expect(parseISODate("2026-02-29")).toBeNull();
    expect(parseISODate("2024-02-29")).toEqual({ year: 2024, month: 2, day: 29 });
    expect(parseISODate("2024-02-30")).toBeNull();
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2026, 2)).toBe(28);
  });

  it("builds month bounds without parsing the date string as UTC", () => {
    expect(monthRange("2026-02")).toEqual({
      start: "2026-02-01",
      end: "2026-02-28",
    });
    expect(monthRange("2024-02")?.end).toBe("2024-02-29");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  });

  it("keeps the Ottawa date when UTC has already rolled over", () => {
    const newYearEve = new Date("2026-01-01T04:30:00Z");
    expect(todayISO(newYearEve)).toBe("2025-12-31");
    expect(currentMonthKey(newYearEve)).toBe("2025-12");

    const newYear = new Date("2026-01-01T05:30:00Z");
    expect(todayISO(newYear)).toBe("2026-01-01");

    const summerEvening = new Date("2026-07-01T03:30:00Z");
    expect(todayISO(summerEvening)).toBe("2026-06-30");
    expect(currentMonthKey(summerEvening)).toBe("2026-06");
  });
});

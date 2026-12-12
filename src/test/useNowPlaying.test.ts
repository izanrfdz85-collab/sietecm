import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useNowPlaying } from "@/hooks/useNowPlaying";

const schedule = [
  { time: "21:00", title: "Noche", category: null },
  { time: "06:00", title: "Amanecer", category: null },
  { time: "12:00", title: "Mediodía", category: null },
];

/* Madrid en invierno = UTC+1 */
const at = (utc: string) => vi.setSystemTime(new Date(`2026-12-12T${utc}:00Z`));

describe("useNowPlaying", () => {
  afterEach(() => vi.useRealTimers());

  it("marca el pase en curso, los pasados y los siguientes", () => {
    vi.useFakeTimers();
    at("11:30"); // 12:30 en Madrid
    const { result } = renderHook(() => useNowPlaying(schedule));
    expect(result.current.current?.title).toBe("Mediodía");
    expect(result.current.slots.map((s) => s.state)).toEqual(["past", "now", "upcoming"]);
    expect(result.current.upcoming.map((s) => s.title)).toEqual(["Noche"]);
  });

  it("antes del primer pase sigue en antena el último del día anterior", () => {
    vi.useFakeTimers();
    at("03:00"); // 04:00 en Madrid
    const { result } = renderHook(() => useNowPlaying(schedule));
    expect(result.current.current?.title).toBe("Noche");
    expect(result.current.upcoming.map((s) => s.title)).toEqual(["Amanecer", "Mediodía"]);
  });

  it("ignora horas con formato inválido", () => {
    const { result } = renderHook(() =>
      useNowPlaying([{ time: "pronto", title: "X", category: null }]),
    );
    expect(result.current.slots).toHaveLength(0);
    expect(result.current.current).toBeNull();
  });
});

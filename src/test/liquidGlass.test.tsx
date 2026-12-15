import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import LiquidGlass, { supportsRefraction } from "@/components/liquid-glass/LiquidGlass";

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0";
const ANDROID =
  "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";

const mockEnv = (ua: string, finePointer = true, cores = 8) => {
  vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(ua);
  vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(cores);
  window.matchMedia = vi.fn().mockReturnValue({ matches: finePointer }) as unknown as typeof window.matchMedia;
};

describe("LiquidGlass", () => {
  afterEach(() => vi.restoreAllMocks());

  it("activa la refracción solo en Chromium de escritorio con equipo suficiente", () => {
    mockEnv(CHROME);
    expect(supportsRefraction()).toBe(true);
    mockEnv(FIREFOX);
    expect(supportsRefraction()).toBe(false);
    mockEnv(ANDROID, false);
    expect(supportsRefraction()).toBe(false);
    mockEnv(CHROME, true, 2);
    expect(supportsRefraction()).toBe(false);
  });

  const mockSize = (width: number, height: number) =>
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width, height, x: 0, y: 0, top: 0, left: 0, right: width, bottom: height, toJSON: () => ({}),
    });

  it("muestra el contenido con refracción en formas casi cuadradas", () => {
    mockEnv(CHROME);
    mockSize(120, 120);
    const { container } = render(
      <LiquidGlass>
        <button>Reproducir</button>
      </LiquidGlass>,
    );
    expect(screen.getByRole("button", { name: "Reproducir" })).toBeTruthy();
    expect(container.querySelector("svg filter")).not.toBeNull();
    const warp = container.querySelector('span[style*="url(#"]') as HTMLElement | null;
    expect(warp).not.toBeNull();
    expect(warp!.style.filter).toMatch(/^url\(#lg-[A-Za-z0-9_-]+\)$/);
  });

  it("en barras anchas usa cristal esmerilado, sin filtro", () => {
    mockEnv(CHROME);
    mockSize(900, 56);
    const { container } = render(
      <LiquidGlass>
        <button>Reproducir</button>
      </LiquidGlass>,
    );
    expect(screen.getByRole("button", { name: "Reproducir" })).toBeTruthy();
    expect(container.querySelector("svg filter")).toBeNull();
  });

  it("sin soporte muestra el cristal esmerilado sin filtro SVG", () => {
    mockEnv(FIREFOX);
    const { container } = render(
      <LiquidGlass>
        <button>Reproducir</button>
      </LiquidGlass>,
    );
    expect(screen.getByRole("button", { name: "Reproducir" })).toBeTruthy();
    expect(container.querySelector("svg filter")).toBeNull();
  });
});

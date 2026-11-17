/* Sistema de temas personalizables de CuencasTV.
   Los valores se guardan en site_settings (clave "theme") como HEX
   y se aplican como variables CSS en HSL sobre :root. */

export interface ThemeSettings {
  preset: string;
  background: string;
  backgroundDeep: string;
  backgroundRaise: string;
  foreground: string;
  card: string;
  primary: string;
  accent: string;
  brandNalon: string;
  brandCuenca: string;
  muted: string;
  mutedForeground: string;
  border: string;
  destructive: string;
  radius: number;
  glassBlur: number;
  glassOpacity: number;
}

export const DEFAULT_THEME: ThemeSettings = {
  preset: "cuencas7",
  background: "#07110e",
  backgroundDeep: "#020705",
  backgroundRaise: "#0d1c16",
  foreground: "#f2fff9",
  card: "#0d2119",
  primary: "#00efa8",
  accent: "#8bffda",
  brandNalon: "#00efa8",
  brandCuenca: "#00d68f",
  muted: "#17372a",
  mutedForeground: "#9fb8ad",
  border: "#24483a",
  destructive: "#ff4d6d",
  radius: 1.15,
  glassBlur: 18,
  glassOpacity: 0.16,
};

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  values: Omit<ThemeSettings, "preset">;
}

const base = DEFAULT_THEME;

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "cuencas7",
    name: "CuencasTV 7 (oficial)",
    description: "Verde menta eléctrico, negro verdoso y energía joven.",
    values: { ...base },
  },
  {
    id: "medianoche",
    name: "Medianoche",
    description: "Negro azulado con índigo eléctrico.",
    values: {
      ...base,
      background: "#0a0a1a",
      backgroundDeep: "#050510",
      backgroundRaise: "#141432",
      card: "#161636",
      foreground: "#f4f4fb",
      primary: "#6366f1",
      accent: "#a78bfa",
      brandNalon: "#818cf8",
      brandCuenca: "#3b1e8f",
      muted: "#1e1e3a",
      mutedForeground: "#a3a3c2",
      border: "#2a2a4d",
    },
  },
  {
    id: "brasa",
    name: "Brasa",
    description: "Carbón cálido con naranja incandescente.",
    values: {
      ...base,
      background: "#1a1613",
      backgroundDeep: "#0f0d0b",
      backgroundRaise: "#241e1a",
      card: "#26201c",
      foreground: "#faf6f2",
      primary: "#f2743a",
      accent: "#e8b84a",
      brandNalon: "#f2743a",
      brandCuenca: "#7c2d12",
      muted: "#332a24",
      mutedForeground: "#b8a79c",
      border: "#3d322b",
    },
  },
  {
    id: "esmeralda",
    name: "Esmeralda",
    description: "Verde bosque con acentos dorados.",
    values: {
      ...base,
      background: "#0a1a14",
      backgroundDeep: "#04100b",
      backgroundRaise: "#10261d",
      card: "#12291f",
      foreground: "#f2f9f5",
      primary: "#34d399",
      accent: "#c9a84c",
      brandNalon: "#34d399",
      brandCuenca: "#064e3b",
      muted: "#1a352a",
      mutedForeground: "#9db8ab",
      border: "#22493a",
    },
  },
  {
    id: "papel",
    name: "Papel (claro)",
    description: "Fondo claro editorial con azul intenso.",
    values: {
      ...base,
      background: "#f6f7f9",
      backgroundDeep: "#e9edf1",
      backgroundRaise: "#ffffff",
      card: "#ffffff",
      foreground: "#101a1f",
      primary: "#0369a1",
      accent: "#0f8b88",
      brandNalon: "#0f8b88",
      brandCuenca: "#024a63",
      muted: "#e4e9ee",
      mutedForeground: "#556672",
      border: "#d3dbe2",
      glassOpacity: 0.08,
    },
  },
];

/* ---- Conversión de color ------------------------------------------------ */

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

export const hexToHsl = (hex: string): { h: number; s: number; l: number } => {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) clean = clean.split("").map((c) => c + c).join("");
  const num = parseInt(clean, 16);
  if (Number.isNaN(num) || clean.length !== 6) return { h: 0, s: 0, l: 0 };
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

export const hexToHslString = (hex: string) => {
  const { h, s, l } = hexToHsl(hex);
  return `${h} ${s}% ${l}%`;
};

const hslToHex = (h: number, s: number, l: number) => {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (v: number) =>
    Math.round(clamp(v) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
};

export const shiftLightness = (hex: string, delta: number) => {
  const { h, s, l } = hexToHsl(hex);
  return hslToHex(h, s, Math.min(100, Math.max(0, l + delta)));
};

/* Contraste legible sobre un color dado */
export const readableOn = (hex: string) => {
  const { l } = hexToHsl(hex);
  return l > 60 ? "#0b1418" : "#ffffff";
};

/* ---- Aplicación del tema ------------------------------------------------ */

export const applyTheme = (theme: ThemeSettings) => {
  const root = document.documentElement;
  const set = (name: string, value: string) => root.style.setProperty(name, value);

  set("--background", hexToHslString(theme.background));
  set("--background-deep", hexToHslString(theme.backgroundDeep));
  set("--background-raise", hexToHslString(theme.backgroundRaise));
  set("--foreground", hexToHslString(theme.foreground));
  set("--card", hexToHslString(theme.card));
  set("--card-foreground", hexToHslString(theme.foreground));
  set("--popover", hexToHslString(theme.backgroundRaise));
  set("--popover-foreground", hexToHslString(theme.foreground));
  set("--primary", hexToHslString(theme.primary));
  set("--primary-foreground", hexToHslString(readableOn(theme.primary)));
  set("--secondary", hexToHslString(theme.muted));
  set("--secondary-foreground", hexToHslString(theme.foreground));
  set("--muted", hexToHslString(theme.muted));
  set("--muted-foreground", hexToHslString(theme.mutedForeground));
  set("--accent", hexToHslString(theme.accent));
  set("--accent-foreground", hexToHslString(readableOn(theme.accent)));
  set("--destructive", hexToHslString(theme.destructive));
  set("--destructive-foreground", hexToHslString(readableOn(theme.destructive)));
  set("--border", hexToHslString(theme.border));
  set("--input", hexToHslString(theme.border));
  set("--ring", hexToHslString(theme.primary));
  set("--brand-nalon", hexToHslString(theme.brandNalon));
  set("--brand-cuenca", hexToHslString(theme.brandCuenca));
  set("--brand-castv", hexToHslString(theme.primary));
  set("--brand-casplay", hexToHslString(theme.accent));

  set("--radius", `${theme.radius}rem`);
  set("--radius-media", `${theme.radius + 0.125}rem`);
  set("--glass-blur", `${theme.glassBlur}px`);
  set(
    "--glass-tint",
    `hsl(${hexToHslString(theme.backgroundRaise)} / ${Math.min(0.92, 0.55 + theme.glassOpacity)})`,
  );
  set(
    "--glass-tint-strong",
    `hsl(${hexToHslString(theme.backgroundRaise)} / ${Math.min(0.96, 0.72 + theme.glassOpacity)})`,
  );

  set(
    "--gradient-brand",
    `linear-gradient(120deg, hsl(${hexToHslString(theme.brandNalon)}), hsl(${hexToHslString(theme.accent)}))`,
  );
  set(
    "--gradient-brand-soft",
    `linear-gradient(120deg, hsl(${hexToHslString(theme.brandNalon)} / 0.2), hsl(${hexToHslString(theme.accent)} / 0.08))`,
  );
  set(
    "--gradient-page",
    `radial-gradient(circle at 88% -8%, hsl(${hexToHslString(theme.brandNalon)} / 0.13), transparent 32rem), radial-gradient(circle at -12% 42%, hsl(${hexToHslString(theme.brandCuenca)} / 0.1), transparent 30rem), linear-gradient(155deg, hsl(${hexToHslString(theme.backgroundRaise)}) 0%, hsl(${hexToHslString(theme.background)}) 38%, hsl(${hexToHslString(theme.backgroundDeep)}) 100%)`,
  );

  // Sidebar del panel
  set("--sidebar-background", hexToHslString(theme.backgroundRaise));
  set("--sidebar-foreground", hexToHslString(theme.foreground));
  set("--sidebar-primary", hexToHslString(theme.primary));
  set("--sidebar-primary-foreground", hexToHslString(readableOn(theme.primary)));
  set("--sidebar-accent", hexToHslString(theme.muted));
  set("--sidebar-accent-foreground", hexToHslString(theme.foreground));
  set("--sidebar-border", hexToHslString(theme.border));
  set("--sidebar-ring", hexToHslString(theme.primary));
};

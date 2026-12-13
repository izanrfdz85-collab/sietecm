/**
 * Memoria de reproducción por navegador: por dónde iba el espectador en cada vídeo.
 * Formato guardado: "segundos|marcaDeTiempo". Se leen también valores antiguos (solo segundos).
 */
const PREFIX = "lasiete:progress:";

export interface SavedProgress {
  seconds: number;
  at: number;
}

const parse = (raw: string | null): SavedProgress | null => {
  if (!raw) return null;
  const [s, a] = raw.split("|");
  const seconds = Number(s);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const at = Number(a);
  return { seconds, at: Number.isFinite(at) ? at : 0 };
};

export const readProgress = (key: string): number | null => {
  try {
    return parse(window.localStorage.getItem(PREFIX + key))?.seconds ?? null;
  } catch {
    return null;
  }
};

export const writeProgress = (key: string, seconds: number | null) => {
  try {
    if (seconds === null) window.localStorage.removeItem(PREFIX + key);
    else window.localStorage.setItem(PREFIX + key, `${Math.floor(seconds)}|${Date.now()}`);
  } catch {
    /* modo privado o almacenamiento lleno: no es crítico */
  }
};

/** Todos los vídeos empezados, por id. */
export const readAllProgress = (): Record<string, SavedProgress> => {
  const out: Record<string, SavedProgress> = {};
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k || !k.startsWith(PREFIX)) continue;
      const parsed = parse(window.localStorage.getItem(k));
      if (parsed) out[k.slice(PREFIX.length)] = parsed;
    }
  } catch {
    /* sin acceso a storage */
  }
  return out;
};

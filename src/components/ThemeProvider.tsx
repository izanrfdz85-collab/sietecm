import { useEffect } from "react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { applyTheme } from "@/lib/theme";

/* Aplica el tema guardado en el panel de administración a toda la web. */
const ThemeProvider = ({ children }: { children?: React.ReactNode }) => {
  const { settings } = useSiteSettings();

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  return <>{children}</>;
};

export default ThemeProvider;

import { Radio } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/StateBlocks";
import { useSiteSettings } from "@/hooks/useSiteSettings";

/** Añade los dominios permitidos al reproductor de Twitch si hace falta. */
const withParents = (url: string) => {
  if (!url.includes("player.twitch.tv") || url.includes("parent=")) return url;
  const parents = [
    "sietecm.lovable.app",
    "cuencastv.lovable.app",
    "id-preview--232aa6a0-21c7-4b50-814c-25d4fcd7460c.lovable.app",
    "localhost",
  ];
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}${parents.map((p) => `parent=${p}`).join("&")}`;
};

const LiveSection = () => {
  const { settings } = useSiteSettings();
  const { isLive, embedUrl, offlineMessage, schedule } = settings.live;

  return (
    <section id="envivo" className="section-pad bg-surface-raise/60">
      <div className="shell">
        <SectionHeading
          eyebrow="Señal del canal"
          title="EN DIRECTO"
          action={
            isLive ? (
              <span className="badge-live">
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-destructive" />
                Directo
              </span>
            ) : (
              <span className="badge-cat">Fuera de emisión</span>
            )
          }
        />

        <Reveal>
          <div className="live-stage mx-auto max-w-5xl">
            {isLive && embedUrl ? (
              <div className="media-frame aspect-video w-full">
                <iframe
                  src={withParents(embedUrl)}
                  title="Emisión en directo de CuencasTV"
                  height="100%"
                  width="100%"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <div className="surface flex flex-col items-center gap-4 px-6 py-16 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand-soft border border-[var(--glass-border)]">
                  <Radio size={28} className="text-primary" strokeWidth={1.6} />
                </span>
                <h3 className="text-h4">Ahora no hay emisión</h3>
                <p className="max-w-md text-small text-muted-foreground">
                  {offlineMessage || "Ahora mismo no hay emisión en directo."}
                </p>

                {schedule.length > 0 && (
                  <div className="mt-4 w-full max-w-md space-y-1 text-left">
                    <span className="label-museo block text-primary">Próximas emisiones</span>
                    {schedule.slice(0, 4).map((slot, i) => (
                      <div
                        key={`${slot.time}-${i}`}
                        className="flex items-baseline gap-4 border-b border-border py-2 last:border-0"
                      >
                        <span className="font-museo text-small font-bold text-primary">
                          {slot.time}
                        </span>
                        <span className="text-small">{slot.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default LiveSection;

import { Clock, Radio } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/StateBlocks";
import VideoPlayer from "@/components/VideoPlayer";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useNowPlaying } from "@/hooks/useNowPlaying";
import { cn } from "@/lib/utils";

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
  const { isLive, embedUrl, hlsUrl, offlineMessage, schedule } = settings.live;
  const ownPlayer = !!hlsUrl?.trim();
  const siteName = settings.general.siteName || "LaSiete";
  const { current, upcoming } = useNowPlaying(schedule);

  const hasGuide = schedule.length > 0;
  const nextSlots = upcoming.slice(0, 4);

  return (
    <section id="envivo" className="section-pad bg-surface-raise/60">
      <div className="shell">
        <SectionHeading
          eyebrow="Señal del canal"
          title="En directo"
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
          <div
            className={cn(
              "grid gap-6",
              hasGuide ? "lg:grid-cols-[minmax(0,1fr)_21rem]" : "mx-auto max-w-5xl",
            )}
          >
            {/* Señal */}
            {isLive && ownPlayer ? (
              <div className="media-frame aspect-video w-full !transform-none bg-black shadow-float">
                <VideoPlayer live src={hlsUrl.trim()} title={current?.title ?? siteName} autoPlay />
              </div>
            ) : isLive && embedUrl ? (
              <div className="media-frame aspect-video w-full !transform-none shadow-float">
                <iframe
                  src={withParents(embedUrl)}
                  title={`Emisión en directo de ${siteName}`}
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <div className="media-frame relative flex aspect-video w-full !transform-none flex-col items-center justify-center gap-4 bg-gradient-to-br from-surface-raise to-surface-deep px-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--glass-border)] bg-primary/10">
                  <Radio size={28} className="text-primary" strokeWidth={1.6} />
                </span>
                <h3 className="text-h4 font-semibold md:text-h2">Ahora no hay emisión</h3>
                <p className="max-w-md text-small text-muted-foreground">
                  {offlineMessage || "Ahora mismo no hay emisión en directo."}
                </p>
                {nextSlots[0] && (
                  <p className="text-small">
                    Próxima emisión:{" "}
                    <span className="font-semibold tabular-nums text-primary">{nextSlots[0].time}</span>{" "}
                    · {nextSlots[0].title}
                  </p>
                )}
              </div>
            )}

            {/* Qué se emite ahora y qué viene después */}
            {hasGuide && (
              <aside className="surface flex flex-col p-5" aria-label="Parrilla del directo">
                {isLive && current && (
                  <div className="mb-4 border-b border-border pb-4">
                    <span className="label-museo flex items-center gap-2 text-destructive">
                      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-destructive" />
                      Ahora
                    </span>
                    <p className="mt-2 text-h4 font-semibold leading-snug">{current.title}</p>
                    <p className="mt-1 text-small tabular-nums text-muted-foreground">
                      Desde las {current.time}
                      {current.category ? ` · ${current.category}` : ""}
                    </p>
                  </div>
                )}

                <span className="label-museo mb-2 flex items-center gap-2 text-primary">
                  <Clock size={13} /> A continuación
                </span>
                {nextSlots.length > 0 ? (
                  <ol className="divide-y divide-border">
                    {nextSlots.map((slot, i) => (
                      <li key={`${slot.time}-${i}`} className="flex items-baseline gap-4 py-2.5">
                        <span className="w-12 shrink-0 text-small font-semibold tabular-nums text-primary">
                          {slot.time}
                        </span>
                        <span className="min-w-0 text-small">{slot.title}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="py-2 text-small text-muted-foreground">
                    No hay más emisiones programadas hoy.
                  </p>
                )}

                <a
                  href="#programacion"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("programacion")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="mt-auto pt-4 text-small font-medium text-primary hover:underline"
                >
                  Ver parrilla completa
                </a>
              </aside>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default LiveSection;

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, SectionHeading } from "@/components/StateBlocks";
import { formatNewsDate, useNews, type NewsItem } from "@/hooks/useNews";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Titulares externos: solo como alternativa cuando aún no hay noticias propias */
/* -------------------------------------------------------------------------- */

interface ExternalHeadline {
  title: string;
  url: string;
  image: string;
}

const PROXY_URLS = [
  (url: string) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
  (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
];
const SOURCE_URL = "https://www.elcomercio.es/area-metropolitana-asturias/cuencas/";

const fetchWithProxy = async (url: string): Promise<string> => {
  for (const makeUrl of PROXY_URLS) {
    try {
      const res = await fetch(makeUrl(url));
      if (!res.ok) continue;
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const json = await res.json();
        return json.contents || "";
      }
      return await res.text();
    } catch {
      continue;
    }
  }
  throw new Error("All proxies failed");
};

const parseHeadlines = (html: string): ExternalHeadline[] => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const items: ExternalHeadline[] = [];
  const seen = new Set<string>();
  doc
    .querySelectorAll(
      "a[href*='elcomercio.es'], a[href*='/area-metropolitana-asturias/'], a[href*='/asturias/']",
    )
    .forEach((link) => {
      const href = link.getAttribute("href");
      const title = link.getAttribute("title") || link.textContent?.trim() || "";
      const image = link.querySelector("img")?.getAttribute("src") || "";
      if (!href || !image || title.length < 20 || seen.has(title)) return;
      seen.add(title);
      items.push({
        title,
        url: href.startsWith("http") ? href : `https://www.elcomercio.es${href}`,
        image,
      });
    });
  return items.slice(0, 6);
};

/* -------------------------------------------------------------------------- */
/* Piezas visuales                                                             */
/* -------------------------------------------------------------------------- */

const Cover = ({ item }: { item: NewsItem }) =>
  item.coverUrl ? (
    <img
      src={item.coverUrl}
      alt=""
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-500 ease-brand group-hover:scale-[1.04]"
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-gradient-brand-soft">
      <Newspaper className="text-primary/70" size={40} />
    </div>
  );

const Meta = ({ item }: { item: NewsItem }) => (
  <p className="text-meta text-muted-foreground">
    {item.category ? `${item.category} · ` : ""}
    {formatNewsDate(item.publishedAt)}
  </p>
);

/** Noticia principal: imagen grande con el titular encima. */
const LeadStory = ({ item }: { item: NewsItem }) => (
  <Link
    to={`/noticias/${item.slug}`}
    className="media-frame group relative block aspect-[4/3] !transform-none sm:aspect-video lg:col-span-2 lg:row-span-2 lg:aspect-auto lg:min-h-[28rem]"
  >
    <div className="absolute inset-0">
      <Cover item={item} />
    </div>
    <div className="absolute inset-0 bg-gradient-to-t from-surface-deep via-surface-deep/50 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 md:p-8">
      <span className="badge-cat w-fit">{item.category ?? "Destacada"}</span>
      <h3 className="text-h2 font-semibold leading-tight transition-colors duration-200 ease-brand group-hover:text-primary md:text-h2-lg">
        {item.title}
      </h3>
      {item.excerpt && (
        <p className="hidden max-w-2xl line-clamp-2 text-body text-foreground/75 md:block">{item.excerpt}</p>
      )}
      <p className="text-meta text-foreground/60">{formatNewsDate(item.publishedAt)}</p>
    </div>
  </Link>
);

/** Noticia secundaria en horizontal. */
const SideStory = ({ item }: { item: NewsItem }) => (
  <Link
    to={`/noticias/${item.slug}`}
    className="group flex gap-4 rounded-xl border border-border bg-card p-3 transition-colors duration-200 ease-brand hover:border-primary/40"
  >
    <div className="relative aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-lg sm:w-40">
      <Cover item={item} />
    </div>
    <div className="flex min-w-0 flex-col justify-center gap-1.5">
      <h3 className="line-clamp-3 text-small font-semibold leading-snug transition-colors group-hover:text-primary md:text-body">
        {item.title}
      </h3>
      <Meta item={item} />
    </div>
  </Link>
);

const StoryCard = ({ item }: { item: NewsItem }) => (
  <Link to={`/noticias/${item.slug}`} className="group block">
    <div className="media-frame aspect-video">
      <Cover item={item} />
    </div>
    <h3 className="mt-3 line-clamp-2 text-small font-semibold leading-snug transition-colors group-hover:text-primary md:text-body">
      {item.title}
    </h3>
    <div className="mt-1">
      <Meta item={item} />
    </div>
  </Link>
);

/* -------------------------------------------------------------------------- */
/* Sección                                                                     */
/* -------------------------------------------------------------------------- */

const NewsSection = () => {
  const { news, loading } = useNews();
  const [external, setExternal] = useState<ExternalHeadline[]>([]);
  const [externalLoading, setExternalLoading] = useState(false);

  const hasOwnNews = news.length > 0;

  /* Solo se consultan titulares externos si no hay noticias propias publicadas */
  useEffect(() => {
    if (loading || hasOwnNews) return;
    let cancelled = false;
    setExternalLoading(true);
    fetchWithProxy(SOURCE_URL)
      .then((html) => !cancelled && setExternal(parseHeadlines(html)))
      .catch(() => undefined)
      .finally(() => !cancelled && setExternalLoading(false));
    return () => {
      cancelled = true;
    };
  }, [loading, hasOwnNews]);

  const [lead, ...others] = news;
  const side = others.slice(0, 2);
  const bottom = others.slice(2, 5);

  return (
    <section id="noticias" className="section-pad">
      <div className="shell">
        <SectionHeading
          eyebrow="Actualidad de las Cuencas"
          title="Últimas noticias"
          action={
            hasOwnNews ? (
              <Button asChild variant="ghost">
                <Link to="/noticias">Todas las noticias →</Link>
              </Button>
            ) : (
              <Button asChild variant="ghost">
                <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">
                  Ver más en El Comercio →
                </a>
              </Button>
            )
          }
        />

        {loading || (!hasOwnNews && externalLoading) ? (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="aspect-video animate-pulse rounded-media bg-muted/50 lg:col-span-2 lg:row-span-2 lg:aspect-auto lg:min-h-[28rem]" />
            <div className="h-28 animate-pulse rounded-xl bg-muted/40" />
            <div className="h-28 animate-pulse rounded-xl bg-muted/40" />
          </div>
        ) : hasOwnNews ? (
          <Reveal>
            <div className="grid gap-6 lg:grid-cols-3">
              <LeadStory item={lead} />
              {side.map((item) => (
                <SideStory key={item.id} item={item} />
              ))}
            </div>
            {bottom.length > 0 && (
              <div className={cn("mt-8 grid gap-6 sm:grid-cols-2", bottom.length > 2 && "lg:grid-cols-3")}>
                {bottom.map((item) => (
                  <StoryCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </Reveal>
        ) : external.length > 0 ? (
          /* Alternativa: titulares con enlace a la fuente original, sin copiar el artículo */
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {external.slice(0, 3).map((article) => (
              <a
                key={article.url}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
              >
                <div className="media-frame aspect-video">
                  <img
                    src={article.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-brand group-hover:scale-[1.04]"
                  />
                </div>
                <span className="badge-cat mt-4">El Comercio</span>
                <h3 className="mt-3 line-clamp-3 text-h4 font-semibold leading-snug transition-colors group-hover:text-primary">
                  {article.title}
                  <ArrowUpRight size={16} className="ml-1 inline align-baseline opacity-60" />
                </h3>
              </a>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Muy pronto publicaremos aquí la actualidad de las Cuencas.</p>
        )}
      </div>
    </section>
  );
};

export default NewsSection;

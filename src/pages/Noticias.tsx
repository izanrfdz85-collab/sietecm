import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Newspaper } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EmptyState, MediaSkeleton, Reveal, SectionHeading } from "@/components/StateBlocks";
import { useNews, formatNewsDate, type NewsItem } from "@/hooks/useNews";
import { trackView } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const Cover = ({ item, className }: { item: NewsItem; className?: string }) =>
  item.coverUrl ? (
    <img
      src={item.coverUrl}
      alt={item.title}
      loading="lazy"
      className={cn("h-full w-full object-cover transition-transform duration-500 ease-brand group-hover:scale-[1.03]", className)}
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-gradient-brand-soft">
      <Newspaper className="text-primary/70" size={34} />
    </div>
  );

const Meta = ({ item }: { item: NewsItem }) => (
  <p className="text-meta text-muted-foreground">
    {item.category ? `${item.category} · ` : ""}
    {formatNewsDate(item.publishedAt)}
  </p>
);

const Noticias = () => {
  const { news, loading } = useNews();
  const [category, setCategory] = useState<string>("Todas");

  useEffect(() => {
    trackView({ path: "/noticias" });
  }, []);

  const categories = useMemo(
    () => ["Todas", ...Array.from(new Set(news.map((n) => n.category).filter(Boolean) as string[]))],
    [news],
  );

  const filtered = useMemo(
    () => (category === "Todas" ? news : news.filter((n) => n.category === category)),
    [news, category],
  );

  const [lead, ...rest] = filtered;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-pad pt-32">
        <div className="shell space-y-8">
          <SectionHeading eyebrow="Actualidad de las Cuencas" title="NOTICIAS" />

          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 font-museo text-small font-bold transition-colors duration-200 ease-brand",
                    cat === category
                      ? "border-transparent bg-gradient-brand text-primary-foreground"
                      : "border-[var(--glass-border)] text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <MediaSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Newspaper}
              title="Sin noticias por ahora"
              description="Muy pronto publicaremos la actualidad de las Cuencas aquí."
            />
          ) : (
            <div className="space-y-10">
              <Reveal>
                <Link to={`/noticias/${lead.slug}`} className="group grid gap-6 md:grid-cols-2">
                  <div className="media-frame media-scrim aspect-video">
                    <Cover item={lead} />
                  </div>
                  <div className="flex flex-col justify-center gap-3">
                    <span className="badge-cat w-fit">Destacada</span>
                    <h2 className="text-h2 transition-colors duration-200 ease-brand group-hover:text-primary">
                      {lead.title}
                    </h2>
                    <Meta item={lead} />
                    {lead.excerpt && (
                      <p className="line-clamp-4 text-body text-muted-foreground">{lead.excerpt}</p>
                    )}
                  </div>
                </Link>
              </Reveal>

              {rest.length > 0 && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((item, i) => (
                    <Reveal key={item.id} delay={i * 60}>
                      <Link to={`/noticias/${item.slug}`} className="group block">
                        <div className="media-frame media-scrim aspect-video">
                          <Cover item={item} />
                        </div>
                        <h3 className="mt-3 line-clamp-2 text-h4 transition-colors duration-200 ease-brand group-hover:text-primary">
                          {item.title}
                        </h3>
                        <div className="mt-1.5 space-y-1.5">
                          <Meta item={item} />
                          {item.excerpt && (
                            <p className="line-clamp-2 text-small text-muted-foreground">
                              {item.excerpt}
                            </p>
                          )}
                        </div>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Noticias;

import { useEffect, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Newspaper } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useNews, useNewsArticle, formatNewsDate } from "@/hooks/useNews";
import { trackContentView } from "@/lib/analytics";

const NoticiaDetalle = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { article, loading, notFound } = useNewsArticle(slug);
  const { news } = useNews();

  useEffect(() => {
    if (article) trackContentView("news", article.id, `/noticias/${article.slug}`);
  }, [article]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  const related = useMemo(
    () =>
      news
        .filter((n) => n.id !== article?.id)
        .filter((n) => (article?.category ? n.category === article.category : true))
        .slice(0, 3),
    [news, article],
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-pad pt-32">
        <div className="shell max-w-4xl">
          <button
            onClick={() => navigate("/noticias")}
            className="mb-6 inline-flex items-center gap-1.5 text-small text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft size={18} /> Volver a Noticias
          </button>

          {loading ? (
            <div className="space-y-4">
              <div className="aspect-video w-full animate-pulse rounded-xl bg-muted" />
              <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
            </div>
          ) : notFound || !article ? (
            <div className="surface space-y-4 p-10 text-center">
              <Newspaper className="mx-auto text-primary" size={30} />
              <h1 className="text-h3">Noticia no encontrada</h1>
              <Button variant="outline" onClick={() => navigate("/noticias")}>
                Ver todas las noticias
              </Button>
            </div>
          ) : (
            <article className="space-y-6">
              {article.coverUrl && (
                <div className="media-frame aspect-video w-full">
                  <img
                    src={article.coverUrl}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <header className="space-y-3">
                {article.category && <span className="badge-cat">{article.category}</span>}
                <h1 className="text-h1">{article.title}</h1>
                <p className="text-meta text-muted-foreground">
                  {formatNewsDate(article.publishedAt)}
                </p>
                {article.excerpt && (
                  <p className="text-body text-muted-foreground">{article.excerpt}</p>
                )}
              </header>

              <div
                className="prose-cas space-y-4 text-body"
                dangerouslySetInnerHTML={{ __html: article.body }}
              />
            </article>
          )}

          {related.length > 0 && (
            <section className="mt-16 space-y-5">
              <h2 className="text-h3">Noticias relacionadas</h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {related.map((item) => (
                  <Link key={item.id} to={`/noticias/${item.slug}`} className="group block">
                    <div className="media-frame media-scrim aspect-video">
                      {item.coverUrl ? (
                        <img
                          src={item.coverUrl}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-brand-soft">
                          <Newspaper className="text-primary/70" size={26} />
                        </div>
                      )}
                    </div>
                    <h3 className="mt-2.5 line-clamp-2 text-h4 transition-colors duration-200 ease-brand group-hover:text-primary">
                      {item.title}
                    </h3>
                    <p className="text-meta text-muted-foreground">
                      {formatNewsDate(item.publishedAt)}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NoticiaDetalle;

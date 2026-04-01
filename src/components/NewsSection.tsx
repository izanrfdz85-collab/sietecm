import { useEffect, useState } from "react";

interface Article {
  title: string;
  url: string;
  image: string;
}

const CORS_PROXY = "https://api.allorigins.win/raw?url=";
const SOURCE_URL = "https://www.elcomercio.es/asturias/cuencas/pagina-1.html";
const REFRESH_INTERVAL = 5 * 60 * 60 * 1000; // 5 hours

const parseArticles = (html: string): Article[] => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const items: Article[] = [];

  // Find article links with images
  const links = doc.querySelectorAll("a[href*='/asturias/cuencas/']");
  const seen = new Set<string>();

  links.forEach((link) => {
    const href = link.getAttribute("href");
    const img = link.querySelector("img");
    const title = link.getAttribute("title") || link.textContent?.trim() || "";

    if (!href || !title || title.length < 20 || seen.has(title)) return;
    seen.add(title);

    const imageSrc = img?.getAttribute("src") || "";

    if (imageSrc && title) {
      items.push({
        title,
        url: href.startsWith("http") ? href : `https://www.elcomercio.es${href}`,
        image: imageSrc,
      });
    }
  });

  return items.slice(0, 6);
};

const NewsSection = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNews = async () => {
    try {
      const res = await fetch(`${CORS_PROXY}${encodeURIComponent(SOURCE_URL)}`);
      const html = await res.text();
      const parsed = parseArticles(html);
      if (parsed.length > 0) setArticles(parsed);
    } catch (err) {
      console.error("Error fetching news:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    const interval = setInterval(fetchNews, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="noticias" className="container mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-4xl md:text-5xl font-display">ÚLTIMAS NOTICIAS</h2>
        <a
          href={SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-primary hover:underline"
        >
          Ver más en El Comercio →
        </a>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-lg bg-card animate-pulse">
              <div className="aspect-video bg-muted" />
              <div className="p-5 space-y-3">
                <div className="h-3 bg-muted rounded w-1/4" />
                <div className="h-4 bg-muted rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((article) => (
            <a
              key={article.title}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-lg overflow-hidden bg-card cursor-pointer hover:shadow-lg transition-shadow"
            >
              <div className="aspect-video overflow-hidden">
                <img
                  src={article.image}
                  alt={article.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <span className="text-xs font-bold text-primary uppercase tracking-wider">
                  Cuencas
                </span>
                <h3 className="mt-2 font-semibold leading-snug group-hover:text-primary transition-colors line-clamp-3">
                  {article.title}
                </h3>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
};

export default NewsSection;

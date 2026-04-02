import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Article {
  title: string;
  url: string;
  image: string;
}

const PROXY_URLS = [
  (url: string) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
  (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
];
const SOURCE_URL = "https://www.elcomercio.es/area-metropolitana-asturias/cuencas/";
const REFRESH_INTERVAL = 5 * 60 * 60 * 1000; // 5 hours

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

const parseArticles = (html: string): Article[] => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const items: Article[] = [];
  const links = doc.querySelectorAll("a[href*='elcomercio.es'], a[href*='/area-metropolitana-asturias/'], a[href*='/asturias/']");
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

const parseArticleContent = (html: string): string => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  // Try to find main article body
  const articleBody =
    doc.querySelector(".article-body") ||
    doc.querySelector(".body-text") ||
    doc.querySelector("[itemprop='articleBody']") ||
    doc.querySelector(".main-content") ||
    doc.querySelector("article");

  if (articleBody) {
    // Remove ads, scripts, iframes, related articles
    articleBody.querySelectorAll("script, iframe, .ad, .related, .share, nav, aside, .comments").forEach((el) => el.remove());

    // Extract paragraphs
    const paragraphs = articleBody.querySelectorAll("p");
    if (paragraphs.length > 0) {
      return Array.from(paragraphs)
        .map((p) => p.textContent?.trim())
        .filter((t) => t && t.length > 20)
        .join("\n\n");
    }
    return articleBody.textContent?.trim() || "";
  }

  // Fallback: get all paragraphs from the page
  const allP = doc.querySelectorAll("p");
  return Array.from(allP)
    .map((p) => p.textContent?.trim())
    .filter((t) => t && t.length > 30)
    .slice(0, 15)
    .join("\n\n");
};

const NewsSection = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [articleContent, setArticleContent] = useState<string>("");
  const [loadingContent, setLoadingContent] = useState(false);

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

  const openArticle = async (article: Article) => {
    setSelectedArticle(article);
    setLoadingContent(true);
    setArticleContent("");
    try {
      const res = await fetch(`${CORS_PROXY}${encodeURIComponent(article.url)}`);
      const html = await res.text();
      const content = parseArticleContent(html);
      setArticleContent(content || "No se pudo cargar el contenido del artículo.");
    } catch {
      setArticleContent("Error al cargar el artículo.");
    } finally {
      setLoadingContent(false);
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
            <div
              key={article.title}
              onClick={() => openArticle(article)}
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
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selectedArticle} onOpenChange={(open) => !open && setSelectedArticle(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg leading-snug">
              {selectedArticle?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedArticle?.image && (
            <img
              src={selectedArticle.image}
              alt={selectedArticle.title}
              className="w-full rounded-lg aspect-video object-cover"
            />
          )}
          {loadingContent ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-5/6" />
              <div className="h-4 bg-muted rounded w-4/6" />
            </div>
          ) : (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              {articleContent.split("\n\n").map((paragraph, i) => (
                <p key={i} className="text-muted-foreground leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-4">
            Fuente:{" "}
            <a
              href={selectedArticle?.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              El Comercio
            </a>
          </p>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default NewsSection;

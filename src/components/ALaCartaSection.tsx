import { useEffect, useState } from "react";

interface Video {
  id: string;
  title: string;
}

const PROXY_URLS = [
  (url: string) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
  (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
];
const CHANNEL_RSS = "https://www.youtube.com/feeds/videos.xml?channel_id=UCyoH_FOMgxSIEROQqOOa3SA";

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
const REFRESH_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours
const CACHE_KEY = "cuencas_yt_videos";
const CACHE_TS_KEY = "cuencas_yt_ts";

const fallbackVideos: Video[] = [
  { id: "bSED53ArgGg", title: "Sardina Fest 2026 | Entierro de la Sardina Blimea" },
  { id: "_Es-ye4ITb0", title: "Tony Grox & Lucycalys se proclaman GANADORES del Benidorm Fest 2026 con T Amaré" },
  { id: "77gAr8u5itk", title: "Desde Cuencas Media, ¡Les deseamos unos Felices Reyes!" },
  { id: "QH4JBr4MwQE", title: "CAMPANADAS EN FAMILIA 2025-2026" },
  { id: "Oz9I4TzulHE", title: "Dúo Premium - La Mala Costumbre / Como Yo Te Amo" },
  { id: "67bDv9nVxXk", title: "Combo Dominicano | Mi Realidad" },
];

const parseYouTubeFeed = (xml: string): Video[] => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");
  const entries = doc.querySelectorAll("entry");
  const videos: Video[] = [];

  entries.forEach((entry) => {
    const videoId = entry.querySelector("yt\\:videoId, videoId")?.textContent;
    const title = entry.querySelector("title")?.textContent;
    if (videoId && title) {
      videos.push({ id: videoId, title });
    }
  });

  return videos; // Return all videos from the feed
};

const ALaCartaSection = () => {
  const [videos, setVideos] = useState<Video[]>(() => {
    // Load from cache if fresh enough
    const cached = localStorage.getItem(CACHE_KEY);
    const cachedTs = localStorage.getItem(CACHE_TS_KEY);
    if (cached && cachedTs && Date.now() - Number(cachedTs) < REFRESH_INTERVAL) {
      try {
        return JSON.parse(cached);
      } catch {
        return fallbackVideos;
      }
    }
    return fallbackVideos;
  });

  const fetchVideos = async () => {
    try {
      const res = await fetch(`${CORS_PROXY}${encodeURIComponent(CHANNEL_RSS)}`);
      const xml = await res.text();
      const parsed = parseYouTubeFeed(xml);
      if (parsed.length > 0) {
        setVideos(parsed);
        localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
        localStorage.setItem(CACHE_TS_KEY, String(Date.now()));
      }
    } catch (err) {
      console.error("Error fetching YouTube feed:", err);
    }
  };

  useEffect(() => {
    // Check if cache is stale
    const cachedTs = localStorage.getItem(CACHE_TS_KEY);
    if (!cachedTs || Date.now() - Number(cachedTs) >= REFRESH_INTERVAL) {
      fetchVideos();
    }
    const interval = setInterval(fetchVideos, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="alacarta" className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl md:text-5xl font-display">A LA CARTA</h2>
          <a
            href="https://youtube.com/@cuencasmedia"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-primary hover:underline"
          >
            Ver más en YouTube →
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <div key={video.id} className="rounded-lg overflow-hidden bg-background border border-border">
              <div className="aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${video.id}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-foreground line-clamp-2">{video.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ALaCartaSection;

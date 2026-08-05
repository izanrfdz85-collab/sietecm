import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Eye, Film, Images, Newspaper } from "lucide-react";
import { AdminPage, Panel } from "./AdminUI";
import { EmptyState } from "@/components/StateBlocks";
import { cn } from "@/lib/utils";

interface ViewRow {
  path: string;
  content_type: string | null;
  content_id: string | null;
  source: string | null;
  created_at: string;
}

interface RankItem {
  id: string;
  title: string;
  thumb: string | null;
  views: number;
}

const SOURCE_LABEL: Record<string, string> = {
  direct: "Directo",
  search: "Buscadores",
  social: "Redes sociales",
  referral: "Otras webs",
};

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

const AdminAnalitica = () => {
  const [rows, setRows] = useState<ViewRow[]>([]);
  const [videos, setVideos] = useState<RankItem[]>([]);
  const [albums, setAlbums] = useState<RankItem[]>([]);
  const [news, setNews] = useState<RankItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const since = new Date();
      since.setDate(since.getDate() - 29);
      since.setHours(0, 0, 0, 0);

      const [viewsRes, videosRes, albumsRes, newsRes] = await Promise.all([
        supabase
          .from("page_views")
          .select("path, content_type, content_id, source, created_at")
          .gte("created_at", since.toISOString())
          .order("created_at", { ascending: true }),
        supabase
          .from("videos")
          .select("id, title, youtube_id, views")
          .order("views", { ascending: false })
          .limit(5),
        supabase
          .from("albums")
          .select("id, title, cover_path, views")
          .order("views", { ascending: false })
          .limit(5),
        supabase
          .from("news")
          .select("id, title, cover_path, views")
          .order("views", { ascending: false })
          .limit(5),
      ]);

      setRows((viewsRes.data ?? []) as ViewRow[]);

      setVideos(
        (videosRes.data ?? []).map((v) => ({
          id: v.id,
          title: v.title,
          thumb: v.youtube_id ? `https://i.ytimg.com/vi/${v.youtube_id}/default.jpg` : null,
          views: v.views ?? 0,
        })),
      );

      const albumRows = albumsRes.data ?? [];
      const albumCovers = albumRows.map((a) => a.cover_path).filter(Boolean) as string[];
      const albumUrls: Record<string, string> = {};
      if (albumCovers.length) {
        const { data } = await supabase.storage
          .from("gallery")
          .createSignedUrls(albumCovers, 3600);
        data?.forEach((d) => {
          if (d.path && d.signedUrl) albumUrls[d.path] = d.signedUrl;
        });
      }
      setAlbums(
        albumRows.map((a) => ({
          id: a.id,
          title: a.title,
          thumb: a.cover_path ? albumUrls[a.cover_path] ?? null : null,
          views: a.views ?? 0,
        })),
      );

      const newsRows = newsRes.data ?? [];
      const newsCovers = newsRows.map((n) => n.cover_path).filter(Boolean) as string[];
      const newsUrls: Record<string, string> = {};
      if (newsCovers.length) {
        const { data } = await supabase.storage.from("news").createSignedUrls(newsCovers, 3600);
        data?.forEach((d) => {
          if (d.path && d.signedUrl) newsUrls[d.path] = d.signedUrl;
        });
      }
      setNews(
        newsRows.map((n) => ({
          id: n.id,
          title: n.title,
          thumb: n.cover_path ? newsUrls[n.cover_path] ?? null : null,
          views: n.views ?? 0,
        })),
      );

      setLoading(false);
    };
    load();
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const todayKey = dayKey(now);
    const d7 = new Date(now);
    d7.setDate(d7.getDate() - 6);
    d7.setHours(0, 0, 0, 0);

    const today = rows.filter((r) => dayKey(new Date(r.created_at)) === todayKey).length;
    const week = rows.filter((r) => new Date(r.created_at) >= d7).length;
    const month = rows.length;

    const chart: { day: string; label: string; visitas: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = dayKey(d);
      chart.push({
        day: key,
        label: d.toLocaleDateString("es-ES", { day: "numeric", month: "short" }),
        visitas: rows.filter((r) => dayKey(new Date(r.created_at)) === key).length,
      });
    }

    const sources: Record<string, number> = {};
    rows.forEach((r) => {
      const key = r.source ?? "direct";
      sources[key] = (sources[key] ?? 0) + 1;
    });

    return { today, week, month, chart, sources };
  }, [rows]);

  const summaryCards = [
    { label: "Visitas hoy", value: stats.today, icon: Eye },
    { label: "Últimos 7 días", value: stats.week, icon: BarChart3 },
    { label: "Últimos 30 días", value: stats.month, icon: BarChart3 },
  ];

  const topCards = [
    { label: "Vídeo más visto", item: videos[0], icon: Film },
    { label: "Álbum más visto", item: albums[0], icon: Images },
    { label: "Noticia más leída", item: news[0], icon: Newspaper },
  ];

  const Ranking = ({
    title,
    items,
    icon: Icon,
    unit,
  }: {
    title: string;
    items: RankItem[];
    icon: typeof Film;
    unit: string;
  }) => (
    <Panel title={title}>
      {items.length === 0 || items.every((i) => i.views === 0) ? (
        <EmptyState icon={Icon} title="Sin datos todavía" description="Aparecerá al recibir visitas." />
      ) : (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={item.id} className="flex items-center gap-3 rounded-lg border border-border p-2">
              <span className="w-5 text-center font-museo text-small font-bold text-primary">
                {i + 1}
              </span>
              <span className="h-10 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                {item.thumb ? (
                  <img src={item.thumb} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center">
                    <Icon size={16} className="text-muted-foreground" />
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-small">{item.title}</span>
              <span className="shrink-0 font-museo text-small font-bold text-muted-foreground">
                {item.views} {unit}
              </span>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );

  return (
    <AdminPage
      title="Analítica"
      description="Datos reales del contador propio de CuencasTV: visitas, contenido más visto y origen del tráfico (últimos 30 días)."
    >
      {loading ? (
        <p className="text-small text-muted-foreground">Cargando datos…</p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {summaryCards.map(({ label, value, icon: Icon }) => (
              <div key={label} className="surface flex items-center gap-4 p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-brand-soft">
                  <Icon size={20} className="text-primary" />
                </span>
                <div>
                  <p className="label-museo text-muted-foreground">{label}</p>
                  <p className="text-h3">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {topCards.map(({ label, item, icon: Icon }) => (
              <div key={label} className="surface space-y-2 p-5">
                <p className="label-museo text-muted-foreground">{label}</p>
                <div className="flex items-center gap-3">
                  <Icon size={18} className="shrink-0 text-primary" />
                  <p className="min-w-0 truncate text-small font-museo font-bold">
                    {item && item.views > 0 ? item.title : "Sin datos"}
                  </p>
                </div>
                {item && item.views > 0 && (
                  <p className="text-meta text-muted-foreground">{item.views} visualizaciones</p>
                )}
              </div>
            ))}
          </div>

          <Panel title="Visitas en los últimos 30 días">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.chart}>
                  <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    interval={4}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    tickLine={false}
                    axisLine={false}
                    width={28}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="visitas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Origen del tráfico" description="Calculado a partir del sitio de procedencia.">
            {stats.month === 0 ? (
              <EmptyState
                icon={BarChart3}
                title="Sin visitas registradas"
                description="El contador empieza a registrar en cuanto haya visitas."
              />
            ) : (
              <div className="space-y-3">
                {Object.entries(SOURCE_LABEL).map(([key, label]) => {
                  const value = stats.sources[key] ?? 0;
                  const pct = Math.round((value / stats.month) * 100);
                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-small">
                        <span>{label}</span>
                        <span className="text-muted-foreground">
                          {value} · {pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-foreground/10">
                        <div
                          className={cn("h-full rounded-full bg-gradient-brand")}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          <div className="grid gap-6 lg:grid-cols-3">
            <Ranking title="Top vídeos" items={videos} icon={Film} unit="vis." />
            <Ranking title="Top álbumes" items={albums} icon={Images} unit="vis." />
            <Ranking title="Top noticias" items={news} icon={Newspaper} unit="lect." />
          </div>
        </div>
      )}
    </AdminPage>
  );
};

export default AdminAnalitica;

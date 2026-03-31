import news1 from "@/assets/news1.jpg";
import news2 from "@/assets/news2.jpg";
import news3 from "@/assets/news3.jpg";

const articles = [
  {
    title: "CuencasTV bate récord de audiencia con el estreno de 'Sombras en la Ciudad'",
    category: "Televisión",
    date: "31 Mar 2026",
    image: news1,
  },
  {
    title: "El ayuntamiento aprueba el nuevo plan de movilidad urbana",
    category: "Local",
    date: "30 Mar 2026",
    image: news2,
  },
  {
    title: "El equipo local se clasifica para la final tras una remontada épica",
    category: "Deportes",
    date: "29 Mar 2026",
    image: news3,
  },
];

const NewsSection = () => {
  return (
    <section id="noticias" className="container mx-auto px-4 py-16">
      <h2 className="text-4xl md:text-5xl font-display mb-8">ÚLTIMAS NOTICIAS</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {articles.map((article) => (
          <article
            key={article.title}
            className="group rounded-lg overflow-hidden bg-card cursor-pointer hover:shadow-lg transition-shadow"
          >
            <div className="aspect-video overflow-hidden">
              <img
                src={article.image}
                alt={article.title}
                loading="lazy"
                width={640}
                height={384}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-bold text-primary uppercase tracking-wider">
                  {article.category}
                </span>
                <span className="text-xs text-muted-foreground">{article.date}</span>
              </div>
              <h3 className="font-semibold leading-snug group-hover:text-primary transition-colors">
                {article.title}
              </h3>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default NewsSection;

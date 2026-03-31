import show1 from "@/assets/show1.jpg";
import show2 from "@/assets/show2.jpg";
import show3 from "@/assets/show3.jpg";
import show4 from "@/assets/show4.jpg";

const shows = [
  { title: "Noches de Misterio", genre: "Thriller", image: show1, time: "Lun 21:00" },
  { title: "Corazones Rotos", genre: "Drama", image: show2, time: "Mar 22:00" },
  { title: "Horizonte Infinito", genre: "Sci-Fi", image: show3, time: "Mié 21:30" },
  { title: "Planeta Salvaje", genre: "Documental", image: show4, time: "Dom 20:00" },
];

const ShowsGrid = () => {
  return (
    <section id="shows" className="container mx-auto px-4 py-16">
      <h2 className="text-4xl md:text-5xl font-display mb-8">NUESTROS SHOWS</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {shows.map((show) => (
          <div
            key={show.title}
            className="group relative rounded-lg overflow-hidden bg-card cursor-pointer"
          >
            <div className="aspect-[2/3] overflow-hidden">
              <img
                src={show.image}
                alt={show.title}
                loading="lazy"
                width={512}
                height={720}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <span className="text-xs text-primary font-bold uppercase tracking-wider">{show.genre}</span>
              <h3 className="font-display text-xl mt-1">{show.title}</h3>
              <p className="text-sm text-muted-foreground">{show.time}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ShowsGrid;

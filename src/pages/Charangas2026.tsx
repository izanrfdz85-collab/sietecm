import heroBg from "@/assets/hero-bg.jpg";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Charangas2026 = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative h-[60vh] min-h-[400px] flex items-end overflow-hidden">
        <img
          src={heroBg}
          alt="Concurso Nacional de Charangas 2026"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative container mx-auto px-4 pb-12">
          <span className="inline-block bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest px-3 py-1 rounded mb-4">
            Especial
          </span>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display leading-none">
            CONCURSO NACIONAL<br />DE CHARANGAS 2026
          </h1>
        </div>
      </section>

      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <article className="prose prose-invert max-w-none space-y-6 text-foreground/90 leading-relaxed">
          <h2 className="text-2xl md:text-3xl font-display text-foreground">
            Sotrondio se prepara para el XI Concurso Nacional de Charangas 2026
          </h2>

          <p>
            El próximo sábado 11 de julio de 2026, Sotrondio (concejo de San Martín
            del Rey Aurelio) volverá a convertirse en la capital nacional de la
            música charanguera con la celebración del XI Concurso Nacional de
            Charangas, uno de los eventos más multitudinarios y esperados del
            calendario festivo del Valle del Nalón.
          </p>

          <p>
            Organizado por la Asociación Juvenil Barullu – Élite Charanga, el certamen
            reúne cada año a agrupaciones llegadas de distintos puntos de España, que
            competirán durante toda la jornada por hacerse con los más de 8.000 € en
            premios y por ganarse al público sotrondino, conocido por su entrega y su
            ambiente festivo.
          </p>

          <h3 className="text-xl md:text-2xl font-display text-foreground pt-2">
            Seis charangas a concurso
          </h3>
          <p>Este año competirán:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Terremoto Show (Valencia) – 12:30 h</li>
            <li>Charanga Los Chones (Burgos) – 13:00 h</li>
            <li>Xaranga Bsumeta (Lleida) – 13:30 h</li>
            <li>Banda Impresentable (Sevilla) – 14:00 h</li>
            <li>Xaranga Pintant-la (Burjassot–Godella, Valencia) – 14:30 h</li>
            <li>Charanga 3V (Astorga, León) – 15:00 h</li>
          </ul>
          <p>
            Seis agrupaciones venidas de León, Cataluña, Castilla y León, Andalucía y
            la Comunidad Valenciana (con dos representantes) pondrán a prueba su nivel
            ante el jurado y el numeroso público que cada año llena las calles de
            Sotrondio.
          </p>

          <h3 className="text-xl md:text-2xl font-display text-foreground pt-2">
            Programa completo
          </h3>

          <h4 className="text-lg font-semibold text-foreground">Viernes 10 de julio</h4>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              23:00 h – "Élite Live Sessions", actuación previa de bienvenida a las
              charangas participantes.
            </li>
          </ul>

          <h4 className="text-lg font-semibold text-foreground">Sábado 11 de julio</h4>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              11:30 h – Pasacalles de bienvenida por las calles de Sotrondio (no
              puntuable).
            </li>
            <li>
              12:00 h – Fase I: actuaciones en la Plaza del Ayuntamiento (repertorio
              de 20 minutos por charanga, según el orden y horario detallado arriba).
            </li>
            <li>
              15:30 h – VII Paellada Popular, con más de 2.000 comensales entre
              charangas, peñistas y vecinos.
            </li>
            <li>18:00 h – Fase II: pasabares por los locales de la localidad.</li>
            <li>
              21:00 h – Actuaciones de "arrancaera" (tema de libre elección, cinco
              minutos por charanga).
            </li>
            <li>
              21:30 h – Acto final y entrega de premios en la plaza principal, seguido
              de cena de despedida.
            </li>
          </ul>

          <h3 className="text-xl md:text-2xl font-display text-foreground pt-2">
            Premios en juego
          </h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>🥇 Primer Premio: 3.000 € + trofeo</li>
            <li>🥈 Segundo Premio: 2.500 € + trofeo</li>
            <li>🥉 Tercer Premio: 2.000 € + trofeo</li>
            <li>🥁 Mejor Percusión: 200 € + trofeo</li>
            <li>🎺 Mejor Solista: 100 € + trofeo</li>
          </ul>

          <h3 className="text-xl md:text-2xl font-display text-foreground pt-2">
            Una cita que crece cada año
          </h3>
          <p>
            El concurso, que arrancó en 2014, se ha consolidado como uno de los
            certámenes de charangas de mayor prestigio del panorama nacional. Según
            datos de la organización, el evento congrega habitualmente a más de 6.000
            espectadores, con la participación de cerca de un centenar de músicos
            repartidos en distintas agrupaciones y el respaldo de más de 1.000
            peñistas venidos de toda España.
          </p>
          <p>
            Las charangas seleccionadas disfrutan además de alojamiento gratuito en el
            albergue "El Florán" y manutención completa durante el fin de semana, lo
            que ha convertido a Sotrondio en una parada habitual del circuito
            charanguero nacional.
          </p>
        </article>
      </main>

      <Footer />
    </div>
  );
};

export default Charangas2026;

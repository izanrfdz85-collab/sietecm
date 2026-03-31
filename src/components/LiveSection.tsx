const LiveSection = () => {
  return (
    <section id="envivo" className="bg-card py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-4xl md:text-5xl font-display">EN DIRECTO</h2>
          <span className="flex items-center gap-1.5 bg-destructive/20 text-destructive text-sm font-bold px-3 py-1 rounded-full animate-pulse">
            <span className="w-2 h-2 bg-destructive rounded-full" />
            DIRECTO
          </span>
        </div>

        <div className="rounded-lg overflow-hidden bg-background aspect-video max-w-4xl mx-auto">
          <iframe
            src="https://player.twitch.tv/?channel=casmedia_&parent=id-preview--232aa6a0-21c7-4b50-814c-25d4fcd7460c.lovable.app&parent=cuencastv.lovable.app&parent=localhost"
            height="100%"
            width="100%"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      </div>
    </section>
  );
};

export default LiveSection;

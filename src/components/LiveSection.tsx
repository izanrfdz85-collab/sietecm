const LiveSection = () => {
  return (
    <section id="envivo" className="bg-card py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-4xl md:text-5xl font-display">EN VIVO</h2>
          <span className="flex items-center gap-1.5 bg-destructive/20 text-destructive text-sm font-bold px-3 py-1 rounded-full animate-pulse">
            <span className="w-2 h-2 bg-destructive rounded-full" />
            DIRECTO
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Twitch embedded player */}
          <div className="lg:col-span-2 relative rounded-lg overflow-hidden bg-background aspect-video">
            <iframe
              src="https://player.twitch.tv/?channel=casmedia_&parent=id-preview--232aa6a0-21c7-4b50-814c-25d4fcd7460c.lovable.app&parent=cuencastv.lovable.app&parent=localhost"
              height="100%"
              width="100%"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </div>

          {/* Twitch chat */}
          <div className="rounded-lg overflow-hidden bg-background h-[400px] lg:h-auto">
            <iframe
              src="https://www.twitch.tv/embed/casmedia_/chat?parent=id-preview--232aa6a0-21c7-4b50-814c-25d4fcd7460c.lovable.app&parent=cuencastv.lovable.app&parent=localhost&darkpopout"
              height="100%"
              width="100%"
              className="w-full h-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiveSection;

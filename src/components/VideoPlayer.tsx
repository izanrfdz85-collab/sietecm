import { useEffect, useRef } from "react";
import * as PlyrNS from "plyr";
import "plyr/dist/plyr.css";

// Plyr ships as a CommonJS module; normalize the default export across bundlers.
const Plyr = ((PlyrNS as unknown as { default?: typeof import("plyr") }).default ??
  PlyrNS) as typeof import("plyr");
type Plyr = InstanceType<typeof Plyr>;

interface VideoPlayerProps {
  src: string;
  poster?: string;
  autoPlay?: boolean;
}

const VideoPlayer = ({ src, poster, autoPlay }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<Plyr | null>(null);

  useEffect(() => {
    if (!videoRef.current) return;
    playerRef.current = new Plyr(videoRef.current, {
      controls: [
        "play-large",
        "play",
        "progress",
        "current-time",
        "duration",
        "mute",
        "volume",
        "settings",
        "pip",
        "fullscreen",
      ],
      settings: ["speed"],
      speed: { selected: 1, options: [0.5, 1, 1.25, 1.5, 2] },
    });
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      controls
      autoPlay={autoPlay}
      playsInline
      className="w-full h-full"
    />
  );
};

export default VideoPlayer;

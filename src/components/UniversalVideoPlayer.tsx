import React, { useEffect, useRef } from "react";
import ReactPlayer from "react-player";
import Hls from "hls.js";

interface UniversalVideoPlayerProps {
  url: string;
  title?: string;
  poster?: string;
  autoPlay?: boolean;
  controls?: boolean;
  className?: string;
}

export function UniversalVideoPlayer({
  url,
  title,
  poster,
  autoPlay = true,
  controls = true,
  className = "w-full h-full"
}: UniversalVideoPlayerProps) {
  if (!url) return null;

  const cleanUrl = url.trim();
  const lowerUrl = cleanUrl.toLowerCase();

  const isAudio =
    lowerUrl.startsWith("data:audio/") ||
    lowerUrl.endsWith(".mp3") ||
    lowerUrl.endsWith(".wav") ||
    lowerUrl.endsWith(".m4a") ||
    lowerUrl.endsWith(".ogg") ||
    lowerUrl.endsWith(".aac");

  const isHls = lowerUrl.includes(".m3u8") || lowerUrl.includes("b-cdn.net");
  const isDirectVideo =
    lowerUrl.endsWith(".mp4") ||
    lowerUrl.endsWith(".webm") ||
    lowerUrl.endsWith(".mov") ||
    lowerUrl.startsWith("data:video/");

  if (isAudio) {
    return (
      <div className={`bg-slate-950 p-6 flex flex-col items-center justify-center gap-4 relative ${className}`}>
        {poster && (
          <img src={poster} alt={title || "Audio"} className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm" />
        )}
        <div className="relative z-10 w-full flex flex-col items-center gap-2 text-center">
          <span className="text-white text-xs font-semibold uppercase tracking-wider bg-sage-800 px-3 py-1 rounded">
            Audio Lecture
          </span>
          {title && <h4 className="text-white font-medium text-sm">{title}</h4>}
          <audio src={cleanUrl} controls autoPlay={autoPlay} className="w-full max-w-md h-10 mt-2" />
        </div>
      </div>
    );
  }

  // HLS stream (.m3u8) or Bunny CDN stream
  if (isHls) {
    return <HlsStreamPlayer url={cleanUrl} poster={poster} autoPlay={autoPlay} controls={controls} className={className} />;
  }

  // Direct MP4 / WebM video file
  if (isDirectVideo) {
    return (
      <video
        src={cleanUrl}
        poster={poster}
        controls={controls}
        autoPlay={autoPlay}
        playsInline
        className={`object-contain bg-black ${className}`}
      />
    );
  }

  // YouTube / Vimeo / Iframe URL or ReactPlayer fallback
  const ytMatch = cleanUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (ytMatch && ytMatch[1]) {
    const embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=${autoPlay ? 1 : 0}&rel=0`;
    return (
      <iframe
        src={embedUrl}
        title={title || "Course Video"}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className={`border-0 ${className}`}
      />
    );
  }

  // Fallback to ReactPlayer
  return (
    <div className={`relative bg-black ${className}`}>
      <ReactPlayer
        url={cleanUrl}
        playing={autoPlay}
        controls={controls}
        width="100%"
        height="100%"
        config={{ file: { forceHLS: true } }}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
    </div>
  );
}

function HlsStreamPlayer({
  url,
  poster,
  autoPlay,
  controls,
  className
}: {
  url: string;
  poster?: string;
  autoPlay: boolean;
  controls: boolean;
  className: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (autoPlay) {
          video.play().catch((err) => {
            console.warn("HLS autoplay prevented by browser policy:", err);
          });
        }
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls?.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls?.recoverMediaError();
              break;
            default:
              hls?.destroy();
              break;
          }
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Native Apple HLS (Safari/iOS)
      video.src = url;
      if (autoPlay) {
        video.addEventListener("loadedmetadata", () => {
          video.play().catch(() => {});
        });
      }
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [url, autoPlay]);

  return (
    <video
      ref={videoRef}
      poster={poster}
      controls={controls}
      autoPlay={autoPlay}
      playsInline
      className={`object-contain bg-black ${className}`}
    />
  );
}

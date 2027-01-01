import { MediaItem, resolveSafeMedia } from '../utils/mediaHelpers';
import { RichText } from './RichText';

interface MediaEmbedProps {
  media?: MediaItem | null;
  className?: string;
}

export function MediaEmbed({ media, className = '' }: MediaEmbedProps) {
  const resolved = resolveSafeMedia(media);
  if (!resolved) return null;

  return (
    <figure
      className={`overflow-hidden rounded-2xl border border-[#DCE6E2] bg-[#F8FBFA] ${className}`}
    >
      {resolved.kind === 'image' && (
        <div className="flex items-center justify-center bg-[#F2F7F5]">
          <img
            src={resolved.src}
            alt={resolved.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="max-h-[460px] w-full object-contain"
          />
        </div>
      )}

      {resolved.kind === 'video' && (
        <div className="aspect-video bg-[#0C2520]">
          <video
            src={resolved.src}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-contain"
          />
        </div>
      )}

      {resolved.kind === 'iframe' && (
        <div className="aspect-video bg-[#0C2520]">
          <iframe
            src={resolved.src}
            title={resolved.caption || `${resolved.provider} video`}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )}

      {resolved.caption && (
        <figcaption className="border-t border-[#E4ECE8] bg-white px-4 py-3 text-[13px] leading-relaxed text-[#435A53]">
          <RichText text={resolved.caption} />
        </figcaption>
      )}
    </figure>
  );
}

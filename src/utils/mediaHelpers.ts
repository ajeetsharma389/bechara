export type MediaType = 'image' | 'video';

export interface MediaItem {
  type: MediaType;
  url: string;
  caption?: string;
  alt?: string;
}

export type ResolvedMedia =
  | { kind: 'image'; src: string; alt: string; caption?: string }
  | { kind: 'video'; src: string; caption?: string }
  | { kind: 'iframe'; src: string; provider: 'YouTube' | 'Vimeo' | 'Google Drive'; caption?: string };

const MAX_INLINE_IMAGE_LENGTH = 450000; // ~330 KB binary ceiling (safe inside 1 MB Firestore doc)
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const DIRECT_VIDEO_EXT_REGEX = /\.(mp4|webm|ogg|mov)(\?.*|#.*)?$/i;
const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID_REGEX = /^\d{6,12}$/;
const DRIVE_ID_REGEX = /^[A-Za-z0-9_-]{10,80}$/;

function parseHttpUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function extractYouTubeId(raw: string): string | null {
  const url = parseHttpUrl(raw);
  if (!url) return null;
  const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');

  if (host === 'youtu.be') {
    const candidate = url.pathname.slice(1).split('/')[0] ?? '';
    return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
  }

  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const watchId = url.searchParams.get('v');
    if (watchId && YOUTUBE_ID_REGEX.test(watchId)) return watchId;

    const parts = url.pathname.split('/').filter(Boolean);
    if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
      return YOUTUBE_ID_REGEX.test(parts[1]) ? parts[1] : null;
    }
  }

  return null;
}

export function extractVimeoId(raw: string): string | null {
  const url = parseHttpUrl(raw);
  if (!url) return null;
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'vimeo.com') {
    const parts = url.pathname.split('/').filter(Boolean);
    const last = parts[parts.length - 1] ?? '';
    return VIMEO_ID_REGEX.test(last) ? last : null;
  }
  if (host === 'player.vimeo.com') {
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'video' && parts[1] && VIMEO_ID_REGEX.test(parts[1])) {
      return parts[1];
    }
  }
  return null;
}

export function extractGoogleDriveId(raw: string): string | null {
  const url = parseHttpUrl(raw);
  if (!url) return null;
  if (url.hostname !== 'drive.google.com') return null;
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts[0] === 'file' && parts[1] === 'd' && parts[2] && DRIVE_ID_REGEX.test(parts[2])) {
    return parts[2];
  }
  const idParam = url.searchParams.get('id');
  if (idParam && DRIVE_ID_REGEX.test(idParam)) return idParam;
  return null;
}

/**
 * Validates and converts a CMS MediaItem into a safe renderable descriptor.
 * Rejects javascript:, data:text/html, untrusted iframe origins, and oversized data URLs.
 */
export function resolveSafeMedia(media: MediaItem | null | undefined): ResolvedMedia | null {
  if (!media || typeof media !== 'object') return null;
  const rawUrl = typeof media.url === 'string' ? media.url.trim() : '';
  if (!rawUrl) return null;

  const caption =
    typeof media.caption === 'string' && media.caption.trim().length > 0
      ? media.caption.trim()
      : undefined;

  if (media.type === 'image') {
    if (rawUrl.startsWith('data:image/')) {
      if (rawUrl.length > MAX_INLINE_IMAGE_LENGTH) return null;
      if (!SAFE_DATA_IMAGE_REGEX.test(rawUrl)) return null;
      return {
        kind: 'image',
        src: rawUrl,
        alt: (media.alt ?? '').trim() || caption || 'IVF guide illustration',
        caption,
      };
    }

    const driveId = extractGoogleDriveId(rawUrl);
    if (driveId) {
      return {
        kind: 'image',
        src: `https://lh3.googleusercontent.com/d/${driveId}`,
        alt: (media.alt ?? '').trim() || caption || 'IVF guide illustration',
        caption,
      };
    }

    const parsed = parseHttpUrl(rawUrl);
    if (!parsed) return null;
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return {
      kind: 'image',
      src: parsed.toString(),
      alt: (media.alt ?? '').trim() || caption || 'IVF guide illustration',
      caption,
    };
  }

  if (media.type === 'video') {
    const ytId = extractYouTubeId(rawUrl);
    if (ytId) {
      return {
        kind: 'iframe',
        provider: 'YouTube',
        src: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0`,
        caption,
      };
    }

    const vimeoId = extractVimeoId(rawUrl);
    if (vimeoId) {
      return {
        kind: 'iframe',
        provider: 'Vimeo',
        src: `https://player.vimeo.com/video/${vimeoId}`,
        caption,
      };
    }

    const driveId = extractGoogleDriveId(rawUrl);
    if (driveId) {
      return {
        kind: 'iframe',
        provider: 'Google Drive',
        src: `https://drive.google.com/file/d/${driveId}/preview`,
        caption,
      };
    }

    const parsed = parseHttpUrl(rawUrl);
    if (parsed && parsed.protocol === 'https:' && DIRECT_VIDEO_EXT_REGEX.test(parsed.pathname + parsed.search)) {
      return {
        kind: 'video',
        src: parsed.toString(),
        caption,
      };
    }

    return null;
  }

  return null;
}

export function normalizeMediaInput(input: unknown): MediaItem | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const obj = input as Record<string, unknown>;
  if (obj.type !== 'image' && obj.type !== 'video') return null;
  if (typeof obj.url !== 'string' || !obj.url.trim()) return null;
  const item: MediaItem = {
    type: obj.type,
    url: obj.url.trim(),
  };
  if (typeof obj.caption === 'string' && obj.caption.trim()) {
    item.caption = obj.caption.trim();
  }
  if (typeof obj.alt === 'string' && obj.alt.trim()) {
    item.alt = obj.alt.trim();
  }
  return resolveSafeMedia(item) ? item : null;
}

export function isGifFile(file: { type?: string; name?: string }): boolean {
  if (typeof file.type === 'string' && file.type.toLowerCase() === 'image/gif') {
    return true;
  }
  return typeof file.name === 'string' && /\.gif$/i.test(file.name.trim());
}

export const MAX_INLINE_IMAGE_DATA_LENGTH = MAX_INLINE_IMAGE_LENGTH;

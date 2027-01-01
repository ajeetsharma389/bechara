import { ChangeEvent, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Trash2, Upload, Video } from 'lucide-react';
import {
  isGifFile,
  MAX_INLINE_IMAGE_DATA_LENGTH,
  MediaItem,
  MediaType,
  resolveSafeMedia,
} from '../../utils/mediaHelpers';
import { MediaEmbed } from '../MediaEmbed';

interface MediaFieldProps {
  label: string;
  helperText?: string;
  value?: MediaItem | null;
  onChange: (next: MediaItem | null) => void;
}

const inputCls =
  'w-full rounded-xl border border-[#DCE6E2] bg-white px-3.5 py-2 text-[13.5px] text-[#122621] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read that file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageToDataUrl(file: File): Promise<string> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read that image file.'));
      el.src = bitmapUrl;
    });

    const maxWidths = [960, 760, 600, 480];
    const qualities = [0.78, 0.65, 0.52];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image compression is not supported in this browser.');

    for (const maxW of maxWidths) {
      const scale = Math.min(1, maxW / img.width);
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const q of qualities) {
        const webp = canvas.toDataURL('image/webp', q);
        if (webp.startsWith('data:image/webp;base64,') && webp.length <= MAX_INLINE_IMAGE_DATA_LENGTH) {
          return webp;
        }
        const jpeg = canvas.toDataURL('image/jpeg', q);
        if (jpeg.length <= MAX_INLINE_IMAGE_DATA_LENGTH) {
          return jpeg;
        }
      }
    }

    throw new Error(
      'This image is too detailed to store inline. Please use a smaller image or paste an https:// image link instead.'
    );
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function MediaField({ label, helperText, value, onChange }: MediaFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const mode: 'none' | MediaType = value?.type ?? 'none';
  const hasUrl = Boolean(value?.url?.trim());
  const isValid = hasUrl && Boolean(resolveSafeMedia(value));

  const handleModeChange = (nextMode: 'none' | MediaType) => {
    setUploadError(null);
    if (nextMode === 'none') {
      onChange(null);
      return;
    }
    onChange({
      type: nextMode,
      url: value?.type === nextMode ? value.url : '',
      caption: value?.caption ?? '',
      alt: value?.alt ?? '',
    });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, or WebP image file.');
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      let dataUrl: string;
      if (isGifFile(file)) {
        const rawDataUrl = await readFileAsDataUrl(file);
        if (rawDataUrl.length > MAX_INLINE_IMAGE_DATA_LENGTH) {
          const kb = Math.round(file.size / 1024);
          throw new Error(
            `This animated GIF is ${kb} KB (inline database limit is ~330 KB). Free fix: upload it to Google Drive → Share → "Anyone with the link" (Viewer) → Copy link, and paste that Drive link into the box below. It will auto-convert and stay fully animated.`
          );
        }
        dataUrl = rawDataUrl;
      } else {
        dataUrl = await compressImageToDataUrl(file);
      }
      onChange({
        type: 'image',
        url: dataUrl,
        caption: value?.caption ?? '',
        alt: value?.alt || file.name.replace(/\.[^.]+$/, ''),
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not process that image.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#DCE6E2] bg-white p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[13px] font-semibold text-[#122621]">{label}</p>
          {helperText && <p className="text-[12px] text-[#516861] mt-0.5">{helperText}</p>}
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6E2] bg-[#F4F8F6] p-1">
          {([
            { id: 'none', label: 'None' },
            { id: 'image', label: 'Image', Icon: ImageIcon },
            { id: 'video', label: 'Video', Icon: Video },
          ] as const).map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleModeChange(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#0B4639] text-white'
                    : 'text-[#435A53] hover:text-[#122621]'
                }`}
              >
                {'Icon' in opt && <opt.Icon className="h-3.5 w-3.5" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {value && mode !== 'none' && (
        <div className="space-y-3 pt-1">
          {mode === 'image' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => void handleFileChange(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#0B4639] bg-[#EAF4F0] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0B4639] hover:bg-[#D7ECE4] disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{uploading ? 'Optimizing image…' : 'Upload image from device'}</span>
              </button>
              <span className="text-[12px] text-[#516861]">
                or paste an https:// image/GIF URL or Google Drive share link below
              </span>
            </div>
          )}

          {mode === 'video' && (
            <p className="rounded-lg bg-[#F4F8F6] px-3 py-2 text-[12px] text-[#435A53]">
              Paste a <strong>YouTube</strong>, <strong>Vimeo</strong>, <strong>Google Drive</strong> (set sharing to &ldquo;Anyone with the link&rdquo;), or direct <strong>https://…mp4</strong> video URL. Large raw video files should be hosted on YouTube/Drive so pages load fast.
            </p>
          )}

          <div className="flex items-start gap-2">
            <input
              type="text"
              value={value.url.startsWith('data:image/') ? '' : value.url}
              placeholder={
                value.url.startsWith('data:image/')
                  ? 'Uploaded image attached (paste a URL here to replace it)'
                  : mode === 'image'
                  ? 'https://drive.google.com/file/d/.../view or https://example.com/animation.gif'
                  : 'https://www.youtube.com/watch?v=... or https://.../video.mp4'
              }
              onChange={(e) => {
                setUploadError(null);
                onChange({ ...value, url: e.target.value });
              }}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => handleModeChange('none')}
              title="Remove media"
              aria-label="Remove media"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE6E2] text-[#7D4B3B] hover:bg-[#FFF0EC]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {uploadError && (
            <p className="text-[12px] font-medium text-[#965B00]">{uploadError}</p>
          )}

          {hasUrl && !isValid && (
            <p className="text-[12px] font-medium text-[#965B00]">
              {mode === 'image'
                ? 'Please use a valid https:// image link or upload a PNG/JPG/WebP file.'
                : 'Please paste a valid YouTube, Vimeo, Google Drive, or direct https:// .mp4/.webm video link.'}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {mode === 'image' && (
              <div>
                <label className="block text-[12px] font-medium text-[#435A53] mb-1">
                  Image description (alt text)
                </label>
                <input
                  type="text"
                  placeholder="Short description for accessibility"
                  value={value.alt ?? ''}
                  onChange={(e) => onChange({ ...value, alt: e.target.value })}
                  className={inputCls}
                />
              </div>
            )}
            <div className={mode === 'image' ? '' : 'sm:col-span-2'}>
              <label className="block text-[12px] font-medium text-[#435A53] mb-1">
                Optional caption
              </label>
              <input
                type="text"
                placeholder="Shown below the image or video"
                value={value.caption ?? ''}
                onChange={(e) => onChange({ ...value, caption: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          {isValid && (
            <div className="pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#516861] mb-1.5">
                Live preview
              </p>
              <MediaEmbed media={value} className="max-w-lg" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

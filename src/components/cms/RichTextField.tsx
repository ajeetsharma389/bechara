import { useRef, useState } from 'react';
import {
  Bold,
  Eraser,
  Eye,
  EyeOff,
  Highlighter,
  Italic,
  Underline,
} from 'lucide-react';
import {
  ALLOWED_TEXT_COLORS,
  stripRichTextFormatting,
  wrapSelection,
} from '../../utils/richText';
import { RichText } from '../RichText';

interface RichTextFieldProps {
  label?: string;
  value: string;
  onChange: (next: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  previewDark?: boolean;
}

const inputCls =
  'w-full rounded-b-xl border border-t-0 border-[#DCE6E2] bg-white px-3.5 py-2.5 text-[14px] text-[#122621] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20';

export function RichTextField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  placeholder,
  previewDark = false,
}: RichTextFieldProps) {
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const applyWrap = (prefix: string, suffix: string, fallback = 'text') => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const { value: next, nextStart, nextEnd } = wrapSelection(
      value,
      start,
      end,
      prefix,
      suffix,
      fallback
    );
    onChange(next);
    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(nextStart, nextEnd);
      }
    });
  };

  const handleClearFormatting = () => {
    const el = inputRef.current;
    if (el && el.selectionStart !== null && el.selectionEnd !== null && el.selectionEnd > el.selectionStart) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const cleaned = stripRichTextFormatting(value.slice(start, end));
      onChange(value.slice(0, start) + cleaned + value.slice(end));
      return;
    }
    onChange(stripRichTextFormatting(value));
  };

  const hasFormatting = value !== stripRichTextFormatting(value);

  return (
    <div>
      {label && (
        <label className="block text-[13px] font-semibold text-[#122621] mb-1.5">
          {label}
        </label>
      )}

      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 rounded-t-xl border border-[#DCE6E2] bg-[#F4F8F6] px-2 py-1.5">
        <button
          type="button"
          onClick={() => applyWrap('**', '**', 'bold text')}
          title="Bold"
          aria-label="Bold"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#122621] hover:bg-white hover:text-[#0B4639] transition-colors"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => applyWrap('*', '*', 'italic text')}
          title="Italic"
          aria-label="Italic"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#122621] hover:bg-white hover:text-[#0B4639] transition-colors"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => applyWrap('__', '__', 'underlined text')}
          title="Underline"
          aria-label="Underline"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#122621] hover:bg-white hover:text-[#0B4639] transition-colors"
        >
          <Underline className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => applyWrap('==', '==', 'highlighted')}
          title="Highlight"
          aria-label="Highlight"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#122621] hover:bg-white hover:text-[#0B4639] transition-colors"
        >
          <Highlighter className="h-3.5 w-3.5" />
        </button>

        <span className="mx-0.5 h-4 w-px bg-[#CFE0DA]" aria-hidden="true" />

        {/* Inline font selector */}
        <select
          aria-label="Apply font style to selected text"
          defaultValue=""
          onChange={(e) => {
            if (!e.target.value) return;
            applyWrap(`[font:${e.target.value}]`, '[/font]', 'styled text');
            e.target.value = '';
          }}
          className="h-7 rounded-md border border-[#DCE6E2] bg-white px-1.5 text-[11.5px] font-medium text-[#122621] focus:outline-none focus:ring-1 focus:ring-[#0B4639]"
        >
          <option value="">Font</option>
          <option value="serif">Serif</option>
          <option value="sans">Sans</option>
          <option value="mono">Mono</option>
        </select>

        {/* Inline text size selector */}
        <select
          aria-label="Apply text size to selected text"
          defaultValue=""
          onChange={(e) => {
            if (!e.target.value) return;
            applyWrap(`[size:${e.target.value}]`, '[/size]', 'sized text');
            e.target.value = '';
          }}
          className="h-7 rounded-md border border-[#DCE6E2] bg-white px-1.5 text-[11.5px] font-medium text-[#122621] focus:outline-none focus:ring-1 focus:ring-[#0B4639]"
        >
          <option value="">Size</option>
          <option value="sm">Small</option>
          <option value="base">Normal</option>
          <option value="lg">Large</option>
          <option value="xl">Extra Large</option>
        </select>

        <span className="mx-0.5 h-4 w-px bg-[#CFE0DA]" aria-hidden="true" />

        {/* Curated color swatches */}
        <div className="flex items-center gap-1" role="group" aria-label="Text colors">
          {ALLOWED_TEXT_COLORS.filter((c) => c.hex !== '#FFFFFF').map((swatch) => (
            <button
              key={swatch.hex}
              type="button"
              onClick={() => applyWrap(`[color:${swatch.hex}]`, '[/color]', 'colored text')}
              title={`Color: ${swatch.label}`}
              aria-label={`Apply ${swatch.label} color`}
              style={{ backgroundColor: swatch.hex }}
              className="h-4.5 w-4.5 rounded-full border border-black/15 hover:scale-110 transition-transform"
            />
          ))}
        </div>

        <span className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={handleClearFormatting}
            title="Clear formatting"
            aria-label="Clear formatting"
            disabled={!hasFormatting}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#516861] hover:bg-white hover:text-[#122621] disabled:opacity-35 transition-colors"
          >
            <Eraser className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            title={showPreview ? 'Hide preview' : 'Preview styled text'}
            aria-label={showPreview ? 'Hide preview' : 'Preview styled text'}
            className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium transition-colors ${
              showPreview
                ? 'bg-[#0B4639] text-white'
                : 'text-[#435A53] hover:bg-white hover:text-[#122621]'
            }`}
          >
            {showPreview ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            <span>Preview</span>
          </button>
        </span>
      </div>

      {/* Text Input */}
      {multiline ? (
        <textarea
          ref={(el) => {
            inputRef.current = el;
          }}
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
        />
      ) : (
        <input
          ref={(el) => {
            inputRef.current = el;
          }}
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
        />
      )}

      {/* Optional live styled preview */}
      {(showPreview || hasFormatting) && (
        <div
          className={`mt-1.5 rounded-xl border px-3.5 py-2 text-[13.5px] leading-relaxed ${
            previewDark
              ? 'border-[#1E4A3F] bg-[#0D322A] text-white'
              : 'border-[#E4ECE8] bg-[#FBFDFC] text-[#122621]'
          }`}
        >
          <span
            className={`block font-mono text-[10px] uppercase tracking-[0.08em] mb-1 ${
              previewDark ? 'text-[#8CD5C0]' : 'text-[#516861]'
            }`}
          >
            Live styled preview
          </span>
          <RichText text={value || 'Preview appears here…'} />
        </div>
      )}
    </div>
  );
}

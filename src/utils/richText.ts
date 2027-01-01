export type RichFontKey = 'serif' | 'sans' | 'mono';
export type RichSizeKey = 'sm' | 'base' | 'lg' | 'xl';

export const ALLOWED_TEXT_COLORS: { hex: string; label: string }[] = [
  { hex: '#0B4639', label: 'Forest Green' },
  { hex: '#0D7A67', label: 'Deep Teal' },
  { hex: '#C86446', label: 'Terracotta' },
  { hex: '#965B00', label: 'Warm Amber' },
  { hex: '#1B365D', label: 'Slate Navy' },
  { hex: '#122621', label: 'Deep Ink' },
  { hex: '#FFFFFF', label: 'White' },
];

const COLOR_ALLOWLIST = new Set(ALLOWED_TEXT_COLORS.map((c) => c.hex.toUpperCase()));

export interface RichTextNode {
  type: 'text' | 'bold' | 'italic' | 'underline' | 'highlight' | 'color' | 'font' | 'size' | 'break';
  text?: string;
  children?: RichTextNode[];
  value?: string;
}

const TOKEN_REGEX =
  /(\*\*([\s\S]+?)\*\*(?!\*)|__([\s\S]+?)__|\*([^*\n]+?)\*|==([^=\n]+?)==|\[color:(#[0-9a-fA-F]{6})\]([\s\S]+?)\[\/color\]|\[font:(serif|sans|mono)\]([\s\S]+?)\[\/font\]|\[size:(sm|base|lg|xl)\]([\s\S]+?)\[\/size\]|\n)/;

export function parseRichText(input: string, depth = 0): RichTextNode[] {
  if (!input) return [];
  if (depth > 6) return [{ type: 'text', text: input }];

  const nodes: RichTextNode[] = [];
  let remaining = input;

  while (remaining.length > 0) {
    const match = TOKEN_REGEX.exec(remaining);
    if (!match || match.index === undefined) {
      nodes.push({ type: 'text', text: remaining });
      break;
    }

    if (match.index > 0) {
      nodes.push({ type: 'text', text: remaining.slice(0, match.index) });
    }

    const full = match[0];

    if (full === '\n') {
      nodes.push({ type: 'break' });
    } else if (match[2] !== undefined) {
      nodes.push({ type: 'bold', children: parseRichText(match[2], depth + 1) });
    } else if (match[3] !== undefined) {
      nodes.push({ type: 'underline', children: parseRichText(match[3], depth + 1) });
    } else if (match[4] !== undefined) {
      nodes.push({ type: 'italic', children: parseRichText(match[4], depth + 1) });
    } else if (match[5] !== undefined) {
      nodes.push({ type: 'highlight', children: parseRichText(match[5], depth + 1) });
    } else if (match[6] !== undefined && match[7] !== undefined) {
      const hex = match[6].toUpperCase();
      if (COLOR_ALLOWLIST.has(hex)) {
        nodes.push({ type: 'color', value: hex, children: parseRichText(match[7], depth + 1) });
      } else {
        nodes.push({ type: 'text', text: match[7] });
      }
    } else if (match[8] !== undefined && match[9] !== undefined) {
      nodes.push({ type: 'font', value: match[8], children: parseRichText(match[9], depth + 1) });
    } else if (match[10] !== undefined && match[11] !== undefined) {
      nodes.push({ type: 'size', value: match[10], children: parseRichText(match[11], depth + 1) });
    } else {
      nodes.push({ type: 'text', text: full });
    }

    remaining = remaining.slice(match.index + full.length);
  }

  return nodes;
}

export function stripRichTextFormatting(input: string): string {
  return input
    .replace(/\[color:#[0-9a-fA-F]{6}\]([\s\S]*?)\[\/color\]/g, '$1')
    .replace(/\[font:(?:serif|sans|mono)\]([\s\S]*?)\[\/font\]/g, '$1')
    .replace(/\[size:(?:sm|base|lg|xl)\]([\s\S]*?)\[\/size\]/g, '$1')
    .replace(/\*\*([\s\S]*?)\*\*/g, '$1')
    .replace(/__([\s\S]*?)__/g, '$1')
    .replace(/==([\s\S]*?)==/g, '$1')
    .replace(/\*([^*\n]*?)\*/g, '$1');
}

export function wrapSelection(
  fullText: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: string,
  suffix: string,
  placeholder = 'text'
): { value: string; nextStart: number; nextEnd: number } {
  const start = Math.max(0, Math.min(selectionStart, fullText.length));
  const end = Math.max(start, Math.min(selectionEnd, fullText.length));
  const selected = fullText.slice(start, end) || placeholder;
  const before = fullText.slice(0, start);
  const after = fullText.slice(end);
  const value = `${before}${prefix}${selected}${suffix}${after}`;
  const nextStart = start + prefix.length;
  const nextEnd = nextStart + selected.length;
  return { value, nextStart, nextEnd };
}

export interface SiteDesignSettings {
  headingFont: 'Lora' | 'Merriweather' | 'Playfair Display' | 'Source Serif 4' | 'Plus Jakarta Sans';
  bodyFont: 'Plus Jakarta Sans' | 'Inter' | 'DM Sans' | 'Source Serif 4' | 'Lora';
  monoFont: 'JetBrains Mono' | 'IBM Plex Mono';
  baseFontSize: '15px' | '16px' | '17px' | '18px';
  headingWeight: '500' | '600' | '700';
  primaryColor: string;
  accentColor: string;
  pageBgColor: string;
  bandBgColor: string;
}

export const PAGE_BG_PRESETS: { label: string; pageBg: string; bandBg: string }[] = [
  { label: 'Calm Sage (Default)', pageBg: '#F6F9F8', bandBg: '#F2F7F5' },
  { label: 'Pure White', pageBg: '#FFFFFF', bandBg: '#F4F6F5' },
  { label: 'Warm Cream', pageBg: '#FAF8F4', bandBg: '#F2EFE8' },
  { label: 'Soft Mist Blue', pageBg: '#F3F7FA', bandBg: '#E9F0F6' },
  { label: 'Pale Linen', pageBg: '#F7F5F0', bandBg: '#EEEAE1' },
  { label: 'Mint Tint', pageBg: '#F1F8F5', bandBg: '#E5F2EC' },
];

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim())) {
    return value.trim().toUpperCase();
  }
  return fallback;
}

export const DEFAULT_DESIGN_SETTINGS: SiteDesignSettings = {
  headingFont: 'Lora',
  bodyFont: 'Plus Jakarta Sans',
  monoFont: 'JetBrains Mono',
  baseFontSize: '16px',
  headingWeight: '700',
  primaryColor: '#0B4639',
  accentColor: '#C86446',
  pageBgColor: '#F6F9F8',
  bandBgColor: '#F2F7F5',
};

export const HEADING_FONT_STACKS: Record<SiteDesignSettings['headingFont'], string> = {
  Lora: '"Lora", Georgia, Cambria, "Times New Roman", serif',
  Merriweather: '"Merriweather", Georgia, serif',
  'Playfair Display': '"Playfair Display", Georgia, serif',
  'Source Serif 4': '"Source Serif 4", Georgia, serif',
  'Plus Jakarta Sans': '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
};

export const BODY_FONT_STACKS: Record<SiteDesignSettings['bodyFont'], string> = {
  'Plus Jakarta Sans': '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  Inter: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  'DM Sans': '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  'Source Serif 4': '"Source Serif 4", Georgia, serif',
  Lora: '"Lora", Georgia, serif',
};

export const MONO_FONT_STACKS: Record<SiteDesignSettings['monoFont'], string> = {
  'JetBrains Mono': '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  'IBM Plex Mono': '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

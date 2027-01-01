import {
  BODY_FONT_STACKS,
  DEFAULT_DESIGN_SETTINGS,
  HEADING_FONT_STACKS,
  MONO_FONT_STACKS,
  PAGE_BG_PRESETS,
  sanitizeHexColor,
  SiteDesignSettings,
} from '../../utils/richText';
import { SectionSaveButton } from './CmsSaveAction';

const HEADING_FONTS: SiteDesignSettings['headingFont'][] = [
  'Lora',
  'Merriweather',
  'Playfair Display',
  'Source Serif 4',
  'Plus Jakarta Sans',
];

const BODY_FONTS: SiteDesignSettings['bodyFont'][] = [
  'Plus Jakarta Sans',
  'Inter',
  'DM Sans',
  'Source Serif 4',
  'Lora',
];

const MONO_FONTS: SiteDesignSettings['monoFont'][] = ['JetBrains Mono', 'IBM Plex Mono'];

const FONT_SIZES: { value: SiteDesignSettings['baseFontSize']; label: string }[] = [
  { value: '15px', label: 'Compact (15px)' },
  { value: '16px', label: 'Default (16px)' },
  { value: '17px', label: 'Comfortable (17px)' },
  { value: '18px', label: 'Large (18px)' },
];

const HEADING_WEIGHTS: { value: SiteDesignSettings['headingWeight']; label: string }[] = [
  { value: '500', label: 'Medium (500)' },
  { value: '600', label: 'Semibold (600)' },
  { value: '700', label: 'Bold (700)' },
];

const inputCls =
  'w-full rounded-xl border border-[#DCE6E2] bg-white px-3.5 py-2.5 text-[14px] text-[#122621] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20';
const labelCls = 'block text-[13px] font-semibold text-[#122621] mb-1.5';

export function CmsDesignEditor({
  draft,
  onChange,
}: {
  draft: SiteDesignSettings;
  onChange: (next: SiteDesignSettings) => void;
}) {
  return (
    <div className="space-y-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Heading font family</label>
          <select
            value={draft.headingFont}
            onChange={(e) =>
              onChange({
                ...draft,
                headingFont: e.target.value as SiteDesignSettings['headingFont'],
              })
            }
            className={inputCls}
          >
            {HEADING_FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Body text font family</label>
          <select
            value={draft.bodyFont}
            onChange={(e) =>
              onChange({
                ...draft,
                bodyFont: e.target.value as SiteDesignSettings['bodyFont'],
              })
            }
            className={inputCls}
          >
            {BODY_FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Labels / numbers font (monospace)</label>
          <select
            value={draft.monoFont}
            onChange={(e) =>
              onChange({
                ...draft,
                monoFont: e.target.value as SiteDesignSettings['monoFont'],
              })
            }
            className={inputCls}
          >
            {MONO_FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Global text size</label>
          <select
            value={draft.baseFontSize}
            onChange={(e) =>
              onChange({
                ...draft,
                baseFontSize: e.target.value as SiteDesignSettings['baseFontSize'],
              })
            }
            className={inputCls}
          >
            {FONT_SIZES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Heading weight</label>
          <select
            value={draft.headingWeight}
            onChange={(e) =>
              onChange({
                ...draft,
                headingWeight: e.target.value as SiteDesignSettings['headingWeight'],
              })
            }
            className={inputCls}
          >
            {HEADING_WEIGHTS.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_DESIGN_SETTINGS)}
            className="min-h-[42px] rounded-xl border border-[#DCE6E2] bg-[#F8FBFA] px-4 py-2 text-[13px] font-semibold text-[#435A53] hover:bg-[#EAF2EF]"
          >
            Reset design &amp; colors to defaults
          </button>
        </div>
      </div>

      {/* Website Background Colors */}
      <div className="border-t border-[#E4ECE8] pt-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-[18px] font-bold text-[#122621]">
              Website background colour
            </h3>
            <p className="mt-0.5 text-[13px] text-[#516861]">
              Applies across the whole public website. Pick a calm preset or choose any custom colour.
            </p>
          </div>
          <SectionSaveButton label="Save design" />
        </div>

        <div className="flex flex-wrap gap-2">
          {PAGE_BG_PRESETS.map((preset) => {
            const active =
              draft.pageBgColor?.toUpperCase() === preset.pageBg.toUpperCase() &&
              draft.bandBgColor?.toUpperCase() === preset.bandBg.toUpperCase();
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onChange({
                    ...draft,
                    pageBgColor: preset.pageBg,
                    bandBgColor: preset.bandBg,
                  })
                }
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'border-[#0B4639] bg-[#EAF4F0] text-[#0B4639]'
                    : 'border-[#DCE6E2] bg-white text-[#2F4640] hover:bg-[#F8FBFA]'
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-[#B8CCC4]"
                  style={{ backgroundColor: preset.pageBg }}
                />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Main page background</label>
            <div className="flex items-center gap-2.5">
              <input
                type="color"
                aria-label="Main page background colour picker"
                value={sanitizeHexColor(draft.pageBgColor, DEFAULT_DESIGN_SETTINGS.pageBgColor)}
                onChange={(e) =>
                  onChange({ ...draft, pageBgColor: e.target.value.toUpperCase() })
                }
                className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-[#DCE6E2] bg-white p-1"
              />
              <input
                type="text"
                aria-label="Main page background hex code"
                value={draft.pageBgColor || DEFAULT_DESIGN_SETTINGS.pageBgColor}
                onChange={(e) => onChange({ ...draft, pageBgColor: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Alternate section band background</label>
            <div className="flex items-center gap-2.5">
              <input
                type="color"
                aria-label="Alternate section background colour picker"
                value={sanitizeHexColor(draft.bandBgColor, DEFAULT_DESIGN_SETTINGS.bandBgColor)}
                onChange={(e) =>
                  onChange({ ...draft, bandBgColor: e.target.value.toUpperCase() })
                }
                className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-[#DCE6E2] bg-white p-1"
              />
              <input
                type="text"
                aria-label="Alternate section background hex code"
                value={draft.bandBgColor || DEFAULT_DESIGN_SETTINGS.bandBgColor}
                onChange={(e) => onChange({ ...draft, bandBgColor: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Preview Specimen */}
      <div
        className="rounded-2xl border border-[#DCE6E2] p-6 sm:p-8 space-y-4 transition-colors"
        style={{
          backgroundColor: sanitizeHexColor(draft.pageBgColor, DEFAULT_DESIGN_SETTINGS.pageBgColor),
        }}
      >
        <p
          style={{ fontFamily: MONO_FONT_STACKS[draft.monoFont] }}
          className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0D7A67]"
        >
          Live site preview · {draft.baseFontSize} base ·{' '}
          {sanitizeHexColor(draft.pageBgColor, DEFAULT_DESIGN_SETTINGS.pageBgColor)}
        </p>
        <h3
          style={{
            fontFamily: HEADING_FONT_STACKS[draft.headingFont],
            fontWeight: Number(draft.headingWeight),
          }}
          className="text-[28px] leading-tight text-[#122621]"
        >
          Understand male infertility first. Then decide on IVF — with clarity.
        </h3>
        <p
          style={{
            fontFamily: BODY_FONT_STACKS[draft.bodyFont],
            fontSize: draft.baseFontSize,
          }}
          className="leading-relaxed text-[#435A53]"
        >
          Every heading, paragraph, checklist, background colour, and custom page across the public website updates once you click <strong>Save &amp; Publish</strong>.
        </p>
        <div
          className="rounded-xl border border-[#DCE6E2] px-4 py-3 text-[13px] text-[#334B45]"
          style={{
            backgroundColor: sanitizeHexColor(draft.bandBgColor, DEFAULT_DESIGN_SETTINGS.bandBgColor),
          }}
        >
          Sample alternate section band ({sanitizeHexColor(draft.bandBgColor, DEFAULT_DESIGN_SETTINGS.bandBgColor)})
        </div>
      </div>
    </div>
  );
}

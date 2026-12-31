import {
  BODY_FONT_STACKS,
  DEFAULT_DESIGN_SETTINGS,
  HEADING_FONT_STACKS,
  MONO_FONT_STACKS,
  SiteDesignSettings,
} from '../../utils/richText';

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
            Reset typography to defaults
          </button>
        </div>
      </div>

      {/* Live Preview Specimen */}
      <div className="rounded-2xl border border-[#DCE6E2] bg-[#F8FBFA] p-6 sm:p-8 space-y-4">
        <p
          style={{ fontFamily: MONO_FONT_STACKS[draft.monoFont] }}
          className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0D7A67]"
        >
          Live typography preview · {draft.baseFontSize} base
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
          Every heading, paragraph, checklist, and custom page across the public website updates immediately once you click <strong>Publish live</strong>. You can also apply bold, italic, underline, highlights, fonts, sizes, and colors inline inside any content editor.
        </p>
      </div>
    </div>
  );
}

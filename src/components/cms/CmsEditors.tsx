import { Plus, Trash2 } from 'lucide-react';
import {
  AssistantCmsContent,
  ChoosingCmsContent,
  CostsCmsContent,
  HomeCmsContent,
  IvfCmsContent,
  UnderstandingCmsContent,
} from '../../lib/cmsSchema';
import { RichTextField } from './RichTextField';
import { SectionSaveButton } from './CmsSaveAction';
import { MediaField } from './MediaField';

const inputCls =
  'w-full rounded-xl border border-[#DCE6E2] bg-white px-3.5 py-2.5 text-[14px] text-[#122621] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20';
const labelCls = 'block text-[13px] font-semibold text-[#122621] mb-1.5';

function Field({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  rich = false,
  previewDark = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
  rows?: number;
  rich?: boolean;
  previewDark?: boolean;
}) {
  if (multiline || rich) {
    return (
      <RichTextField
        label={label}
        value={value}
        onChange={onChange}
        multiline={multiline}
        rows={rows}
        previewDark={previewDark}
      />
    );
  }
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </div>
  );
}

function StringListEditor({
  label,
  items,
  onChange,
  addLabel = 'Add item',
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  addLabel?: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className={labelCls}>{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ''])}
          className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6E2] bg-[#F4F8F6] px-2.5 py-1 text-[12px] font-semibold text-[#0B4639] hover:bg-[#E7F0EC]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{addLabel}</span>
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              aria-label={`Remove item ${idx + 1}`}
              className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE6E2] text-[#7D4B3B] hover:bg-[#FFF0EC]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeEditor({
  draft,
  onChange,
}: {
  draft: HomeCmsContent;
  onChange: (next: HomeCmsContent) => void;
}) {
  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand name" value={draft.brandName} onChange={(v) => onChange({ ...draft, brandName: v })} />
        <Field label="Brand subtitle (footer)" value={draft.brandSubtitle} onChange={(v) => onChange({ ...draft, brandSubtitle: v })} />
      </div>
      <Field label="Top hero tagline (above headline)" value={draft.heroKicker} onChange={(v) => onChange({ ...draft, heroKicker: v })} rich previewDark />
      <Field label="Hero headline" value={draft.heroHeadline} onChange={(v) => onChange({ ...draft, heroHeadline: v })} rich previewDark />
      <Field label="Hero subtitle" value={draft.heroSubtitle} onChange={(v) => onChange({ ...draft, heroSubtitle: v })} multiline previewDark />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Primary hero button" value={draft.primaryCtaLabel} onChange={(v) => onChange({ ...draft, primaryCtaLabel: v })} />
        <Field label="Secondary hero button" value={draft.secondaryCtaLabel} onChange={(v) => onChange({ ...draft, secondaryCtaLabel: v })} />
      </div>
      <MediaField
        label="Hero banner image or video (optional)"
        helperText="Displayed beside or below the hero text on the homepage."
        value={draft.heroMedia}
        onChange={(v) => onChange({ ...draft, heroMedia: v })}
      />

      <div className="border-t border-[#E4ECE8] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">Why Male-First cards</h3>
          <SectionSaveButton label="Save cards" />
        </div>
        <MediaField
          label="Section image or video (optional)"
          value={draft.whyMedia}
          onChange={(v) => onChange({ ...draft, whyMedia: v })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Small label above heading" value={draft.whyKicker} onChange={(v) => onChange({ ...draft, whyKicker: v })} rich />
          <Field label="Section headline" value={draft.whyHeadline} onChange={(v) => onChange({ ...draft, whyHeadline: v })} rich />
        </div>
        {draft.whyCards.map((card, idx) => (
          <div key={idx} className="rounded-xl border border-[#E4ECE8] bg-[#F8FBFA] p-4 space-y-3">
            <Field
              label={`Card ${idx + 1} title`}
              value={card.title}
              onChange={(v) => {
                const next = [...draft.whyCards];
                next[idx] = { ...card, title: v };
                onChange({ ...draft, whyCards: next });
              }}
            />
            <Field
              label={`Card ${idx + 1} body`}
              value={card.body}
              multiline
              rows={2}
              onChange={(v) => {
                const next = [...draft.whyCards];
                next[idx] = { ...card, body: v };
                onChange({ ...draft, whyCards: next });
              }}
            />
          </div>
        ))}
      </div>

      <div className="border-t border-[#E4ECE8] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">Path section, CTA banner &amp; footer</h3>
          <SectionSaveButton label="Save footer & CTA" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Path headline" value={draft.pathHeadline} onChange={(v) => onChange({ ...draft, pathHeadline: v })} rich />
          <Field label="Path subtitle" value={draft.pathSubtitle} onChange={(v) => onChange({ ...draft, pathSubtitle: v })} rich />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Bottom CTA title" value={draft.ctaBannerTitle} onChange={(v) => onChange({ ...draft, ctaBannerTitle: v })} rich previewDark />
          <Field label="Bottom CTA subtitle" value={draft.ctaBannerSubtitle} onChange={(v) => onChange({ ...draft, ctaBannerSubtitle: v })} rich previewDark />
        </div>
        <Field label="Footer description" value={draft.footerTagline} onChange={(v) => onChange({ ...draft, footerTagline: v })} multiline rows={2} />
        <Field label="Neutrality pledge" value={draft.footerNeutralityPledge} onChange={(v) => onChange({ ...draft, footerNeutralityPledge: v })} />
        <Field label="Footer safety notice" value={draft.footerSafetyText} onChange={(v) => onChange({ ...draft, footerSafetyText: v })} multiline rows={2} />
        <Field label="Footer helpline text" value={draft.footerHelplineText} onChange={(v) => onChange({ ...draft, footerHelplineText: v })} multiline rows={2} />
      </div>
    </div>
  );
}

export function UnderstandingEditor({
  draft,
  onChange,
}: {
  draft: UnderstandingCmsContent;
  onChange: (next: UnderstandingCmsContent) => void;
}) {
  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Top page label (above title)" value={draft.kicker} onChange={(v) => onChange({ ...draft, kicker: v })} />
        <Field label="Page title" value={draft.title} onChange={(v) => onChange({ ...draft, title: v })} rich />
      </div>
      <Field label="Subtitle" value={draft.subtitle} onChange={(v) => onChange({ ...draft, subtitle: v })} multiline rows={2} />
      <div className="rounded-xl border border-[#EED592] bg-[#FFFDF2] p-4 space-y-3">
        <Field label="Disclaimer title" value={draft.disclaimerTitle} onChange={(v) => onChange({ ...draft, disclaimerTitle: v })} />
        <Field label="Disclaimer body" value={draft.disclaimerBody} onChange={(v) => onChange({ ...draft, disclaimerBody: v })} multiline rows={2} />
      </div>
      <Field label="Intro heading" value={draft.introTitle} onChange={(v) => onChange({ ...draft, introTitle: v })} />
      <Field label="Intro paragraph 1" value={draft.introParagraph1} onChange={(v) => onChange({ ...draft, introParagraph1: v })} multiline rows={3} />
      <Field label="Intro paragraph 2" value={draft.introParagraph2} onChange={(v) => onChange({ ...draft, introParagraph2: v })} multiline rows={2} />
      <div className="grid gap-4 sm:grid-cols-2">
        <MediaField
          label="Page header image or video (optional)"
          value={draft.heroMedia}
          onChange={(v) => onChange({ ...draft, heroMedia: v })}
        />
        <MediaField
          label="Intro section image or video (optional)"
          value={draft.introMedia}
          onChange={(v) => onChange({ ...draft, introMedia: v })}
        />
      </div>

      <div className="border-t border-[#E4ECE8] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">Highlight statistics</h3>
          <SectionSaveButton label="Save stats" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {draft.stats.map((st, idx) => (
            <div key={idx} className="rounded-xl border border-[#E4ECE8] bg-[#F8FBFA] p-4 space-y-2">
              <Field
                label={`Stat ${idx + 1} value`}
                value={st.value}
                onChange={(v) => {
                  const next = [...draft.stats];
                  next[idx] = { ...st, value: v };
                  onChange({ ...draft, stats: next });
                }}
              />
              <Field
                label="Label"
                value={st.label}
                onChange={(v) => {
                  const next = [...draft.stats];
                  next[idx] = { ...st, label: v };
                  onChange({ ...draft, stats: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[#E4ECE8] pt-6 grid gap-6 lg:grid-cols-2">
        <StringListEditor
          label="See a doctor if you notice"
          items={draft.routineSigns}
          onChange={(next) => onChange({ ...draft, routineSigns: next })}
          addLabel="Add sign"
        />
        <StringListEditor
          label="Urgent — same-day care"
          items={draft.urgentSigns}
          onChange={(next) => onChange({ ...draft, urgentSigns: next })}
          addLabel="Add urgent sign"
        />
      </div>

      <div className="border-t border-[#E4ECE8] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">
            WHO 6th edition semen analysis rows
          </h3>
          <SectionSaveButton label="Save table" />
        </div>
        {draft.semenParameters.map((p, idx) => (
          <div key={p.id} className="rounded-xl border border-[#E4ECE8] bg-[#F8FBFA] p-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Parameter"
                value={p.label}
                onChange={(v) => {
                  const next = [...draft.semenParameters];
                  next[idx] = { ...p, label: v };
                  onChange({ ...draft, semenParameters: next });
                }}
              />
              <Field
                label="Reference limit"
                value={p.limit}
                onChange={(v) => {
                  const next = [...draft.semenParameters];
                  next[idx] = { ...p, limit: v };
                  onChange({ ...draft, semenParameters: next });
                }}
              />
            </div>
            <Field
              label="Plain meaning"
              value={p.plainMeaning}
              multiline
              rows={2}
              onChange={(v) => {
                const next = [...draft.semenParameters];
                next[idx] = { ...p, plainMeaning: v };
                onChange({ ...draft, semenParameters: next });
              }}
            />
            <Field
              label="If below limit"
              value={p.belowLimitNote}
              multiline
              rows={2}
              onChange={(v) => {
                const next = [...draft.semenParameters];
                next[idx] = { ...p, belowLimitNote: v };
                onChange({ ...draft, semenParameters: next });
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function IvfEditor({
  draft,
  onChange,
}: {
  draft: IvfCmsContent;
  onChange: (next: IvfCmsContent) => void;
}) {
  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Top page label (above title)" value={draft.kicker} onChange={(v) => onChange({ ...draft, kicker: v })} />
        <Field label="Page title" value={draft.title} onChange={(v) => onChange({ ...draft, title: v })} rich />
      </div>
      <Field label="Subtitle" value={draft.subtitle} onChange={(v) => onChange({ ...draft, subtitle: v })} multiline rows={2} />
      <MediaField
        label="Page top image or video (optional)"
        value={draft.heroMedia}
        onChange={(v) => onChange({ ...draft, heroMedia: v })}
      />

      <div className="border-t border-[#E4ECE8] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">IVF roadmap phases</h3>
          <SectionSaveButton label="Save roadmap" />
        </div>
        <MediaField
          label="Overview image or video (shown under “How to proceed for IVF — step by step”)"
          helperText="Optional diagram or explainer video covering the full IVF journey."
          value={draft.roadmapMedia}
          onChange={(next) => onChange({ ...draft, roadmapMedia: next })}
        />
        {draft.roadmapPhases.map((phase, idx) => (
          <div key={phase.number} className="rounded-xl border border-[#E4ECE8] bg-[#F8FBFA] p-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label={`Phase ${phase.number} title`}
                value={phase.title}
                onChange={(v) => {
                  const next = [...draft.roadmapPhases];
                  next[idx] = { ...phase, title: v };
                  onChange({ ...draft, roadmapPhases: next });
                }}
              />
              <Field
                label="Typical duration"
                value={phase.duration}
                onChange={(v) => {
                  const next = [...draft.roadmapPhases];
                  next[idx] = { ...phase, duration: v };
                  onChange({ ...draft, roadmapPhases: next });
                }}
              />
            </div>
            <Field
              label="What happens"
              value={phase.summary}
              multiline
              rows={2}
              onChange={(v) => {
                const next = [...draft.roadmapPhases];
                next[idx] = { ...phase, summary: v };
                onChange({ ...draft, roadmapPhases: next });
              }}
            />
            <Field
              label="The man’s role"
              value={phase.maleRole}
              multiline
              rows={2}
              onChange={(v) => {
                const next = [...draft.roadmapPhases];
                next[idx] = { ...phase, maleRole: v };
                onChange({ ...draft, roadmapPhases: next });
              }}
            />
            <MediaField
              label={`Phase ${phase.number} image or video (optional)`}
              value={phase.media ?? null}
              onChange={(nextMedia) => {
                const next = [...draft.roadmapPhases];
                next[idx] = { ...phase, media: nextMedia };
                onChange({ ...draft, roadmapPhases: next });
              }}
            />
          </div>
        ))}
      </div>

      <div className="border-t border-[#E4ECE8] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">Emotional coping strategies</h3>
          <SectionSaveButton label="Save strategies" />
        </div>
        {draft.emotionalStrategies.map((item, idx) => (
          <div key={idx} className="rounded-xl border border-[#E4ECE8] bg-[#F8FBFA] p-4 space-y-2">
            <Field
              label={`Strategy ${idx + 1} title`}
              value={item.title}
              onChange={(v) => {
                const next = [...draft.emotionalStrategies];
                next[idx] = { ...item, title: v };
                onChange({ ...draft, emotionalStrategies: next });
              }}
            />
            <Field
              label="Detail"
              value={item.detail}
              multiline
              rows={2}
              onChange={(v) => {
                const next = [...draft.emotionalStrategies];
                next[idx] = { ...item, detail: v };
                onChange({ ...draft, emotionalStrategies: next });
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChoosingEditor({
  draft,
  onChange,
}: {
  draft: ChoosingCmsContent;
  onChange: (next: ChoosingCmsContent) => void;
}) {
  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Top page label (above title)" value={draft.kicker} onChange={(v) => onChange({ ...draft, kicker: v })} />
        <Field label="Page title" value={draft.title} onChange={(v) => onChange({ ...draft, title: v })} rich />
      </div>
      <Field label="Subtitle" value={draft.subtitle} onChange={(v) => onChange({ ...draft, subtitle: v })} multiline rows={2} />
      <MediaField
        label="Page top image or video (optional)"
        value={draft.heroMedia}
        onChange={(v) => onChange({ ...draft, heroMedia: v })}
      />

      <div className="border-t border-[#E4ECE8] pt-6">
        <StringListEditor
          label="First-visit consultation questions"
          items={draft.consultationQuestions}
          onChange={(next) => onChange({ ...draft, consultationQuestions: next })}
          addLabel="Add question"
        />
      </div>

      <div className="border-t border-[#E4ECE8] pt-6">
        <StringListEditor
          label="Red flags list"
          items={draft.redFlags}
          onChange={(next) => onChange({ ...draft, redFlags: next })}
          addLabel="Add red flag"
        />
      </div>

      <div className="border-t border-[#E4ECE8] pt-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">
            Centre checklist items ({draft.checklist.length})
          </h3>
          <div className="flex items-center gap-2">
            <SectionSaveButton label="Save checklist" />
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...draft,
                  checklist: [
                    ...draft.checklist,
                    {
                      id: `c${Date.now()}`,
                      category: 'Registration & Doctors',
                      text: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6E2] bg-[#F4F8F6] px-2.5 py-1 text-[12px] font-semibold text-[#0B4639] hover:bg-[#E7F0EC]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add item</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
          {draft.checklist.map((item, idx) => (
            <div key={item.id} className="flex flex-col sm:flex-row gap-2 items-start rounded-xl border border-[#E4ECE8] bg-[#F8FBFA] p-3">
              <select
                value={item.category}
                aria-label={`Category for checklist item ${idx + 1}`}
                onChange={(e) => {
                  const next = [...draft.checklist];
                  next[idx] = {
                    ...item,
                    category: e.target.value as typeof item.category,
                  };
                  onChange({ ...draft, checklist: next });
                }}
                className="rounded-lg border border-[#DCE6E2] bg-white px-2.5 py-2 text-[12px] font-medium text-[#122621] shrink-0"
              >
                <option value="Registration & Doctors">Registration &amp; Doctors</option>
                <option value="Embryology Lab">Embryology Lab</option>
                <option value="Male-First Approach">Male-First Approach</option>
                <option value="Pricing & Ethics">Pricing &amp; Ethics</option>
                <option value="Consent & Support">Consent &amp; Support</option>
              </select>
              <input
                type="text"
                value={item.text}
                onChange={(e) => {
                  const next = [...draft.checklist];
                  next[idx] = { ...item, text: e.target.value };
                  onChange({ ...draft, checklist: next });
                }}
                className={inputCls}
              />
              <button
                type="button"
                aria-label={`Remove checklist item ${idx + 1}`}
                onClick={() =>
                  onChange({
                    ...draft,
                    checklist: draft.checklist.filter((_, i) => i !== idx),
                  })
                }
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE6E2] text-[#7D4B3B] hover:bg-[#FFF0EC]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CostsEditor({
  draft,
  onChange,
}: {
  draft: CostsCmsContent;
  onChange: (next: CostsCmsContent) => void;
}) {
  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Top page label (above title)" value={draft.kicker} onChange={(v) => onChange({ ...draft, kicker: v })} />
        <Field label="Page title" value={draft.title} onChange={(v) => onChange({ ...draft, title: v })} rich />
      </div>
      <Field label="Subtitle" value={draft.subtitle} onChange={(v) => onChange({ ...draft, subtitle: v })} multiline rows={2} />
      <div className="rounded-xl border border-[#EED592] bg-[#FFFDF2] p-4 space-y-3">
        <Field label="Disclaimer title" value={draft.disclaimerTitle} onChange={(v) => onChange({ ...draft, disclaimerTitle: v })} />
        <Field label="Disclaimer body" value={draft.disclaimerBody} onChange={(v) => onChange({ ...draft, disclaimerBody: v })} multiline rows={2} />
      </div>
      <MediaField
        label="Page top image or video (optional)"
        value={draft.heroMedia}
        onChange={(v) => onChange({ ...draft, heroMedia: v })}
      />

      <div className="border-t border-[#E4ECE8] pt-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">Bangalore ₹ cost table</h3>
          <div className="flex items-center gap-2">
            <SectionSaveButton label="Save cost table" />
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...draft,
                  costTable: [
                    ...draft.costTable,
                    { stage: 'Diagnosis', item: '', range: '₹', notes: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6E2] bg-[#F4F8F6] px-2.5 py-1 text-[12px] font-semibold text-[#0B4639] hover:bg-[#E7F0EC]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add row</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {draft.costTable.map((row, idx) => (
            <div key={idx} className="rounded-xl border border-[#E4ECE8] bg-[#F8FBFA] p-4 space-y-2.5">
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={row.stage}
                  aria-label={`Stage for cost row ${idx + 1}`}
                  onChange={(e) => {
                    const next = [...draft.costTable];
                    next[idx] = { ...row, stage: e.target.value as typeof row.stage };
                    onChange({ ...draft, costTable: next });
                  }}
                  className={inputCls}
                >
                  <option value="Diagnosis">Diagnosis</option>
                  <option value="Pre-IVF">Pre-IVF</option>
                  <option value="IVF Cycle">IVF Cycle</option>
                  <option value="Lab & Storage">Lab &amp; Storage</option>
                </select>
                <input
                  type="text"
                  placeholder="Service / test name"
                  value={row.item}
                  onChange={(e) => {
                    const next = [...draft.costTable];
                    next[idx] = { ...row, item: e.target.value };
                    onChange({ ...draft, costTable: next });
                  }}
                  className={inputCls}
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="₹500 – ₹1,500"
                    value={row.range}
                    onChange={(e) => {
                      const next = [...draft.costTable];
                      next[idx] = { ...row, range: e.target.value };
                      onChange({ ...draft, costTable: next });
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    aria-label={`Remove cost row ${idx + 1}`}
                    onClick={() =>
                      onChange({
                        ...draft,
                        costTable: draft.costTable.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE6E2] text-[#7D4B3B] hover:bg-[#FFF0EC]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <input
                type="text"
                placeholder="Notes"
                value={row.notes}
                onChange={(e) => {
                  const next = [...draft.costTable];
                  next[idx] = { ...row, notes: e.target.value };
                  onChange({ ...draft, costTable: next });
                }}
                className={inputCls}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AssistantEditor({
  draft,
  onChange,
}: {
  draft: AssistantCmsContent;
  onChange: (next: AssistantCmsContent) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Top page label (above title)" value={draft.kicker} onChange={(v) => onChange({ ...draft, kicker: v })} />
        <Field label="Page title" value={draft.title} onChange={(v) => onChange({ ...draft, title: v })} rich />
      </div>
      <Field label="Subtitle" value={draft.subtitle} onChange={(v) => onChange({ ...draft, subtitle: v })} multiline rows={2} />
      <div className="rounded-xl border border-[#EED592] bg-[#FFFDF2] p-4 space-y-3">
        <Field label="Safety banner title" value={draft.disclaimerTitle} onChange={(v) => onChange({ ...draft, disclaimerTitle: v })} />
        <Field label="Safety banner body" value={draft.disclaimerBody} onChange={(v) => onChange({ ...draft, disclaimerBody: v })} multiline rows={2} />
      </div>
      <StringListEditor
        label="Suggested starter questions"
        items={draft.starterPrompts}
        onChange={(next) => onChange({ ...draft, starterPrompts: next })}
        addLabel="Add starter question"
      />
      <Field label="Privacy footnote" value={draft.privacyNote} onChange={(v) => onChange({ ...draft, privacyNote: v })} />
      <MediaField
        label="Page top image or video (optional)"
        value={draft.heroMedia}
        onChange={(v) => onChange({ ...draft, heroMedia: v })}
      />
      <div className="flex justify-end pt-2">
        <SectionSaveButton label="Save assistant copy" />
      </div>
    </div>
  );
}

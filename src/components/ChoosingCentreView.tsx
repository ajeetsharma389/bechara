import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { CLINIC_CHECKLIST_CATEGORIES } from '../data/choosingCentreData';
import { PageRoute } from '../types';
import {
  ChecklistFilter,
  computeProgress,
  filterChecklistItems,
} from '../utils/checklistHelpers';
import { DisclaimerBanner } from './DisclaimerBanner';
import { MediaEmbed } from './MediaEmbed';
import { RichText } from './RichText';

interface ChoosingCentreViewProps {
  onNavigate: (route: PageRoute) => void;
}

const CHECKLIST_KEY = 'mif_clinic_checklist_32_v1';
const NOTES_KEY = 'mif_clinic_compare_notes_v1';

interface CompareNotes {
  clinicAName: string;
  clinicBName: string;
  clinicANotes: string;
  clinicBNotes: string;
}

export function ChoosingCentreView({ onNavigate }: ChoosingCentreViewProps) {
  const { content } = useSiteContent();
  const c = content.choosing;
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [compareNotes, setCompareNotes] = useState<CompareNotes>(() => {
    try {
      const raw = window.localStorage.getItem(NOTES_KEY);
      return raw
        ? JSON.parse(raw)
        : { clinicAName: '', clinicBName: '', clinicANotes: '', clinicBNotes: '' };
    } catch {
      return { clinicAName: '', clinicBName: '', clinicANotes: '', clinicBNotes: '' };
    }
  });

  const [statusFilter, setStatusFilter] = useState<ChecklistFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [copiedQuestions, setCopiedQuestions] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_KEY, JSON.stringify(compareNotes));
    } catch {
      // Ignore storage quota errors
    }
  }, [compareNotes]);

  const totalChecked = c.checklist.filter((item) => checkedIds[item.id]).length;
  const progress = computeProgress(c.checklist.length, totalChecked);
  const visibleItems = filterChecklistItems(
    c.checklist,
    checkedIds,
    statusFilter,
    categoryFilter
  );

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyQuestions = async () => {
    const text = c.consultationQuestions.map((q, idx) => `${idx + 1}. ${q}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuestions(true);
      window.setTimeout(() => setCopiedQuestions(false), 2500);
    } catch {
      setCopiedQuestions(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1220px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-16">
      <header className="space-y-6">
        <div className="max-w-3xl">
          <p className="font-mono text-[13px] font-medium text-[#0D7A67]">
            {c.kicker}
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.2rem,4.2vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#122621]">
            <RichText text={c.title} />
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#435A53]">
            <RichText text={c.subtitle} />
          </p>
        </div>
        <DisclaimerBanner />
        <MediaEmbed media={c.heroMedia} />
      </header>

      {/* ART Act 2021 Basics */}
      <section className="space-y-7">
        <div className="max-w-2xl">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            ART Act 2021 basics you should know
          </h2>
          <p className="mt-2.5 text-[15px] text-[#435A53]">
            India’s regulatory framework gives patients concrete rights before paying or signing consent forms.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {c.artActBasics.map((item) => (
            <article key={item.title} className="rounded-2xl border border-[#DCE6E2] bg-white p-6">
              <ShieldCheck className="h-5 w-5 text-[#0D7A67]" strokeWidth={1.8} />
              <h3 className="mt-4 font-serif text-[18px] font-bold text-[#122621]">{item.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#435A53]"><RichText text={item.detail} /></p>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive 32-point checklist */}
      <section className="space-y-6" aria-labelledby="checklist-heading">
        <div className="rounded-2xl border border-[#DCE6E2] bg-white overflow-hidden">
          <div className="border-b border-[#DCE6E2] bg-[#F2F7F5] px-6 py-6 sm:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 id="checklist-heading" className="font-serif text-[clamp(1.55rem,2.8vw,2.1rem)] font-bold text-[#122621]">
                  The 32-point checklist
                </h2>
                <p className="mt-1.5 text-[14px] text-[#435A53]">
                  Tick off items as you verify them during consultations. Progress saves automatically in this browser.
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span
                  data-testid="checklist-progress-count"
                  className="font-mono text-[14px] font-semibold text-[#0B4639] tabular-nums"
                >
                  {progress.checked} / {c.checklist.length} completed ({progress.percent}%)
                </span>
                {progress.checked > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedIds({})}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#516861] hover:text-[#122621]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 h-2 w-full rounded-full bg-[#D7E4DF] overflow-hidden">
              <div
                className="h-full bg-[#0B4639] transition-all duration-200"
                style={{ width: `${progress.percent}%` }}
              />
            </div>

            {/* Filter controls */}
            <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {CLINIC_CHECKLIST_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-lg px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                      categoryFilter === cat
                        ? 'bg-[#0B4639] text-white'
                        : 'bg-white text-[#2F4640] border border-[#DCE6E2] hover:bg-[#EAF2EF]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1 rounded-lg bg-[#E4ECE9] p-1 self-start">
                {([
                  { id: 'all', label: 'All' },
                  { id: 'remaining', label: 'Remaining' },
                  { id: 'checked', label: 'Checked' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                      statusFilter === opt.id
                        ? 'bg-white text-[#122621] shadow-xs'
                        : 'text-[#435A53] hover:text-[#122621]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#E7EFEA]">
            {visibleItems.length === 0 ? (
              <div className="px-6 py-12 text-center text-[15px] text-[#516861]">
                No items match this filter yet.
              </div>
            ) : (
              visibleItems.map((item) => {
                const isChecked = Boolean(checkedIds[item.id]);
                return (
                  <div key={item.id} className="px-6 py-4 sm:px-8 hover:bg-[#F9FCFB] transition-colors">
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-pressed={isChecked}
                      className="flex w-full items-start gap-3.5 text-left"
                    >
                      {isChecked ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7A67]" />
                      ) : (
                        <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#A5BDB4]" />
                      )}
                      <div className="flex-1">
                        <p
                          className={`text-[15px] leading-snug ${
                            isChecked ? 'line-through text-[#6A827A]' : 'text-[#122621]'
                          }`}
                        >
                          <RichText text={item.text} />
                        </p>
                        <p className="mt-1 text-[12px] text-[#607870]">{item.category}</p>
                      </div>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Consultation questions + Red flags */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE6E2] bg-white p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-[22px] font-bold text-[#122621]">
              Questions to ask at your first visit
            </h2>
            <button
              type="button"
              onClick={handleCopyQuestions}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E2] bg-[#F6F9F8] px-3.5 py-1.5 text-[13px] font-medium text-[#122621] hover:bg-[#EAF2EF] transition-colors whitespace-nowrap"
            >
              {copiedQuestions ? <Check className="h-3.5 w-3.5 text-[#0D7A67]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedQuestions ? 'Copied' : 'Copy list'}</span>
            </button>
          </div>
          <ol className="space-y-3 list-decimal list-inside text-[15px] leading-relaxed text-[#2F4640]">
            {c.consultationQuestions.map((q) => (
              <li key={q}><RichText text={q} /></li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#EED592] bg-[#FFF7DC] p-7 space-y-5">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-[#965B00]" />
            <h2 className="font-serif text-[22px] font-bold text-[#6E4000]">
              Red flags to watch out for
            </h2>
          </div>
          <ul className="space-y-3">
            {c.redFlags.map((flag) => (
              <li key={flag} className="text-[14px] leading-relaxed text-[#7C4A00] flex items-start gap-2.5">
                <span aria-hidden="true" className="font-bold text-[#965B00]">•</span>
                <span><RichText text={flag} /></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Personal private 2-clinic notes scratchpad */}
      <section className="rounded-2xl border border-[#DCE6E2] bg-white p-7 space-y-5">
        <div>
          <h2 className="font-serif text-[22px] font-bold text-[#122621]">
            Private comparison notes
          </h2>
          <p className="mt-1 text-[14px] text-[#435A53]">
            Jot down facts you heard from two centres side by side. Saved only in your browser — never sent anywhere.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <label htmlFor="clinic-a-name" className="block text-[13px] font-semibold text-[#122621]">
              Centre A
            </label>
            <input
              id="clinic-a-name"
              type="text"
              placeholder="Name or area (e.g. Indiranagar visit)"
              value={compareNotes.clinicAName}
              onChange={(e) => setCompareNotes((p) => ({ ...p, clinicAName: e.target.value }))}
              className="w-full rounded-xl border border-[#DCE6E2] bg-[#F8FBFA] px-4 py-2.5 text-[14px] text-[#122621] placeholder:text-[#789188] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20"
            />
            <textarea
              rows={4}
              aria-label="Notes for Centre A"
              placeholder="ART registry #, full-time embryologist, quote given, how heard you felt…"
              value={compareNotes.clinicANotes}
              onChange={(e) => setCompareNotes((p) => ({ ...p, clinicANotes: e.target.value }))}
              className="w-full rounded-xl border border-[#DCE6E2] bg-[#F8FBFA] px-4 py-2.5 text-[14px] text-[#122621] placeholder:text-[#789188] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20"
            />
          </div>

          <div className="space-y-3">
            <label htmlFor="clinic-b-name" className="block text-[13px] font-semibold text-[#122621]">
              Centre B
            </label>
            <input
              id="clinic-b-name"
              type="text"
              placeholder="Name or area (e.g. Jayanagar visit)"
              value={compareNotes.clinicBName}
              onChange={(e) => setCompareNotes((p) => ({ ...p, clinicBName: e.target.value }))}
              className="w-full rounded-xl border border-[#DCE6E2] bg-[#F8FBFA] px-4 py-2.5 text-[14px] text-[#122621] placeholder:text-[#789188] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20"
            />
            <textarea
              rows={4}
              aria-label="Notes for Centre B"
              placeholder="ART registry #, full-time embryologist, quote given, how heard you felt…"
              value={compareNotes.clinicBNotes}
              onChange={(e) => setCompareNotes((p) => ({ ...p, clinicBNotes: e.target.value }))}
              className="w-full rounded-xl border border-[#DCE6E2] bg-[#F8FBFA] px-4 py-2.5 text-[14px] text-[#122621] placeholder:text-[#789188] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20"
            />
          </div>
        </div>
      </section>

      {/* Next step bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE6E2] bg-[#EAF2EF] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[12px] font-semibold text-[#0D7A67]">Next in guide</p>
          <p className="font-serif text-[20px] font-bold text-[#122621]">
            04 · Typical Bangalore Costs in ₹ &amp; Estimator
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('costs')}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#0B4639] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0D5B4B] transition-colors whitespace-nowrap"
        >
          <span>Continue to Guide 04</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

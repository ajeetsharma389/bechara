import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  HeartHandshake,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { PageRoute } from '../types';
import { assessIvfReadiness, computeProgress, ReadinessInput } from '../utils/checklistHelpers';
import { DisclaimerBanner } from './DisclaimerBanner';
import { MediaEmbed } from './MediaEmbed';
import { RichText } from './RichText';

interface IvfJourneyViewProps {
  onNavigate: (route: PageRoute) => void;
}

const PREP_STORAGE_KEY = 'mif_prep_checklist_v1';

export function IvfJourneyView({ onNavigate }: IvfJourneyViewProps) {
  const { content } = useSiteContent();
  const ivf = content.ivf;
  const [selectedPhaseIndex, setSelectedPhaseIndex] = useState(0);
  const [prepChecked, setPrepChecked] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(PREP_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [readiness, setReadiness] = useState<ReadinessInput>({
    twoSemenAnalysesDone: false,
    sawAndrologist: false,
    femaleAgeOver35: false,
    tryingMonths: 12,
    treatableCausesChecked: false,
    severeFactorOrTubal: false,
  });

  // Calm breathing timer (4s inhale · 4s hold · 6s exhale)
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathTick, setBreathTick] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(prepChecked));
    } catch {
      // Ignore storage failures
    }
  }, [prepChecked]);

  useEffect(() => {
    if (!breathingActive) return;
    const id = window.setInterval(() => {
      setBreathTick((t) => (t + 1) % 14);
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathingActive]);

  const safePhaseIdx = Math.min(selectedPhaseIndex, Math.max(0, ivf.roadmapPhases.length - 1));
  const activePhase = ivf.roadmapPhases[safePhaseIdx];
  const readinessResult = assessIvfReadiness(readiness);
  const prepCount = ivf.prepItems.filter((item) => prepChecked[item.id]).length;
  const prepProgress = computeProgress(ivf.prepItems.length, prepCount);

  const togglePrep = (id: string) => {
    setPrepChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const breathPhaseLabel = !breathingActive
    ? 'Ready when you are'
    : breathTick < 4
    ? `Breathe in gently · ${4 - breathTick}s`
    : breathTick < 8
    ? `Hold softly · ${8 - breathTick}s`
    : `Exhale slowly · ${14 - breathTick}s`;

  const prepGroups = ['Lifestyle (90 days)', 'Documents', 'Cycle Logistics'] as const;

  return (
    <div className="mx-auto max-w-[1220px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-16">
      {/* Header */}
      <header className="space-y-6">
        <div className="max-w-3xl">
          <p className="font-mono text-[13px] font-medium text-[#0D7A67]">
            {ivf.kicker}
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.2rem,4.2vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#122621]">
            <RichText text={ivf.title} />
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#435A53]">
            <RichText text={ivf.subtitle} />
          </p>
        </div>

        <DisclaimerBanner />
        <MediaEmbed media={ivf.heroMedia} />
      </header>

      {/* When to approach an IVF centre + Interactive readiness checker */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            When to approach an IVF centre
          </h2>
          <p className="text-[15px] leading-relaxed text-[#435A53]">
            An IVF centre is not the first stop for every couple struggling to conceive — it is most helpful when clear diagnostic reasons or time thresholds point there.
          </p>
          <div className="space-y-3.5">
            {ivf.whenToApproach.map((row) => (
              <div key={row.condition} className="rounded-2xl border border-[#DCE6E2] bg-white p-5">
                <h3 className="font-serif text-[17px] font-bold text-[#122621]">{row.condition}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#435A53]"><RichText text={row.detail} /></p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#DCE6E2] bg-white p-6 sm:p-7 space-y-5">
            <div>
              <p className="font-mono text-[12px] font-semibold text-[#0D7A67]">Self-check tool</p>
              <h3 className="mt-1 font-serif text-[21px] font-bold text-[#122621]">
                Where are you in your decision?
              </h3>
              <p className="mt-1 text-[13px] text-[#516861]">
                Toggle what applies to your situation for educational guidance — not medical advice.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { key: 'twoSemenAnalysesDone' as const, label: 'Two semen analyses done a few weeks apart' },
                { key: 'sawAndrologist' as const, label: 'Male partner consulted an andrologist or urologist' },
                { key: 'treatableCausesChecked' as const, label: 'Reversible causes (varicocele, hormones, meds) reviewed' },
                { key: 'femaleAgeOver35' as const, label: 'Female partner is 35 or older' },
                { key: 'severeFactorOrTubal' as const, label: 'Confirmed severe factor, azoospermia, or blocked tubes' },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E1EAE6] bg-[#F8FBFA] px-4 py-3 text-[14px] text-[#122621] hover:bg-[#EFF5F2] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={readiness[opt.key]}
                    onChange={(e) =>
                      setReadiness((prev) => ({ ...prev, [opt.key]: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#0B4639] rounded"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}

              <div className="rounded-xl border border-[#E1EAE6] bg-[#F8FBFA] px-4 py-3">
                <div className="flex items-center justify-between text-[14px]">
                  <label htmlFor="trying-months" className="font-medium text-[#122621]">
                    Months trying to conceive
                  </label>
                  <span className="font-mono font-semibold text-[#0B4639] tabular-nums">
                    {readiness.tryingMonths} months
                  </span>
                </div>
                <input
                  id="trying-months"
                  type="range"
                  min={1}
                  max={48}
                  value={readiness.tryingMonths}
                  onChange={(e) =>
                    setReadiness((prev) => ({ ...prev, tryingMonths: Number(e.target.value) }))
                  }
                  className="mt-2.5 w-full accent-[#0B4639]"
                />
              </div>
            </div>

            <div
              className={`rounded-2xl border p-5 ${
                readinessResult.stage === 'ready-for-specialist'
                  ? 'border-[#B9DCD0] bg-[#EAF4F0] text-[#0B4639]'
                  : readinessResult.stage === 'discuss-options'
                  ? 'border-[#EED592] bg-[#FFF7DC] text-[#6E4000]'
                  : 'border-[#DCE6E2] bg-[#F4F8F6] text-[#122621]'
              }`}
            >
              <p className="font-serif text-[18px] font-bold">{readinessResult.headline}</p>
              <p className="mt-2 text-[14px] leading-relaxed opacity-90">{readinessResult.summary}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Step-by-step IVF roadmap */}
      <section className="space-y-7">
        <div className="max-w-2xl">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            How to proceed for IVF — step by step
          </h2>
          <p className="mt-2.5 text-[15px] text-[#435A53]">
            Select any stage below to see typical duration, what happens, and the man’s active role.
          </p>
        </div>

        <MediaEmbed media={ivf.roadmapMedia} />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {ivf.roadmapPhases.map((phase, idx) => {
            const active = idx === selectedPhaseIndex;
            return (
              <button
                key={phase.number}
                type="button"
                onClick={() => setSelectedPhaseIndex(idx)}
                className={`rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5B4B] ${
                  active
                    ? 'border-[#0B4639] bg-[#0B4639] text-white'
                    : 'border-[#DCE6E2] bg-white text-[#122621] hover:border-[#A9C7BC]'
                }`}
              >
                <span
                  className={`font-mono text-[12px] font-semibold tabular-nums ${
                    active ? 'text-[#9ED8C6]' : 'text-[#0D7A67]'
                  }`}
                >
                  Phase {phase.number}
                </span>
                <p className="mt-1.5 text-[14px] font-semibold leading-snug">{phase.title}</p>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[#DCE6E2] bg-white p-7 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6EEEB] pb-5">
            <div>
              <p className="font-mono text-[12px] font-semibold text-[#0D7A67]">
                Phase {activePhase.number} · Typical duration: {activePhase.duration}
              </p>
              <h3 className="mt-1.5 font-serif text-[26px] font-bold text-[#122621]">
                {activePhase.title}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedPhaseIndex === 0}
                onClick={() => setSelectedPhaseIndex((i) => Math.max(0, i - 1))}
                className="rounded-full border border-[#DCE6E2] px-4 py-1.5 text-[13px] font-medium text-[#122621] hover:bg-[#F2F7F5] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={selectedPhaseIndex === ivf.roadmapPhases.length - 1}
                onClick={() => setSelectedPhaseIndex((i) => Math.min(ivf.roadmapPhases.length - 1, i + 1))}
                className="rounded-full bg-[#0B4639] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#0D5B4B] disabled:opacity-40"
              >
                Next phase
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div>
              <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.06em] text-[#516861]">
                What happens
              </h4>
              <p className="mt-2 text-[15px] leading-relaxed text-[#2F4640]"><RichText text={activePhase.summary} /></p>
            </div>
            <div>
              <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.06em] text-[#0D7A67]">
                The man’s role
              </h4>
              <p className="mt-2 text-[15px] leading-relaxed text-[#2F4640]"><RichText text={activePhase.maleRole} /></p>
            </div>
            <div>
              <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.06em] text-[#C86446]">
                What to expect
              </h4>
              <p className="mt-2 text-[15px] leading-relaxed text-[#2F4640]"><RichText text={activePhase.whatToExpect} /></p>
            </div>
          </div>

          {activePhase.media && (
            <MediaEmbed media={activePhase.media} className="mt-6" />
          )}
        </div>
      </section>

      {/* Preparation checklist (saved locally) */}
      <section className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
              Preparation for IVF
            </h2>
            <p className="mt-2 text-[15px] text-[#435A53]">
              Progress saves automatically in this browser.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[14px] font-semibold text-[#0B4639] tabular-nums">
              {prepProgress.checked} / {ivf.prepItems.length} ready ({prepProgress.percent}%)
            </span>
            {prepProgress.checked > 0 && (
              <button
                type="button"
                onClick={() => setPrepChecked({})}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#516861] hover:text-[#122621]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {prepGroups.map((group) => (
            <div key={group} className="rounded-2xl border border-[#DCE6E2] bg-white p-6 space-y-4">
              <h3 className="font-serif text-[19px] font-bold text-[#122621]">{group}</h3>
              <ul className="space-y-3">
                {ivf.prepItems.filter((i) => i.group === group).map((item) => {
                  const checked = Boolean(prepChecked[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => togglePrep(item.id)}
                        className="flex w-full items-start gap-3 text-left text-[14px] leading-snug text-[#2F4640] hover:text-[#0B4639]"
                        aria-pressed={checked}
                      >
                        {checked ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7A67]" />
                        ) : (
                          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#9FB8AF]" />
                        )}
                        <span className={checked ? 'line-through text-[#6A827A]' : ''}>{item.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Managing pain & emotions */}
      <section className="space-y-8">
        <div className="max-w-2xl">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            Managing pain &amp; emotions
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#435A53]">
            Honest expectations lower fear. Physical pain is usually short and manageable — emotional exhaustion often takes longer and deserves just as much care.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {ivf.painItems.map((card) => (
            <article key={card.id} className="rounded-2xl border border-[#DCE6E2] bg-white p-6 space-y-2.5">
              <h3 className="font-serif text-[19px] font-bold text-[#122621]">{card.procedure}</h3>
              <p className="text-[14px] text-[#334B45]">
                <strong className="font-semibold text-[#122621]">What it feels like:</strong> <RichText text={card.typicalFeel} />
              </p>
              <p className="text-[14px] text-[#334B45]">
                <strong className="font-semibold text-[#0B4639]">How it is managed:</strong> <RichText text={card.howManaged} />
              </p>
              <p className="text-[13px] text-[#516861]"><RichText text={card.recoveryNote} /></p>
            </article>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-2xl border border-[#DCE6E2] bg-white p-7 space-y-5">
            <div className="flex items-center gap-2.5">
              <HeartHandshake className="h-5 w-5 text-[#C86446]" />
              <h3 className="font-serif text-[21px] font-bold text-[#122621]">
                Practical ways to steady your emotions
              </h3>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {ivf.emotionalStrategies.map((s) => (
                <div key={s.title} className="space-y-1.5">
                  <h4 className="text-[15px] font-semibold text-[#122621]">{s.title}</h4>
                  <p className="text-[14px] leading-relaxed text-[#435A53]"><RichText text={s.detail} /></p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-[#0B4639] p-7 text-white flex flex-col justify-between">
            <div>
              <p className="font-mono text-[12px] text-[#9ED8C6]">Two-minute reset</p>
              <h3 className="mt-2 font-serif text-[22px] font-bold text-white">
                4–4–6 Breathing
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#CFE2DB]">
                Useful in waiting rooms, before results calls, or on hard evenings.
              </p>
            </div>

            <div className="my-7 rounded-2xl border border-[#2C6B5C] bg-[#0F3C32] p-5 text-center">
              <p className="font-mono text-[15px] font-semibold text-white tabular-nums">
                {breathPhaseLabel}
              </p>
              <div className="mt-3 h-1.5 w-full rounded-full bg-[#1C5145] overflow-hidden">
                <div
                  className="h-full bg-[#7DD0B8] transition-all duration-700"
                  style={{
                    width: breathingActive ? `${((breathTick + 1) / 14) * 100}%` : '0%',
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setBreathTick(0);
                setBreathingActive((prev) => !prev);
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0B4639] hover:bg-[#EAF2EF] transition-colors"
            >
              {breathingActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{breathingActive ? 'Pause breathing guide' : 'Start breathing guide'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Next step bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE6E2] bg-[#EAF2EF] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[12px] font-semibold text-[#0D7A67]">Next in guide</p>
          <p className="font-serif text-[20px] font-bold text-[#122621]">
            03 · Choosing a Reliable IVF Centre (32-Point Checklist)
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('choosing')}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#0B4639] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0D5B4B] transition-colors whitespace-nowrap"
        >
          <span>Continue to Guide 03</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

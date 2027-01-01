import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Flame,
  FlaskConical,
  Microscope,
  Pill,
  ShieldX,
  Stethoscope,
  Syringe,
  Thermometer,
  Users,
  XCircle,
  Dna,
} from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import type { CauseItem } from '../data/understandingData';
import { PageRoute } from '../types';
import { DisclaimerBanner } from './DisclaimerBanner';
import { MediaEmbed } from './MediaEmbed';
import { RichText } from './RichText';

interface UnderstandingViewProps {
  onNavigate: (route: PageRoute) => void;
}

function renderCauseIcon(key: CauseItem['iconKey']) {
  const cls = 'h-5 w-5 text-[#0D7A67]';
  switch (key) {
    case 'thermometer':
      return <Thermometer className={cls} strokeWidth={1.7} />;
    case 'pill':
      return <Pill className={cls} strokeWidth={1.7} />;
    case 'microscope':
      return <Microscope className={cls} strokeWidth={1.7} />;
    case 'dna':
      return <Dna className={cls} strokeWidth={1.7} />;
    case 'users':
      return <Users className={cls} strokeWidth={1.7} />;
    case 'flask':
      return <FlaskConical className={cls} strokeWidth={1.7} />;
    case 'flame':
      return <Flame className={cls} strokeWidth={1.7} />;
    case 'shield-x':
      return <ShieldX className={cls} strokeWidth={1.7} />;
  }
}

export function UnderstandingView({ onNavigate }: UnderstandingViewProps) {
  const { content } = useSiteContent();
  const u = content.understanding;
  const [openParamId, setOpenParamId] = useState<string | null>('concentration');

  return (
    <div className="mx-auto max-w-[1220px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-16">
      {/* Page Header */}
      <header className="space-y-6">
        <div className="max-w-3xl">
          <p className="font-mono text-[13px] font-medium text-[#0D7A67]">
            {u.kicker}
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.2rem,4.2vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#122621]">
            <RichText text={u.title} />
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#435A53]">
            <RichText text={u.subtitle} />
          </p>
        </div>

        <DisclaimerBanner title={u.disclaimerTitle} body={u.disclaimerBody} />
        <MediaEmbed media={u.heroMedia} />
      </header>

      {/* What it actually means + 3 stats */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            <RichText text={u.introTitle} />
          </h2>
          <p className="text-[16px] leading-relaxed text-[#334B45]">
            <RichText text={u.introParagraph1} />
          </p>
          <p className="text-[16px] leading-relaxed text-[#334B45]">
            <RichText text={u.introParagraph2} />
          </p>
          <MediaEmbed media={u.introMedia} />
        </div>

        <div className="lg:col-span-5 space-y-4">
          {u.stats.map((stat) => (
            <div
              key={stat.value}
              className="rounded-2xl border border-[#DCE6E2] bg-white px-6 py-5"
            >
              <p className="font-serif text-[28px] font-bold text-[#0B4639] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-[14px] text-[#435A53]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Signs worth acting on */}
      <section className="space-y-7">
        <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
          Signs worth acting on
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#DCE6E2] bg-white p-7">
            <h3 className="font-serif text-[20px] font-bold text-[#122621]">
              See a doctor if you notice
            </h3>
            <ul className="mt-5 space-y-3.5">
              {u.routineSigns.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-snug text-[#334B45]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7A67]" strokeWidth={1.8} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#EED592] bg-[#FFF7DC] p-7">
            <h3 className="flex items-center gap-2.5 font-serif text-[20px] font-bold text-[#6E4000]">
              <AlertCircle className="h-5 w-5 text-[#965B00]" strokeWidth={2} />
              <span>Urgent — same-day care</span>
            </h3>
            <ul className="mt-5 space-y-3.5">
              {u.urgentSigns.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-snug text-[#7C4A00]">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#965B00]" strokeWidth={1.8} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* What causes it — 8 card grid */}
      <section className="space-y-7">
        <div className="max-w-2xl">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            What causes it
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#435A53]">
            Causes range from plumbing to hormones to genes to daily habits — and more than one can coexist. Each has its own route to diagnosis and, often, treatment.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {u.causes.map((cause) => (
            <article
              key={cause.id}
              className="rounded-2xl border border-[#DCE6E2] bg-white p-6"
            >
              <div className="mb-4">{renderCauseIcon(cause.iconKey)}</div>
              <h3 className="font-serif text-[18px] font-bold text-[#122621]">
                {cause.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#435A53]">
                <RichText text={cause.description} />
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Diagnosis + Interactive WHO 6th Edition Accordion */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 space-y-5">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            Diagnosis: what testing involves
          </h2>
          <p className="text-[15px] leading-relaxed text-[#435A53]">
            Testing starts with the <strong className="font-semibold text-[#122621]">semen analysis</strong> — two samples, a few weeks apart, because sperm cycles take about three months and counts swing. If results are repeatedly off, the usual next steps are:
          </p>

          <ul className="space-y-3">
            {u.diagnosticSteps.map((step) => (
              <li
                key={step.id}
                className="flex items-start gap-3 rounded-2xl border border-[#DCE6E2] bg-white px-5 py-4"
              >
                <Syringe className="mt-0.5 h-4 w-4 shrink-0 text-[#0D7A67]" strokeWidth={1.8} />
                <p className="text-[14px] leading-relaxed text-[#334B45]">
                  <strong className="font-semibold text-[#122621]">{step.title}</strong>{' '}
                  <RichText text={step.detail} />
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#DCE6E2] bg-white overflow-hidden">
            <div className="bg-[#F0F6F3] px-6 py-5 border-b border-[#DCE6E2]">
              <h3 className="font-serif text-[20px] font-bold text-[#122621]">
                Semen analysis — what the numbers generally mean
              </h3>
              <p className="mt-1 text-[13px] text-[#435A53]">
                WHO 6th edition (2021) reference limits. Tap a row to see its plain-language meaning.
              </p>
            </div>

            <div className="divide-y divide-[#E4ECE8]">
              {u.semenParameters.map((param) => {
                const isOpen = openParamId === param.id;
                return (
                  <div key={param.id}>
                    <button
                      type="button"
                      onClick={() => setOpenParamId(isOpen ? null : param.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#F7FAF8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0D5B4B]"
                    >
                      <span className="text-[15px] font-semibold text-[#122621]">
                        {param.label}
                      </span>
                      <span className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-[13px] font-medium text-[#0D7A67] tabular-nums">
                          {param.limit}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#516861] transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="bg-[#F7FAF8] px-6 pb-5 pt-1 text-[14px] leading-relaxed text-[#334B45] space-y-2 border-t border-[#EBF1EE]">
                        <p><RichText text={param.plainMeaning} /></p>
                        <p className="text-[#435A53]">
                          <strong className="font-semibold text-[#0B4639]">If below limit:</strong>{' '}
                          <RichText text={param.belowLimitNote} />
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#EED592] bg-[#FFF7DC] px-6 py-4">
              <p className="text-[13px] leading-relaxed text-[#7C4A00]">
                Reference limits are the 5th percentile of men whose partners conceived within 12 months — not a pass/fail line. A value below a limit is a signal to investigate, never a diagnosis on its own. Your reports must be read by a qualified clinician together with your history and examination.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Possible treatments before IVF */}
      <section className="space-y-7">
        <div className="max-w-2xl">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            Possible treatments before (or alongside) IVF
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#435A53]">
            Treatment depends on the cause — not every abnormal semen analysis leads straight to IVF.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {u.treatments.map((tx) => (
            <article key={tx.id} className="rounded-2xl border border-[#DCE6E2] bg-white p-6 flex flex-col justify-between">
              <div>
                <p className="font-mono text-[12px] font-medium text-[#0D7A67]">
                  {tx.timeline}
                </p>
                <h3 className="mt-2 font-serif text-[19px] font-bold text-[#122621]">
                  {tx.title}
                </h3>
                <p className="mt-1.5 text-[13px] font-medium text-[#516861]">
                  Often for: {tx.forWhom}
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-[#334B45]">
                  <RichText text={tx.summary} />
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Which doctor to contact */}
      <section className="space-y-7">
        <div className="max-w-2xl">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            Which doctor to contact first
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#435A53]">
            Seeing the right specialist in the right order saves time, unnecessary procedures, and money.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {u.doctors.map((doc) => (
            <article key={doc.id} className="rounded-2xl border border-[#DCE6E2] bg-white p-6">
              <div className="flex items-center gap-2 text-[12px] font-mono font-semibold text-[#C86446]">
                <Stethoscope className="h-4 w-4" strokeWidth={1.8} />
                <span>{doc.step}</span>
              </div>
              <h3 className="mt-2.5 font-serif text-[20px] font-bold text-[#122621]">
                {doc.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#334B45]">
                <strong className="font-semibold text-[#122621]">When to see:</strong> <RichText text={doc.whenToSee} />
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#435A53]">
                <strong className="font-semibold text-[#122621]">What they do:</strong> <RichText text={doc.whatTheyDo} />
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Next step bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE6E2] bg-[#EAF2EF] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[12px] font-semibold text-[#0D7A67]">Next in guide</p>
          <p className="font-serif text-[20px] font-bold text-[#122621]">
            02 · When &amp; How of IVF, Preparation, Pain &amp; Emotions
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('ivf')}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#0B4639] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0D5B4B] transition-colors whitespace-nowrap"
        >
          <span>Continue to Guide 02</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

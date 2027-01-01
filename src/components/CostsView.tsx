import { useMemo, useState } from 'react';
import { ArrowRight, IndianRupee } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { PageRoute } from '../types';
import {
  calculateIVFCostEstimate,
  ClinicTier,
  ESTIMATOR_ADD_ONS,
  formatRangeINR,
  ProcedureType,
} from '../utils/costCalculator';
import { DisclaimerBanner } from './DisclaimerBanner';
import { MediaEmbed } from './MediaEmbed';
import { RichText } from './RichText';

interface CostsViewProps {
  onNavigate: (route: PageRoute) => void;
}

export function CostsView({ onNavigate }: CostsViewProps) {
  const { content } = useSiteContent();
  const cs = content.costs;
  const [clinicTier, setClinicTier] = useState<ClinicTier>('midrange');
  const [procedure, setProcedure] = useState<ProcedureType>('icsi');
  const [cycles, setCycles] = useState<1 | 2 | 3>(1);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>(['male-workup', 'freezing']);
  const [includeContingency, setIncludeContingency] = useState(true);

  const estimate = useMemo(
    () =>
      calculateIVFCostEstimate({
        clinicTier,
        procedure,
        cycles,
        selectedAddOnIds: selectedAddOns,
        includeContingencyBuffer: includeContingency,
      }),
    [clinicTier, procedure, cycles, selectedAddOns, includeContingency]
  );

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="mx-auto max-w-[1220px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-16">
      <header className="space-y-6">
        <div className="max-w-3xl">
          <p className="font-mono text-[13px] font-medium text-[#0D7A67]">
            {cs.kicker}
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.2rem,4.2vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#122621]">
            <RichText text={cs.title} />
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#435A53]">
            <RichText text={cs.subtitle} />
          </p>
        </div>

        <DisclaimerBanner title={cs.disclaimerTitle} body={cs.disclaimerBody} />
        <MediaEmbed media={cs.heroMedia} />
      </header>

      {/* Interactive Bangalore Cost Estimator */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE6E2] bg-white p-6 sm:p-8 space-y-7">
          <div>
            <p className="font-mono text-[12px] font-semibold text-[#0D7A67]">Interactive estimator</p>
            <h2 className="mt-1 font-serif text-[24px] font-bold text-[#122621]">
              Estimate your Bangalore IVF budget
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Procedure selector */}
            <fieldset className="space-y-2.5">
              <legend className="text-[13px] font-semibold text-[#122621]">Procedure type</legend>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'ivf', label: 'Standard IVF' },
                  { id: 'icsi', label: 'ICSI (Male factor)' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setProcedure(opt.id)}
                    aria-pressed={procedure === opt.id}
                    className={`rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                      procedure === opt.id
                        ? 'border-[#0B4639] bg-[#0B4639] text-white'
                        : 'border-[#DCE6E2] bg-[#F8FBFA] text-[#2F4640] hover:bg-[#EAF2EF]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Clinic tier */}
            <fieldset className="space-y-2.5">
              <legend className="text-[13px] font-semibold text-[#122621]">Centre setting</legend>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'midrange', label: 'Mid-range clinic' },
                  { id: 'tertiary', label: 'Tertiary hospital' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setClinicTier(opt.id)}
                    aria-pressed={clinicTier === opt.id}
                    className={`rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                      clinicTier === opt.id
                        ? 'border-[#0B4639] bg-[#0B4639] text-white'
                        : 'border-[#DCE6E2] bg-[#F8FBFA] text-[#2F4640] hover:bg-[#EAF2EF]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          {/* Number of cycles */}
          <fieldset className="space-y-2.5">
            <legend className="text-[13px] font-semibold text-[#122621]">Cycles to budget for</legend>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCycles(num)}
                  aria-pressed={cycles === num}
                  className={`rounded-xl border px-4 py-2.5 text-[14px] font-semibold tabular-nums transition-colors ${
                    cycles === num
                      ? 'border-[#0B4639] bg-[#0B4639] text-white'
                      : 'border-[#DCE6E2] bg-[#F8FBFA] text-[#2F4640] hover:bg-[#EAF2EF]'
                  }`}
                >
                  {num} {num === 1 ? 'cycle' : 'cycles'}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Optional add-ons */}
          <fieldset className="space-y-2.5">
            <legend className="text-[13px] font-semibold text-[#122621]">
              Optional male tests &amp; lab steps
            </legend>
            <div className="space-y-2.5">
              {ESTIMATOR_ADD_ONS.map((addOn) => {
                const selected = selectedAddOns.includes(addOn.id);
                return (
                  <label
                    key={addOn.id}
                    className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border px-4 py-3.5 transition-colors ${
                      selected
                        ? 'border-[#0D7A67] bg-[#F0F7F4]'
                        : 'border-[#E1EAE6] bg-[#F9FCFB] hover:bg-[#F1F7F4]'
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleAddOn(addOn.id)}
                        className="mt-1 h-4 w-4 accent-[#0B4639]"
                      />
                      <span>
                        <span className="block text-[14px] font-semibold text-[#122621]">
                          {addOn.label}
                        </span>
                        <span className="block mt-0.5 text-[12px] text-[#516861]">
                          {addOn.description}
                        </span>
                      </span>
                    </span>
                    <span className="font-mono text-[12px] font-medium text-[#0D7A67] whitespace-nowrap tabular-nums">
                      {formatRangeINR(addOn.low, addOn.high)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Contingency toggle */}
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#EED592] bg-[#FFF7DC] px-4 py-3.5 text-[14px] text-[#6E4000]">
            <input
              type="checkbox"
              checked={includeContingency}
              onChange={(e) => setIncludeContingency(e.target.checked)}
              className="h-4 w-4 accent-[#965B00]"
            />
            <span>
              Include a <strong>15% contingency buffer</strong> for extra scans, blood tests, or dose adjustments
            </span>
          </label>
        </div>

        {/* Sticky Estimate Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl bg-[#0B4639] p-7 text-white space-y-6">
          <div>
            <p className="font-mono text-[12px] text-[#9ED8C6]">Estimated planning total</p>
            <p
              data-testid="estimate-total-range"
              className="mt-2 font-serif text-[clamp(1.45rem,2.3vw,1.95rem)] font-bold leading-snug text-white tabular-nums"
            >
              <span className="whitespace-nowrap">{formatRangeINR(estimate.totalLow, estimate.totalHigh).split(' – ')[0]}</span>
              {estimate.totalLow !== estimate.totalHigh && (
                <>
                  <span className="mx-1.5 text-[#9ED8C6]">–</span>
                  <span className="whitespace-nowrap">{formatRangeINR(estimate.totalLow, estimate.totalHigh).split(' – ')[1]}</span>
                </>
              )}
            </p>
            <p className="mt-2 text-[13px] text-[#C8DDD6]">
              Typical range across {cycles} {cycles === 1 ? 'cycle' : 'cycles'} in Bangalore
            </p>
          </div>

          <div className="border-t border-[#1F6253] pt-5 space-y-3">
            {estimate.lineItems.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 text-[13px]">
                <span className="text-[#D4E6DF]">{item.label}</span>
                <span className="font-mono font-medium text-white whitespace-nowrap tabular-nums">
                  {formatRangeINR(item.low, item.high)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#1F6253] pt-4 text-[12px] leading-relaxed text-[#BBD2CA]">
            Tip: Compare written quotes line-by-line rather than comparing headline package numbers. Stimulation injections and freezing are often left out of teaser ads.
          </div>
        </aside>
      </section>

      {/* Reference Table */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            Typical Bangalore ranges in ₹
          </h2>
          <p className="mt-2 text-[15px] text-[#435A53]">
            Indicative costs across diagnostic, pre-IVF, and laboratory stages.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#DCE6E2] bg-white">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="bg-[#F2F7F5] border-b border-[#DCE6E2] text-[12px] font-semibold uppercase tracking-[0.06em] text-[#516861]">
                <th className="px-6 py-4">Stage</th>
                <th className="px-6 py-4">Service / test</th>
                <th className="px-6 py-4">Typical range</th>
                <th className="px-6 py-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7EFEA] text-[14px]">
              {cs.costTable.map((row) => (
                <tr key={row.item} className="hover:bg-[#F8FBFA]">
                  <td className="px-6 py-4 font-mono text-[12px] text-[#0D7A67] whitespace-nowrap">
                    {row.stage}
                  </td>
                  <td className="px-6 py-4 font-semibold text-[#122621]">{row.item}</td>
                  <td className="px-6 py-4 font-mono font-medium text-[#0B4639] whitespace-nowrap tabular-nums">
                    {row.range}
                  </td>
                  <td className="px-6 py-4 text-[#435A53]"><RichText text={row.notes} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Money pitfalls */}
      <section className="space-y-6">
        <div className="flex items-center gap-2.5">
          <IndianRupee className="h-5 w-5 text-[#C86446]" />
          <h2 className="font-serif text-[clamp(1.65rem,3vw,2.2rem)] font-bold text-[#122621]">
            Money pitfalls to watch for
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cs.moneyPitfalls.map((pitfall) => (
            <article key={pitfall.title} className="rounded-2xl border border-[#DCE6E2] bg-white p-6">
              <h3 className="font-serif text-[18px] font-bold text-[#122621]">{pitfall.title}</h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#435A53]"><RichText text={pitfall.detail} /></p>
            </article>
          ))}
        </div>
      </section>

      {/* Next step bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE6E2] bg-[#EAF2EF] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[12px] font-semibold text-[#0D7A67]">Still have specific questions?</p>
          <p className="font-serif text-[20px] font-bold text-[#122621]">
            05 · Ask the AI Assistant (15 free questions a day)
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('assistant')}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#0B4639] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0D5B4B] transition-colors whitespace-nowrap"
        >
          <span>Open Assistant</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

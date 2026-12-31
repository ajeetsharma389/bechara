import { AlertTriangle } from 'lucide-react';
import { RichText } from './RichText';

interface DisclaimerBannerProps {
  title?: string;
  body?: string;
}

export function DisclaimerBanner({
  title = 'Educational guide — not a substitute for clinical diagnosis.',
  body = 'Everything here is general information for men and couples exploring fertility care. Only a qualified clinician — an andrologist or urologist for male evaluation, a fertility specialist for treatment — can diagnose you, interpret your reports, or advise on treatment. For sudden or severe symptoms, seek urgent care at the nearest hospital.',
}: DisclaimerBannerProps) {
  return (
    <div
      role="note"
      className="rounded-2xl border border-[#EED592] bg-[#FFF7DC] px-5 py-4 sm:px-6 sm:py-5"
    >
      <div className="flex items-start gap-3.5">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#965B00]" strokeWidth={2} />
        <div className="space-y-1">
          <p className="text-[14px] font-semibold text-[#6E4000]">
            <RichText text={title} />
          </p>
          <p className="text-[14px] leading-relaxed text-[#7C4A00]">
            <RichText text={body} />
          </p>
        </div>
      </div>
    </div>
  );
}

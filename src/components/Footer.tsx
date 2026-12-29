import { AlertTriangle, Lock, PhoneCall, Sprout } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

const EXPLORE_LINKS: { id: PageRoute; label: string }[] = [
  { id: 'understanding', label: 'Understanding Male Infertility' },
  { id: 'ivf', label: 'When & How of IVF' },
  { id: 'choosing', label: 'Choosing an IVF Centre' },
  { id: 'costs', label: 'Costs & Planning' },
  { id: 'assistant', label: 'Ask the AI Assistant' },
];

export function Footer({ onNavigate }: FooterProps) {
  const { content } = useSiteContent();
  const home = content.home;

  return (
    <footer className="bg-[#0C221D] text-[#E6F1ED] dot-grid-dark border-t border-[#183C34]">
      <div className="mx-auto max-w-[1220px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Column 1: Brand & neutrality pledge */}
          <div className="lg:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CC4AE] rounded-lg"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1C3E36] border border-[#2C5B50] text-white shrink-0">
                <Sprout className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span>
                <span className="block font-serif text-lg font-bold text-white leading-tight">
                  {home.brandName}
                </span>
                <span className="block text-[13px] text-[#A6C4BA]">
                  {home.brandSubtitle}
                </span>
              </span>
            </button>

            <p className="text-[14px] leading-relaxed text-[#BBD2CA] max-w-xs">
              {home.footerTagline}
            </p>

            <p className="text-[13px] font-semibold text-white max-w-xs leading-relaxed">
              {home.footerNeutralityPledge}
            </p>
          </div>

          {/* Column 2: Explore */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-sans text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9AB8AE]">
              Explore
            </h2>
            <ul className="space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-left text-[15px] text-[#E6F1ED] hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CC4AE] rounded"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Medical Safety */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-sans text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9AB8AE]">
              Medical Safety
            </h2>

            <div className="rounded-2xl border border-[#24473E] bg-[#112B25]/85 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E08A6E]" />
                <p className="text-[14px] leading-relaxed text-[#D0E2DC]">
                  {home.footerSafetyText}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#24473E] bg-[#112B25]/85 p-5">
              <div className="flex items-start gap-3">
                <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-[#48B29A]" />
                <p className="text-[14px] leading-relaxed text-[#D0E2DC]">
                  {home.footerHelplineText}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[#1D3F37] pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[13px] text-[#94B3A8]">
          <span>{home.brandName} · Independent Educational Resource</span>
          <div className="flex flex-wrap items-center gap-5">
            <span>WHO 6th Edition (2021) &amp; India ART Act 2021 aware</span>
            <button
              type="button"
              onClick={() => onNavigate('cms')}
              className="inline-flex items-center gap-1.5 text-[#CFE4DC] hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>CMS Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

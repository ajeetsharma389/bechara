import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  FileText,
  Heart,
  IndianRupee,
  MessageSquare,
  Microscope,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { PageRoute } from '../types';
import { getHomeGridCards, NavIconKey } from '../utils/navigationHelpers';
import { MediaEmbed } from './MediaEmbed';
import { RichText } from './RichText';

interface HomeViewProps {
  onNavigate: (route: PageRoute) => void;
}

const NAV_ICON_MAP: Record<NavIconKey, typeof Microscope> = {
  microscope: Microscope,
  clipboard: ClipboardList,
  shield: ShieldCheck,
  rupee: IndianRupee,
  message: MessageSquare,
  book: BookOpen,
  heart: Heart,
  file: FileText,
};

const WHY_ICONS = [Users, Stethoscope, ShieldCheck];
const WHY_COLORS = ['text-[#C86446]', 'text-[#0D7A67]', 'text-[#0D7A67]'];

export function HomeView({ onNavigate }: HomeViewProps) {
  const { content } = useSiteContent();
  const home = content.home;
  const guideCards = getHomeGridCards(content.navigation.items);

  return (
    <div>
      {/* Hero Banner matching reference screenshot */}
      <section className="relative overflow-hidden bg-[#0D322A] text-white">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#0A2922] via-[#104035] to-[#0B332A]"
          aria-hidden="true"
        />
        <div className="absolute inset-0 dot-grid-hero opacity-85" aria-hidden="true" />
        {/* Calm editorial geometric backdrop silhouette (zero external dependency) */}
        <svg
          className="pointer-events-none absolute right-0 top-0 h-full w-full max-w-[780px] opacity-[0.13]"
          viewBox="0 0 800 600"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="560" cy="290" r="240" stroke="#9ED8C6" strokeWidth="1.2" />
          <circle cx="560" cy="290" r="175" stroke="#9ED8C6" strokeWidth="1" strokeDasharray="6 8" />
          <circle cx="560" cy="290" r="110" stroke="#9ED8C6" strokeWidth="1" />
          <path
            d="M360 520C390 380 480 280 620 220M520 600C540 440 610 340 760 280"
            stroke="#9ED8C6"
            strokeWidth="1.2"
          />
          <path
            d="M520 190V270M480 230H560"
            stroke="#CFECE2"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative mx-auto max-w-[1220px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-[740px]">
            <p className="inline-flex items-center gap-2 text-[13px] font-medium text-[#CFE7DF] mb-6">
              <Stethoscope className="h-4 w-4 text-[#7DD0B8]" strokeWidth={1.8} />
              <span><RichText text={home.heroKicker} /></span>
            </p>

            <h1 className="font-serif text-[clamp(2.25rem,4.4vw,3.55rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-white">
              <RichText text={home.heroHeadline} />
            </h1>

            <p className="mt-6 max-w-xl text-[16px] sm:text-[18px] leading-relaxed text-[#CFE0DA]">
              <RichText text={home.heroSubtitle} />
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('understanding')}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-[#0B4639] hover:bg-[#EAF2EF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D322A]"
              >
                <span>{home.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#5A8E81] bg-[#133D33]/70 px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#1A4D41] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D322A]"
              >
                <MessageSquare className="h-4 w-4" />
                <span>{home.secondaryCtaLabel}</span>
              </button>
            </div>
          </div>

          {home.heroMedia && (
            <div className="mt-10 max-w-3xl">
              <MediaEmbed media={home.heroMedia} className="border-[#2B6254]" />
            </div>
          )}
        </div>
      </section>

      {/* Why Male-First Section */}
      <section className="mx-auto max-w-[1220px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-xl">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-[#0D7A67]">
            <RichText text={home.whyKicker} />
          </p>
          <h2 className="mt-3 font-serif text-[clamp(1.85rem,3.4vw,2.65rem)] font-bold leading-[1.15] text-[#122621]">
            <RichText text={home.whyHeadline} />
          </h2>
        </div>

        <MediaEmbed media={home.whyMedia} className="mt-8" />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {home.whyCards.map((card, idx) => {
            const Icon = WHY_ICONS[idx % WHY_ICONS.length];
            const color = WHY_COLORS[idx % WHY_COLORS.length];
            return (
              <article key={card.title} className="rounded-2xl border border-[#DCE6E2] bg-white p-7">
                <Icon className={`h-6 w-6 ${color}`} strokeWidth={1.7} />
                <h3 className="mt-5 font-serif text-[21px] font-bold text-[#122621]">
                  {card.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#435A53]">
                  <RichText text={card.body} />
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Path Through This Guide — 01 to 05 Grid */}
      <section className="border-t border-[#E3ECE8] bg-[var(--site-band-bg,#F2F7F5)]">
        <div className="mx-auto max-w-[1220px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-xl">
            <h2 className="font-serif text-[clamp(1.85rem,3.4vw,2.65rem)] font-bold leading-[1.15] text-[#122621]">
              <RichText text={home.pathHeadline} />
            </h2>
            <p className="mt-3 text-[15px] text-[#435A53]">
              <RichText text={home.pathSubtitle} />
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guideCards.map((card, idx) => {
              const Icon = NAV_ICON_MAP[card.iconKey ?? 'file'] ?? FileText;
              const num = String(idx + 1).padStart(2, '0');
              const cardTitle = card.cardTitle.trim() || card.label;
              if (card.featured) {
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => onNavigate(card.target)}
                    className="group flex flex-col justify-between rounded-2xl bg-[#0B4639] p-7 text-left text-white transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#0D5243] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5B4B] focus-visible:ring-offset-2"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[13px] font-medium text-[#9DD4C4] tabular-nums">
                          {num}
                        </span>
                        <Icon className="h-5 w-5 text-[#CFE9E0]" strokeWidth={1.7} />
                      </div>
                      <h3 className="mt-5 font-serif text-[22px] font-bold text-white">
                        {cardTitle}
                      </h3>
                      <p className="mt-2.5 text-[15px] leading-relaxed text-[#CFE2DB]">
                        {card.cardDescription}
                      </p>
                    </div>
                    <span className="mt-8 inline-flex items-center gap-2 text-[14px] font-semibold text-white">
                      <span>Open</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onNavigate(card.target)}
                  className="group flex flex-col justify-between rounded-2xl border border-[#DCE6E2] bg-white p-7 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#A9C7BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5B4B] focus-visible:ring-offset-2"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[13px] font-semibold text-[#0D7A67] tabular-nums">
                        {num}
                      </span>
                      <Icon className="h-5 w-5 text-[#C86446]" strokeWidth={1.7} />
                    </div>
                    <h3 className="mt-5 font-serif text-[22px] font-bold text-[#122621]">
                      {cardTitle}
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-[#435A53]">
                      {card.cardDescription}
                    </p>
                  </div>
                  <span className="mt-8 inline-flex items-center gap-2 text-[14px] font-semibold text-[#122621]">
                    <span>Open</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-[1220px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-6 rounded-3xl bg-[#0C2520] px-7 py-10 text-white dot-grid-dark sm:px-12 sm:py-12 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-serif text-[clamp(1.65rem,3vw,2.35rem)] font-bold text-white">
              <RichText text={home.ctaBannerTitle} />
            </h2>
            <p className="mt-2 text-[15px] text-[#BBD2CA]">
              <RichText text={home.ctaBannerSubtitle} />
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-[#0C2520] hover:bg-[#EAF2EF] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C2520]"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Ask the Assistant</span>
          </button>
        </div>
      </section>
    </div>
  );
}

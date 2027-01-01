import { ArrowLeft, ArrowRight, MessageSquare } from 'lucide-react';
import { CustomPageItem } from '../utils/navigationHelpers';
import { PageRoute } from '../types';
import { DisclaimerBanner } from './DisclaimerBanner';
import { MediaEmbed } from './MediaEmbed';
import { RichText } from './RichText';

interface CustomPageViewProps {
  page: CustomPageItem;
  onNavigate: (route: PageRoute) => void;
}

export function CustomPageView({ page, onNavigate }: CustomPageViewProps) {
  return (
    <div>
      {/* Editorial Header Band */}
      <section className="relative overflow-hidden bg-[#0D322A] text-white">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#0A2922] via-[#104035] to-[#0B332A]"
          aria-hidden="true"
        />
        <div className="absolute inset-0 dot-grid-hero opacity-75" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1000px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#B7DDD0] hover:text-white mb-5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to home</span>
          </button>
          {page.kicker && (
            <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-[#8CD5C0]">
              {page.kicker}
            </p>
          )}
          <h1 className="mt-2 font-serif text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-white">
            <RichText text={page.title} />
          </h1>
          {page.subtitle && (
            <p className="mt-4 max-w-2xl text-[16px] sm:text-[17px] leading-relaxed text-[#CFE0DA]">
              <RichText text={page.subtitle} />
            </p>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        {page.showDisclaimer && (page.disclaimerTitle || page.disclaimerBody) && (
          <DisclaimerBanner
            title={page.disclaimerTitle || 'Educational information only.'}
            body={
              page.disclaimerBody ||
              'Always consult a qualified andrologist, urologist, or fertility specialist for personal medical advice.'
            }
          />
        )}

        <MediaEmbed media={page.media} />

        {page.sections.length === 0 ? (
          <div className="rounded-2xl border border-[#DCE6E2] bg-white p-8 text-center text-[15px] text-[#516861]">
            No sections have been added to this page yet. Open the CMS Portal to add headings, paragraphs, and bullet points.
          </div>
        ) : (
          <div className="space-y-6">
            {page.sections.map((section) => (
              <article
                key={section.id}
                className="rounded-2xl border border-[#DCE6E2] bg-white p-7 sm:p-8 space-y-4"
              >
                {section.heading && (
                  <h2 className="font-serif text-[23px] font-bold text-[#122621] leading-snug">
                    <RichText text={section.heading} />
                  </h2>
                )}
                {section.body &&
                  section.body
                    .split(/\n{2,}/)
                    .map((para) => para.trim())
                    .filter(Boolean)
                    .map((para, idx) => (
                      <p
                        key={idx}
                        className="text-[15.5px] leading-relaxed text-[#354C45]"
                      >
                        <RichText text={para} />
                      </p>
                    ))}
                {section.bullets.filter((b) => b.trim()).length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {section.bullets
                      .map((b) => b.trim())
                      .filter(Boolean)
                      .map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-[15px] leading-relaxed text-[#2F4640]"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D7A67]"
                            aria-hidden="true"
                          />
                          <span>
                            <RichText text={bullet} />
                          </span>
                        </li>
                      ))}
                  </ul>
                )}
                {section.media && (
                  <MediaEmbed media={section.media} className="pt-1" />
                )}
              </article>
            ))}
          </div>
        )}

        {/* Calm Bottom Callout */}
        <div className="rounded-2xl border border-[#DCE6E2] bg-[#F2F7F5] p-6 sm:p-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif text-[19px] font-bold text-[#122621]">
              Have a question about this topic?
            </h3>
            <p className="mt-1 text-[14px] text-[#435A53]">
              Explore the rest of the guide or ask our assistant calmly in your own words.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0B4639] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#0D5B4B]"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Ask the Assistant</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#DCE6E2] bg-white px-4 py-2 text-[14px] font-medium text-[#122621] hover:bg-[#EAF2EF]"
            >
              <span>All guides</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

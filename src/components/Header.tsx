import { useState } from 'react';
import { Menu, MessageSquare, Sprout, X } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { PageRoute } from '../types';
import { getHeaderNavLinks } from '../utils/navigationHelpers';

interface HeaderProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export function Header({ activeRoute, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { content } = useSiteContent();
  const navLinks = getHeaderNavLinks(content.navigation.items);
  const ctaLabel = content.navigation.ctaLabel || 'Ask the Assistant';
  const showCtaButton = content.navigation.showCtaButton !== false;

  const handleSelect = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE6E2] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:gap-4 xl:gap-8 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5B4B] focus-visible:ring-offset-2 rounded-lg"
          aria-label={`${content.home.brandName} — Go to homepage`}
        >
          <span className="flex h-9 w-9 xl:h-10 xl:w-10 items-center justify-center rounded-full bg-[#0B4639] text-white shrink-0">
            <Sprout className="h-4.5 w-4.5 xl:h-5 xl:w-5" strokeWidth={1.8} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-[15px] xl:text-[17px] font-bold tracking-tight text-[#122621]">
              {content.home.brandName}
            </span>
            <span className="hidden xl:block text-[11.5px] font-medium text-[#526B64]">
              {content.home.brandSubtitle}
            </span>
          </span>
        </button>

        {/* Zone 2: Primary navigation links (single-row inline from 860px upward) */}
        <nav
          className="hidden min-[860px]:flex items-center gap-0.5 lg:gap-1 xl:gap-2 overflow-x-auto"
          aria-label="Primary sections"
        >
          {navLinks.map((item) => {
            const isActive = activeRoute === item.target;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.target)}
                className={`rounded-full px-2.5 py-1.5 lg:px-3 xl:px-4 xl:py-2 text-[12.5px] lg:text-[13.5px] xl:text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5B4B] ${
                  isActive
                    ? 'bg-[#EAF2EF] text-[#0B4639] font-semibold'
                    : 'text-[#2F4640] hover:bg-[#F1F6F4] hover:text-[#0B4639]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action + Mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {showCtaButton && (
            <button
              type="button"
              onClick={() => handleSelect('assistant')}
              className={`hidden sm:inline-flex items-center gap-1.5 xl:gap-2 rounded-full px-3.5 py-1.5 lg:px-4 lg:py-2 xl:px-5 xl:py-2.5 text-[12.5px] lg:text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5B4B] focus-visible:ring-offset-2 ${
                activeRoute === 'assistant'
                  ? 'bg-[#09362C] text-white'
                  : 'bg-[#0B4639] text-white hover:bg-[#0D5B4B]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 xl:h-4 xl:w-4" strokeWidth={2} />
              <span>{ctaLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-[860px]:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#DCE6E2] text-[#122621] hover:bg-[#F1F6F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5B4B]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact visible section bar on narrow viewports (< 860px) so all links stay visible without scrolling */}
      {navLinks.length > 0 && (
        <nav
          className="flex min-[860px]:hidden flex-wrap items-center justify-center gap-1 border-t border-[#EDF2F0] bg-white/95 px-3 py-1.5"
          aria-label="Primary sections compact"
        >
          {navLinks.map((item) => {
            const isActive = activeRoute === item.target;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.target)}
                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#EAF2EF] text-[#0B4639] font-semibold'
                    : 'text-[#2F4640] hover:bg-[#F1F6F4]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-[#DCE6E2] bg-white px-4 pb-5 pt-3 min-[860px]:hidden"
          aria-label="Mobile sections"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const isActive = activeRoute === item.target;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.target)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EAF2EF] text-[#0B4639] font-semibold'
                      : 'text-[#2F4640] hover:bg-[#F6F9F8]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            {showCtaButton && (
              <button
                type="button"
                onClick={() => handleSelect('assistant')}
                className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0B4639] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#0D5B4B]"
              >
                <MessageSquare className="h-4 w-4" />
                <span>{ctaLabel}</span>
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

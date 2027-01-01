/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, ErrorInfo, ReactNode, useEffect, useState } from 'react';
import { AssistantView } from './components/AssistantView';
import { ChoosingCentreView } from './components/ChoosingCentreView';
import { CmsPortal } from './components/cms/CmsPortal';
import { CostsView } from './components/CostsView';
import { CustomPageView } from './components/CustomPageView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { IvfJourneyView } from './components/IvfJourneyView';
import { UnderstandingView } from './components/UnderstandingView';
import { ContentProvider, useSiteContent } from './context/ContentContext';
import { BUILT_IN_ROUTES, PageRoute } from './types';
import { findPublishedCustomPage } from './utils/navigationHelpers';

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'admin') return 'cms';
  if ((BUILT_IN_ROUTES as string[]).includes(hash)) {
    return hash as PageRoute;
  }
  if (/^page\/[a-z0-9-]+$/.test(hash)) {
    return hash;
  }
  return 'home';
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught app error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F9F8] flex items-center justify-center p-6">
          <div className="max-w-md rounded-2xl border border-[#EED592] bg-[#FFF7DC] p-7 space-y-3 text-[#6E4000]">
            <h1 className="font-serif text-[22px] font-bold">Something went wrong</h1>
            <p className="text-[14px] leading-relaxed">
              Please reload the page to continue. If you are editing content in the CMS, confirm your account has admin access.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#0B4639] px-5 py-2 text-[14px] font-semibold text-white"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const [route, setRoute] = useState<PageRoute>(getInitialRoute);
  const { content } = useSiteContent();

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getInitialRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    const nextHash = nextRoute === 'home' ? '' : `#${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (route === 'cms') {
    return <CmsPortal onExitToSite={() => handleNavigate('home')} />;
  }

  const customPage = findPublishedCustomPage(content.pages.customPages, route);
  const isBuiltInContentRoute =
    route === 'home' ||
    route === 'understanding' ||
    route === 'ivf' ||
    route === 'choosing' ||
    route === 'costs' ||
    route === 'assistant';

  return (
    <div className="flex min-h-screen flex-col bg-[var(--site-bg,#F6F9F8)] text-[#122621]">
      <Header activeRoute={route} onNavigate={handleNavigate} />

      <main className="flex-1">
        {route === 'home' && <HomeView onNavigate={handleNavigate} />}
        {route === 'understanding' && <UnderstandingView onNavigate={handleNavigate} />}
        {route === 'ivf' && <IvfJourneyView onNavigate={handleNavigate} />}
        {route === 'choosing' && <ChoosingCentreView onNavigate={handleNavigate} />}
        {route === 'costs' && <CostsView onNavigate={handleNavigate} />}
        {route === 'assistant' && <AssistantView />}
        {customPage && <CustomPageView page={customPage} onNavigate={handleNavigate} />}
        {!isBuiltInContentRoute && !customPage && <HomeView onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ContentProvider>
        <AppShell />
      </ContentProvider>
    </AppErrorBoundary>
  );
}

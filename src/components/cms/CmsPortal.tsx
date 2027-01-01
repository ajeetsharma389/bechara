import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileEdit,
  FilePlus2,
  Home,
  IndianRupee,
  LayoutList,
  Loader2,
  Lock,
  LogOut,
  MessageSquare,
  Microscope,
  RotateCcw,
  Save,
  ShieldCheck,
  Sprout,
  Type,
  Users,
} from 'lucide-react';
import { useSiteContent } from '../../context/ContentContext';
import { CmsSectionId, DEFAULT_SITE_CONTENT, SiteContentBundle } from '../../lib/cmsSchema';
import { publishCmsSection, resetCmsSectionToDefault } from '../../lib/cmsService';
import { CmsAccessPanel } from './CmsAccessPanel';
import { CmsDesignEditor } from './CmsDesignEditor';
import {
  AssistantEditor,
  ChoosingEditor,
  CostsEditor,
  HomeEditor,
  IvfEditor,
  UnderstandingEditor,
} from './CmsEditors';
import { CustomPagesEditor, NavigationEditor } from './CmsNavigationEditors';
import { CmsSaveContext } from './CmsSaveAction';

interface CmsPortalProps {
  onExitToSite: () => void;
}

type CmsTabId = CmsSectionId | 'access';

const CMS_TABS: { id: CmsTabId; label: string; icon: typeof Home }[] = [
  { id: 'navigation', label: 'Headers & Links', icon: LayoutList },
  { id: 'pages', label: 'Custom Pages', icon: FilePlus2 },
  { id: 'design', label: 'Design & Fonts', icon: Type },
  { id: 'home', label: 'Home & Footer', icon: Home },
  { id: 'understanding', label: '01 Understanding', icon: Microscope },
  { id: 'ivf', label: '02 When & How of IVF', icon: ClipboardList },
  { id: 'choosing', label: '03 Choosing a Centre', icon: ShieldCheck },
  { id: 'costs', label: '04 Costs & Planning', icon: IndianRupee },
  { id: 'assistant', label: '05 Assistant Copy', icon: MessageSquare },
  { id: 'access', label: 'Access & History', icon: Users },
];

export function CmsPortal({ onExitToSite }: CmsPortalProps) {
  const {
    content,
    sectionMeta,
    authReady,
    user,
    isAdmin,
    isOwnerAdmin,
    authBusy,
    authError,
    refreshContent,
    signInWithGoogle,
    signOutUser,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<CmsTabId>('navigation');
  const [drafts, setDrafts] = useState<SiteContentBundle>(content);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setDrafts(content);
  }, [content]);

  const isTabDirty = (tabId: CmsTabId): boolean => {
    if (tabId === 'access') return false;
    return JSON.stringify(drafts[tabId]) !== JSON.stringify(content[tabId]);
  };

  const isCurrentDirty = isTabDirty(activeTab);

  const handleDiscard = () => {
    if (activeTab === 'access') return;
    setDrafts((prev) => ({ ...prev, [activeTab]: content[activeTab] }));
    setStatusMessage('Discarded unsaved edits and restored the current live version.');
    setErrorMessage(null);
  };

  const handlePublish = async () => {
    if (activeTab === 'access') return;
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const currentVersion = sectionMeta[activeTab]?.version ?? 0;
      const newVersion = await publishCmsSection(
        activeTab,
        drafts[activeTab],
        currentVersion
      );
      let alsoSavedNav = false;
      if (activeTab === 'pages' && isTabDirty('navigation')) {
        await publishCmsSection(
          'navigation',
          drafts.navigation,
          sectionMeta.navigation?.version ?? 0
        );
        alsoSavedNav = true;
      }
      await refreshContent();
      setStatusMessage(
        alsoSavedNav
          ? `Saved & published custom pages (v${newVersion}) and menu placement live.`
          : `Saved & published live (version ${newVersion}). Changes are now visible on the main website.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not publish changes. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (activeTab === 'access') return;
    setResetting(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      if (sectionMeta[activeTab]?.hasOverride) {
        await resetCmsSectionToDefault(activeTab);
        await refreshContent();
      } else {
        setDrafts((prev) => ({ ...prev, [activeTab]: DEFAULT_SITE_CONTENT[activeTab] }));
      }
      setStatusMessage(`Restored "${activeTab}" to built-in default guide copy.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not reset this section.'
      );
    } finally {
      setResetting(false);
    }
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F2F7F5] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-[#0B4639] text-[15px] font-medium">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Checking CMS session…</span>
        </div>
      </div>
    );
  }

  // Signed-out login screen
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0D322A] dot-grid-hero flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 shadow-xl space-y-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0B4639] text-white shrink-0">
              <Sprout className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-serif text-[22px] font-bold text-[#122621] leading-tight">
                CMS Admin Portal
              </h1>
              <p className="text-[13px] text-[#516861]">Male Infertility First</p>
            </div>
          </div>

          <p className="text-[15px] leading-relaxed text-[#435A53]">
            Sign in with your authorized Google account to edit headings, medical guide content, checklists, Bangalore ₹ cost ranges, and assistant prompts.
          </p>

          {authError && (
            <div role="alert" className="rounded-xl border border-[#EED592] bg-[#FFF7DC] px-4 py-3 text-[13px] text-[#7C4A00] flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#965B00]" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={authBusy}
            onClick={() => void signInWithGoogle()}
            className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full bg-[#0B4639] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#0D5B4B] disabled:opacity-60 transition-colors"
          >
            {authBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            <span>{authBusy ? 'Opening Google Sign-In…' : 'Sign in with Google'}</span>
          </button>

          <button
            type="button"
            onClick={onExitToSite}
            className="inline-flex w-full items-center justify-center gap-2 text-[14px] font-medium text-[#516861] hover:text-[#122621]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to public website</span>
          </button>
        </div>
      </div>
    );
  }

  // Signed in, but not authorized as admin
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F2F7F5] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[#DCE6E2] bg-white p-8 sm:p-10 space-y-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF7DC] border border-[#EED592]">
            <Lock className="h-5 w-5 text-[#965B00]" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-[24px] font-bold text-[#122621]">
              Access restricted
            </h1>
            <p className="text-[14px] leading-relaxed text-[#435A53]">
              You are signed in as <strong className="text-[#122621]">{user.email}</strong>, which does not have CMS editing permission for this website.
            </p>
            <p className="font-mono text-[11px] text-[#6A827A] break-all pt-1">
              UID: {user.uid}
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="min-h-[44px] w-full rounded-full bg-[#0B4639] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0D5B4B]"
            >
              Sign out &amp; switch account
            </button>
            <button
              type="button"
              onClick={onExitToSite}
              className="min-h-[44px] w-full rounded-full border border-[#DCE6E2] px-5 py-2.5 text-[14px] font-medium text-[#122621] hover:bg-[#F4F8F6]"
            >
              Return to public website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeMeta = activeTab === 'access' ? null : sectionMeta[activeTab];

  return (
    <div className="min-h-screen bg-[#F2F7F5] text-[#122621] flex flex-col">
      {/* Dedicated CMS Header */}
      <header className="sticky top-0 z-40 border-b border-[#DCE6E2] bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B4639] text-white shrink-0">
              <FileEdit className="h-4 w-4" />
            </span>
            <div className="flex items-center gap-2.5">
              <span className="font-serif text-[17px] font-bold text-[#122621] whitespace-nowrap">
                CMS Portal
              </span>
              <span className="hidden sm:inline text-[13px] text-[#516861] whitespace-nowrap">
                · {user.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E2] bg-white px-4 py-2 text-[13px] font-semibold text-[#122621] hover:bg-[#F4F8F6] whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View live site</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2EF] px-4 py-2 text-[13px] font-semibold text-[#0B4639] hover:bg-[#D8EAE3] whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-8 sm:px-6 lg:px-8 grid gap-7 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2">
          <p className="px-3 pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#516861]">
            Sections
          </p>
          <nav className="flex flex-wrap lg:flex-col gap-1.5" aria-label="CMS sections">
            {CMS_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const tabMeta = tab.id === 'access' ? null : sectionMeta[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setStatusMessage(null);
                    setErrorMessage(null);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#0B4639] text-white'
                      : 'text-[#2F4640] hover:bg-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {isTabDirty(tab.id) && (
                      <span
                        title="Unsaved changes"
                        className="h-2 w-2 rounded-full bg-[#E0A100]"
                      />
                    )}
                    {tabMeta?.hasOverride && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? 'text-[#9ED8C6]' : 'text-[#0D7A67]'
                        }`}
                      >
                        v{tabMeta.version}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Editor Area */}
        <CmsSaveContext.Provider
          value={{
            dirty: isCurrentDirty,
            saving,
            resetting,
            save: () => void handlePublish(),
            discard: handleDiscard,
          }}
        >
          <main className="lg:col-span-9 rounded-2xl border border-[#DCE6E2] bg-white overflow-clip flex flex-col">
            {/* Sticky Action Toolbar */}
            <div className="sticky top-[65px] z-30 flex flex-col gap-4 border-b border-[#E4ECE8] bg-[#F8FBFA]/95 backdrop-blur-xs px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-serif text-[23px] font-bold text-[#122621]">
                    {CMS_TABS.find((t) => t.id === activeTab)?.label}
                  </h1>
                  {isCurrentDirty && (
                    <span className="rounded-full border border-[#EED592] bg-[#FFF7DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#7C4A00]">
                      Unsaved changes
                    </span>
                  )}
                </div>
                {activeMeta && (
                  <p className="mt-0.5 text-[13px] text-[#516861]">
                    {activeMeta.hasOverride
                      ? `Live custom version v${activeMeta.version}${activeMeta.updatedAt ? ` · Saved ${new Date(activeMeta.updatedAt).toLocaleString()}` : ''}`
                      : 'Using built-in default content'}
                  </p>
                )}
              </div>

              {activeTab !== 'access' && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isCurrentDirty && (
                    <button
                      type="button"
                      onClick={handleDiscard}
                      disabled={saving || resetting}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#EED592] bg-[#FFFDF2] px-3.5 py-1.5 text-[13px] font-semibold text-[#7C4A00] hover:bg-[#FFF7DC] disabled:opacity-50 whitespace-nowrap"
                    >
                      <span>Discard</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleReset()}
                    disabled={saving || resetting}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#DCE6E2] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#435A53] hover:bg-[#F2F7F5] disabled:opacity-50 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{resetting ? 'Resetting…' : 'Reset defaults'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handlePublish()}
                    disabled={saving || resetting}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0B4639] px-5 py-1.5 text-[13px] font-semibold text-white hover:bg-[#0D5B4B] disabled:opacity-50 whitespace-nowrap ${
                      isCurrentDirty ? 'ring-2 ring-[#EED592]' : ''
                    }`}
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    <span>{saving ? 'Saving…' : 'Save & Publish'}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8 space-y-6 flex-1">
              {statusMessage && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#B9DCD0] bg-[#EAF4F0] px-4 py-3 text-[14px] text-[#0B4639]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#EED592] bg-[#FFF7DC] px-4 py-3 text-[14px] text-[#7C4A00]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#965B00]" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {activeTab === 'navigation' && (
                <NavigationEditor
                  draft={drafts.navigation}
                  customPages={drafts.pages.customPages}
                  onChange={(next) => setDrafts((p) => ({ ...p, navigation: next }))}
                />
              )}
              {activeTab === 'pages' && (
                <CustomPagesEditor
                  draft={drafts.pages}
                  navigation={drafts.navigation}
                  onChange={(next) => setDrafts((p) => ({ ...p, pages: next }))}
                  onChangeNavigation={(next) => setDrafts((p) => ({ ...p, navigation: next }))}
                  onOpenNavigation={() => {
                    setActiveTab('navigation');
                    setStatusMessage(null);
                    setErrorMessage(null);
                  }}
                />
              )}
              {activeTab === 'design' && (
                <CmsDesignEditor
                  draft={drafts.design}
                  onChange={(next) => setDrafts((p) => ({ ...p, design: next }))}
                />
              )}
              {activeTab === 'home' && (
                <HomeEditor
                  draft={drafts.home}
                  onChange={(next) => setDrafts((p) => ({ ...p, home: next }))}
                />
              )}
              {activeTab === 'understanding' && (
                <UnderstandingEditor
                  draft={drafts.understanding}
                  onChange={(next) => setDrafts((p) => ({ ...p, understanding: next }))}
                />
              )}
              {activeTab === 'ivf' && (
                <IvfEditor
                  draft={drafts.ivf}
                  onChange={(next) => setDrafts((p) => ({ ...p, ivf: next }))}
                />
              )}
              {activeTab === 'choosing' && (
                <ChoosingEditor
                  draft={drafts.choosing}
                  onChange={(next) => setDrafts((p) => ({ ...p, choosing: next }))}
                />
              )}
              {activeTab === 'costs' && (
                <CostsEditor
                  draft={drafts.costs}
                  onChange={(next) => setDrafts((p) => ({ ...p, costs: next }))}
                />
              )}
              {activeTab === 'assistant' && (
                <AssistantEditor
                  draft={drafts.assistant}
                  onChange={(next) => setDrafts((p) => ({ ...p, assistant: next }))}
                />
              )}
              {activeTab === 'access' && (
                <CmsAccessPanel isOwnerAdmin={isOwnerAdmin} currentUserUid={user.uid} />
              )}
            </div>

            {/* Sticky Bottom Save Bar */}
            {activeTab !== 'access' && (
              <div className="sticky bottom-0 z-30 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE6E2] bg-white/95 backdrop-blur-xs px-6 py-3.5 shadow-[0_-4px_16px_rgba(11,70,57,0.06)]">
                <p className="text-[13px] font-medium text-[#435A53]">
                  {isCurrentDirty ? (
                    <span className="text-[#7C4A00]">
                      You have unsaved changes in <strong>{CMS_TABS.find((t) => t.id === activeTab)?.label}</strong>.
                    </span>
                  ) : (
                    <span>All changes in this section are saved live.</span>
                  )}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  {isCurrentDirty && (
                    <button
                      type="button"
                      onClick={handleDiscard}
                      disabled={saving || resetting}
                      className="inline-flex min-h-[38px] items-center rounded-full border border-[#DCE6E2] bg-white px-4 py-1.5 text-[13px] font-semibold text-[#435A53] hover:bg-[#F2F7F5] disabled:opacity-50"
                    >
                      Discard
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handlePublish()}
                    disabled={saving || resetting}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0B4639] px-5 py-1.5 text-[13px] font-semibold text-white hover:bg-[#0D5B4B] disabled:opacity-50 whitespace-nowrap"
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    <span>{saving ? 'Saving…' : 'Save & Publish'}</span>
                  </button>
                </div>
              </div>
            )}
          </main>
        </CmsSaveContext.Provider>
      </div>
    </div>
  );
}

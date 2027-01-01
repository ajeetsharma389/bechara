import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ALL_CMS_SECTION_IDS,
  CmsSectionId,
  CmsSectionMeta,
  DEFAULT_SITE_CONTENT,
  SiteContentBundle,
} from '../lib/cmsSchema';
import {
  checkCurrentUserAdminStatus,
  loadPublishedSiteContent,
} from '../lib/cmsService';
import { auth, googleProvider, testFirestoreConnection } from '../lib/firebase';
import {
  BODY_FONT_STACKS,
  DEFAULT_DESIGN_SETTINGS,
  HEADING_FONT_STACKS,
  MONO_FONT_STACKS,
  sanitizeHexColor,
} from '../utils/richText';

interface ContentContextValue {
  content: SiteContentBundle;
  sectionMeta: Record<CmsSectionId, CmsSectionMeta>;
  contentLoading: boolean;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isOwnerAdmin: boolean;
  authBusy: boolean;
  authError: string | null;
  refreshContent: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const DEFAULT_META = ALL_CMS_SECTION_IDS.reduce(
  (acc, id) => {
    acc[id] = { version: 0, hasOverride: false };
    return acc;
  },
  {} as Record<CmsSectionId, CmsSectionMeta>
);

const ContentContext = createContext<ContentContextValue | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContentBundle>(DEFAULT_SITE_CONTENT);
  const [sectionMeta, setSectionMeta] = useState<Record<CmsSectionId, CmsSectionMeta>>(DEFAULT_META);
  const [contentLoading, setContentLoading] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwnerAdmin, setIsOwnerAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshContent = useCallback(async () => {
    const { bundle, meta } = await loadPublishedSiteContent();
    setContent(bundle);
    setSectionMeta(meta);
    setContentLoading(false);
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void refreshContent();
  }, [refreshContent]);

  useEffect(() => {
    const design = content.design;
    const root = document.documentElement;
    root.style.setProperty('--font-serif', HEADING_FONT_STACKS[design.headingFont] || HEADING_FONT_STACKS.Lora);
    root.style.setProperty('--font-sans', BODY_FONT_STACKS[design.bodyFont] || BODY_FONT_STACKS['Plus Jakarta Sans']);
    root.style.setProperty('--font-mono', MONO_FONT_STACKS[design.monoFont] || MONO_FONT_STACKS['JetBrains Mono']);
    root.style.setProperty('--site-font-size', design.baseFontSize || '16px');
    root.style.setProperty('--site-heading-weight', design.headingWeight || '700');
    root.style.setProperty(
      '--site-bg',
      sanitizeHexColor(design.pageBgColor, DEFAULT_DESIGN_SETTINGS.pageBgColor)
    );
    root.style.setProperty(
      '--site-band-bg',
      sanitizeHexColor(design.bandBgColor, DEFAULT_DESIGN_SETTINGS.bandBgColor)
    );
  }, [content.design]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setIsOwnerAdmin(false);
        setAuthReady(true);
        return;
      }
      try {
        const status = await checkCurrentUserAdminStatus();
        setIsAdmin(status.isAdmin);
        setIsOwnerAdmin(status.isOwnerAdmin);
      } catch {
        setIsAdmin(false);
        setIsOwnerAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      console.error('Google Sign-In failed:', code || err);

      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in window was closed before completing.');
      } else if (code === 'auth/cancelled-popup-request') {
        setAuthError('A previous sign-in window was interrupted. Please click Sign in with Google once and wait for the popup.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google Sign-In popup. Allow popups for this site or open this page directly in its own browser tab, then try again.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `This domain ("${host}") is not yet authorized for Firebase Google Sign-In. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains, then refresh and try again.`
        );
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError('Google Sign-In is disabled in this Firebase project. Enable the Google provider in Firebase Console → Authentication → Sign-in method.');
      } else if (code === 'auth/network-request-failed') {
        setAuthError('Network error while contacting Google Sign-In. Check your internet connection or ad-blocker and try again.');
      } else {
        const suffix = code ? ` (${code})` : '';
        setAuthError(`Could not sign in with Google${suffix}. Please try again or open the app in a separate browser tab.`);
      }
    } finally {
      setAuthBusy(false);
    }
  }, [authBusy]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  return (
    <ContentContext.Provider
      value={{
        content,
        sectionMeta,
        contentLoading,
        authReady,
        user,
        isAdmin,
        isOwnerAdmin,
        authBusy,
        authError,
        refreshContent,
        signInWithGoogle,
        signOutUser,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useSiteContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside ContentProvider');
  }
  return ctx;
}

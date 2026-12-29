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

interface ContentContextValue {
  content: SiteContentBundle;
  sectionMeta: Record<CmsSectionId, CmsSectionMeta>;
  contentLoading: boolean;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isOwnerAdmin: boolean;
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
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message =
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in window was closed before completing.'
          : 'Could not sign in with Google. Please allow popups and try again.';
      setAuthError(message);
    }
  }, []);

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

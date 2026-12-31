import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ALL_CMS_SECTION_IDS,
  CmsSectionId,
  CmsSectionMeta,
  DEFAULT_SITE_CONTENT,
  mergeSectionContent,
  SiteContentBundle,
  validateCmsSectionPayload,
} from './cmsSchema';
import { auth, db, handleFirestoreError, OperationType, PRIMARY_OWNER_EMAIL } from './firebase';

export interface AdminRecordView {
  uid: string;
  role: 'admin';
  label: string;
  addedBy: string;
  createdAt: string | null;
}

export interface CmsAuditEntryView {
  id: string;
  sectionId: CmsSectionId;
  action: 'publish' | 'reset' | 'admin_add' | 'admin_remove';
  actorUid: string;
  summary: string;
  createdAt: string | null;
}

function formatTimestamp(ts: unknown): string | null {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  return null;
}

export async function loadPublishedSiteContent(): Promise<{
  bundle: SiteContentBundle;
  meta: Record<CmsSectionId, CmsSectionMeta>;
}> {
  const bundle: SiteContentBundle = {
    home: DEFAULT_SITE_CONTENT.home,
    understanding: DEFAULT_SITE_CONTENT.understanding,
    ivf: DEFAULT_SITE_CONTENT.ivf,
    choosing: DEFAULT_SITE_CONTENT.choosing,
    costs: DEFAULT_SITE_CONTENT.costs,
    assistant: DEFAULT_SITE_CONTENT.assistant,
    navigation: DEFAULT_SITE_CONTENT.navigation,
    pages: DEFAULT_SITE_CONTENT.pages,
    design: DEFAULT_SITE_CONTENT.design,
  };

  const meta = ALL_CMS_SECTION_IDS.reduce(
    (acc, id) => {
      acc[id] = { version: 0, hasOverride: false };
      return acc;
    },
    {} as Record<CmsSectionId, CmsSectionMeta>
  );

  const path = 'siteContent';
  try {
    const q = query(
      collection(db, path),
      where('sectionId', 'in', ALL_CMS_SECTION_IDS),
      limit(12)
    );
    const snap = await getDocs(q);
    for (const docSnap of snap.docs) {
      const data = docSnap.data();
      const id = data.sectionId as CmsSectionId;
      if (!ALL_CMS_SECTION_IDS.includes(id)) continue;
      if (id === 'home') bundle.home = mergeSectionContent('home', data.payload);
      else if (id === 'understanding')
        bundle.understanding = mergeSectionContent('understanding', data.payload);
      else if (id === 'ivf') bundle.ivf = mergeSectionContent('ivf', data.payload);
      else if (id === 'choosing') bundle.choosing = mergeSectionContent('choosing', data.payload);
      else if (id === 'costs') bundle.costs = mergeSectionContent('costs', data.payload);
      else if (id === 'assistant') bundle.assistant = mergeSectionContent('assistant', data.payload);
      else if (id === 'navigation') bundle.navigation = mergeSectionContent('navigation', data.payload);
      else if (id === 'pages') bundle.pages = mergeSectionContent('pages', data.payload);
      else if (id === 'design') bundle.design = mergeSectionContent('design', data.payload);

      meta[id] = {
        version: typeof data.version === 'number' ? data.version : 1,
        updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
        updatedAt: formatTimestamp(data.updatedAt),
        hasOverride: true,
      };
    }
  } catch (error) {
    // Do not break public reading on transient/offline failure; log structured diagnostic
    console.warn('Could not load CMS overrides, using default guide copy:', error);
  }

  return { bundle, meta };
}

export async function checkCurrentUserAdminStatus(): Promise<{
  isAdmin: boolean;
  isOwnerAdmin: boolean;
}> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return { isAdmin: false, isOwnerAdmin: false };
  }
  const isOwner = user.email === PRIMARY_OWNER_EMAIL;
  if (isOwner) {
    return { isAdmin: true, isOwnerAdmin: true };
  }

  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return { isAdmin: snap.exists() && snap.data()?.role === 'admin', isOwnerAdmin: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function publishCmsSection<K extends CmsSectionId>(
  sectionId: K,
  payload: SiteContentBundle[K],
  currentVersion: number,
  summaryText?: string
): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must sign in as an admin before publishing changes.');
  }

  const validationError = validateCmsSectionPayload(sectionId, payload);
  if (validationError) {
    throw new Error(validationError);
  }

  const nextVersion = Math.max(1, currentVersion + 1);
  const sectionPath = `siteContent/${sectionId}`;

  try {
    const docRef = doc(db, 'siteContent', sectionId);
    const existingSnap = await getDoc(docRef);

    if (existingSnap.exists()) {
      const existingVersion =
        typeof existingSnap.data()?.version === 'number' ? existingSnap.data().version : 0;
      const safeNextVersion = Math.max(existingVersion + 1, nextVersion);
      await updateDoc(docRef, {
        version: safeNextVersion,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
        payload,
      });
      await writeAuditLog(
        sectionId,
        'publish',
        uid,
        summaryText || `Published updates to ${sectionId} (v${safeNextVersion})`
      );
      return safeNextVersion;
    }

    await setDoc(docRef, {
      sectionId,
      version: 1,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
      payload,
    });
    await writeAuditLog(
      sectionId,
      'publish',
      uid,
      summaryText || `Published initial CMS override for ${sectionId} (v1)`
    );
    return 1;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, sectionPath);
  }
}

export async function resetCmsSectionToDefault(sectionId: CmsSectionId): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must sign in as an admin before resetting content.');
  }
  const sectionPath = `siteContent/${sectionId}`;
  try {
    await deleteDoc(doc(db, 'siteContent', sectionId));
    await writeAuditLog(sectionId, 'reset', uid, `Reset ${sectionId} to built-in default copy`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, sectionPath);
  }
}

async function writeAuditLog(
  sectionId: CmsSectionId,
  action: 'publish' | 'reset' | 'admin_add' | 'admin_remove',
  actorUid: string,
  summary: string
): Promise<void> {
  const path = 'cmsAuditLog';
  try {
    await addDoc(collection(db, path), {
      sectionId,
      action,
      actorUid,
      summary: summary.slice(0, 240),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadCmsAuditLog(): Promise<CmsAuditEntryView[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  const path = 'cmsAuditLog';
  try {
    const q = query(
      collection(db, path),
      where('actorUid', '!=', ''),
      orderBy('actorUid'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        sectionId: data.sectionId as CmsSectionId,
        action: data.action,
        actorUid: data.actorUid,
        summary: data.summary,
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    // Graceful fallback if composite index isn't built yet
    try {
      const fallbackQ = query(
        collection(db, path),
        where('actorUid', '==', uid),
        limit(20)
      );
      const snap = await getDocs(fallbackQ);
      return snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            sectionId: data.sectionId as CmsSectionId,
            action: data.action,
            actorUid: data.actorUid,
            summary: data.summary,
            createdAt: formatTimestamp(data.createdAt),
          };
        })
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    } catch (innerErr) {
      handleFirestoreError(innerErr, OperationType.LIST, path);
    }
  }
}

export async function loadAdminRecords(): Promise<AdminRecordView[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), where('role', '==', 'admin'), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        role: 'admin',
        label: data.label,
        addedBy: data.addedBy,
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminRecord(targetUid: string, label: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required.');
  const cleanUid = targetUid.trim();
  const cleanLabel = label.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('UID must be 1–128 alphanumeric, underscore, or hyphen characters.');
  }
  if (!cleanLabel || cleanLabel.length > 120) {
    throw new Error('Please enter a short label (up to 120 characters).');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      role: 'admin',
      label: cleanLabel,
      addedBy: uid,
      createdAt: serverTimestamp(),
    });
    await writeAuditLog('home', 'admin_add', uid, `Granted CMS admin access to ${cleanLabel}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminRecord(targetUid: string, label: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required.');
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
    await writeAuditLog('home', 'admin_remove', uid, `Removed CMS admin access for ${label}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

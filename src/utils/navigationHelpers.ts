import { BUILT_IN_ROUTES } from '../types';
import type { MediaItem } from './mediaHelpers';

export type NavIconKey =
  | 'microscope'
  | 'clipboard'
  | 'shield'
  | 'rupee'
  | 'message'
  | 'book'
  | 'heart'
  | 'file';

export interface NavLinkItem {
  id: string;
  target: string;
  label: string;
  showInHeader: boolean;
  showInFooter: boolean;
  showInHomeGrid: boolean;
  cardTitle: string;
  cardDescription: string;
  featured?: boolean;
  iconKey?: NavIconKey;
}

export interface CustomPageSectionBlock {
  id: string;
  heading: string;
  body: string;
  bullets: string[];
  media?: MediaItem | null;
}

export interface CustomPageItem {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  showDisclaimer: boolean;
  disclaimerTitle: string;
  disclaimerBody: string;
  published: boolean;
  media?: MediaItem | null;
  sections: CustomPageSectionBlock[];
}

const RESERVED_SLUGS = new Set<string>([...BUILT_IN_ROUTES, 'admin', 'page']);

export function slugifyPageId(input: string): string {
  const raw = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  if (!raw) return 'new-page';
  if (RESERVED_SLUGS.has(raw)) {
    return `${raw}-guide`;
  }
  return raw;
}

export function makeUniquePageSlug(desired: string, existingIds: string[]): string {
  const base = slugifyPageId(desired);
  const taken = new Set(existingIds);
  if (!taken.has(base)) return base;
  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function moveArrayItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function sanitizeNavigationTarget(target: string): string | null {
  const clean = target.trim().toLowerCase().replace(/^#\/?/, '');
  if ((BUILT_IN_ROUTES as string[]).includes(clean)) {
    return clean;
  }
  if (/^page\/[a-z0-9-]+$/.test(clean)) {
    return clean;
  }
  return null;
}

export function getHeaderNavLinks(items: NavLinkItem[]): NavLinkItem[] {
  return items.filter(
    (item) => item.showInHeader && item.label.trim().length > 0 && sanitizeNavigationTarget(item.target) !== null
  );
}

export function getFooterNavLinks(items: NavLinkItem[]): NavLinkItem[] {
  return items.filter(
    (item) => item.showInFooter && item.label.trim().length > 0 && sanitizeNavigationTarget(item.target) !== null
  );
}

export function getHomeGridCards(items: NavLinkItem[]): NavLinkItem[] {
  return items.filter(
    (item) =>
      item.showInHomeGrid &&
      (item.cardTitle.trim().length > 0 || item.label.trim().length > 0) &&
      sanitizeNavigationTarget(item.target) !== null
  );
}

export function findPublishedCustomPage(
  pages: CustomPageItem[],
  route: string
): CustomPageItem | null {
  if (!route.startsWith('page/')) return null;
  const slug = route.slice('page/'.length);
  return pages.find((p) => p.id === slug && p.published) ?? null;
}

/**
 * Adds or updates the navigation entry for a custom page so editors can place
 * a newly created page into the header, footer, or homepage grid in one click.
 */
export function upsertPagePlacement(
  items: NavLinkItem[],
  page: { id: string; title: string; subtitle?: string },
  patch: Partial<Pick<NavLinkItem, 'showInHeader' | 'showInFooter' | 'showInHomeGrid' | 'featured' | 'label'>>
): NavLinkItem[] {
  const target = `page/${page.id}`;
  const idx = items.findIndex((item) => sanitizeNavigationTarget(item.target) === target);
  if (idx >= 0) {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    return next;
  }
  const plainTitle = page.title.replace(/\*|__|==|\[[^\]]+\]/g, '').trim() || page.id;
  const created: NavLinkItem = {
    id: `nav-page-${page.id}`,
    target,
    label: patch.label?.trim() || plainTitle,
    showInHeader: Boolean(patch.showInHeader),
    showInFooter: Boolean(patch.showInFooter),
    showInHomeGrid: Boolean(patch.showInHomeGrid),
    cardTitle: plainTitle,
    cardDescription: (page.subtitle ?? '').replace(/\*|__|==|\[[^\]]+\]/g, '').trim().slice(0, 120),
    featured: Boolean(patch.featured),
    iconKey: 'book',
  };
  return [...items, created];
}

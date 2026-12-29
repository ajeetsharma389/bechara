import { BUILT_IN_ROUTES } from '../types';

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

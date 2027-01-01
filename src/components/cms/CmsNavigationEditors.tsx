import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import { NavigationCmsContent, PagesCmsContent } from '../../lib/cmsSchema';
import {
  CustomPageItem,
  makeUniquePageSlug,
  moveArrayItem,
  NavIconKey,
  NavLinkItem,
  sanitizeNavigationTarget,
  upsertPagePlacement,
} from '../../utils/navigationHelpers';
import { RichTextField } from './RichTextField';
import { SectionSaveButton } from './CmsSaveAction';
import { MediaField } from './MediaField';

const inputCls =
  'w-full rounded-xl border border-[#DCE6E2] bg-white px-3.5 py-2 text-[14px] text-[#122621] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20';
const labelCls = 'block text-[12.5px] font-semibold text-[#122621] mb-1';

const ICON_OPTIONS: { value: NavIconKey; label: string }[] = [
  { value: 'microscope', label: 'Microscope' },
  { value: 'clipboard', label: 'Clipboard' },
  { value: 'shield', label: 'Shield' },
  { value: 'rupee', label: 'Rupee (₹)' },
  { value: 'message', label: 'Message' },
  { value: 'book', label: 'Book' },
  { value: 'heart', label: 'Heart' },
  { value: 'file', label: 'Document' },
];

const BUILT_IN_TARGETS: { value: string; label: string }[] = [
  { value: 'understanding', label: '01 Understanding & Diagnosis (#understanding)' },
  { value: 'ivf', label: '02 When & How of IVF (#ivf)' },
  { value: 'choosing', label: '03 Choosing a Centre (#choosing)' },
  { value: 'costs', label: '04 Costs & Planning (#costs)' },
  { value: 'assistant', label: '05 Ask the Assistant (#assistant)' },
  { value: 'home', label: 'Home Page (#home)' },
];

export function NavigationEditor({
  draft,
  customPages,
  onChange,
}: {
  draft: NavigationCmsContent;
  customPages: CustomPageItem[];
  onChange: (next: NavigationCmsContent) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(draft.items[0]?.id ?? null);

  const targetOptions = [
    ...BUILT_IN_TARGETS,
    ...customPages.map((p) => ({
      value: `page/${p.id}`,
      label: `Custom Page: ${p.title || p.id} (#page/${p.id})`,
    })),
  ];

  const handleMove = (from: number, to: number) => {
    onChange({ ...draft, items: moveArrayItem(draft.items, from, to) });
  };

  const handleUpdateItem = (idx: number, patch: Partial<NavLinkItem>) => {
    const next = [...draft.items];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...draft, items: next });
  };

  const handleAddLink = () => {
    const id = `nav-${Date.now()}`;
    const defaultTarget =
      customPages.length > 0 ? `page/${customPages[0].id}` : 'understanding';
    const nextItem: NavLinkItem = {
      id,
      target: defaultTarget,
      label: 'New Link',
      showInHeader: true,
      showInFooter: true,
      showInHomeGrid: true,
      cardTitle: 'New Guide',
      cardDescription: 'Short summary shown on the homepage pathway card.',
      featured: false,
      iconKey: 'book',
    };
    onChange({ ...draft, items: [...draft.items, nextItem] });
    setExpandedId(id);
  };

  const handleRemove = (idx: number) => {
    const removed = draft.items[idx];
    const next = draft.items.filter((_, i) => i !== idx);
    onChange({ ...draft, items: next });
    if (expandedId === removed?.id) {
      setExpandedId(next[0]?.id ?? null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="rounded-xl border border-[#DCE6E2] bg-[#F8FBFA] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[18px] font-bold text-[#122621]">
            Header action button
          </h3>
          <SectionSaveButton label="Save header" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
          <div>
            <label className={labelCls}>Button label</label>
            <input
              type="text"
              value={draft.ctaLabel}
              onChange={(e) => onChange({ ...draft, ctaLabel: e.target.value })}
              className={inputCls}
            />
          </div>
          <label className="inline-flex min-h-[40px] items-center gap-2.5 text-[14px] font-medium text-[#122621] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.showCtaButton !== false}
              onChange={(e) => onChange({ ...draft, showCtaButton: e.target.checked })}
              className="h-4 w-4 rounded border-[#DCE6E2] accent-[#0B4639]"
            />
            <span>Show button in top header</span>
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-[19px] font-bold text-[#122621]">
              Menu links &amp; homepage pathway order
            </h3>
            <p className="mt-0.5 text-[13px] text-[#516861]">
              Reorder items with the up/down arrows, rename headings, toggle where each link appears, or add links to custom pages.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SectionSaveButton label="Save menu order" />
            <button
              type="button"
              onClick={handleAddLink}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0B4639] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#0D5B4B] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add link / card</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {draft.items.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#DCE6E2] bg-white overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8FBFA] px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                  >
                    <span className="font-mono text-[12px] font-semibold text-[#0D7A67] tabular-nums w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-semibold text-[14.5px] text-[#122621] truncate">
                      {item.label || item.cardTitle || 'Untitled link'}
                    </span>
                    <span className="hidden sm:inline font-mono text-[11px] text-[#6A827A] truncate">
                      #{item.target}
                    </span>
                    <span className="text-[#6A827A] shrink-0">
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, idx - 1)}
                      disabled={idx === 0}
                      aria-label={`Move ${item.label} up`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE6E2] bg-white text-[#122621] hover:bg-[#EAF2EF] disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, idx + 1)}
                      disabled={idx === draft.items.length - 1}
                      aria-label={`Move ${item.label} down`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE6E2] bg-white text-[#122621] hover:bg-[#EAF2EF] disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      disabled={draft.items.length <= 1}
                      aria-label={`Remove ${item.label}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE6E2] bg-white text-[#7D4B3B] hover:bg-[#FFF0EC] disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 sm:p-5 space-y-4 border-t border-[#E4ECE8]">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Header / Footer link label</label>
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => handleUpdateItem(idx, { label: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Destination page</label>
                        <select
                          value={item.target}
                          onChange={(e) => handleUpdateItem(idx, { target: e.target.value })}
                          className={inputCls}
                        >
                          {!targetOptions.some((o) => o.value === item.target) && (
                            <option value={item.target}>{item.target}</option>
                          )}
                          {targetOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Homepage card heading</label>
                        <input
                          type="text"
                          value={item.cardTitle}
                          onChange={(e) => handleUpdateItem(idx, { cardTitle: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Card icon</label>
                        <select
                          value={item.iconKey ?? 'file'}
                          onChange={(e) =>
                            handleUpdateItem(idx, { iconKey: e.target.value as NavIconKey })
                          }
                          className={inputCls}
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Homepage card description</label>
                      <textarea
                        rows={2}
                        value={item.cardDescription}
                        onChange={(e) => handleUpdateItem(idx, { cardDescription: e.target.value })}
                        className={inputCls}
                      />
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-[13.5px] font-medium text-[#2F4640]">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.showInHeader}
                          onChange={(e) => handleUpdateItem(idx, { showInHeader: e.target.checked })}
                          className="h-4 w-4 accent-[#0B4639]"
                        />
                        <span>Show in Header</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.showInFooter}
                          onChange={(e) => handleUpdateItem(idx, { showInFooter: e.target.checked })}
                          className="h-4 w-4 accent-[#0B4639]"
                        />
                        <span>Show in Footer</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.showInHomeGrid}
                          onChange={(e) =>
                            handleUpdateItem(idx, { showInHomeGrid: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#0B4639]"
                        />
                        <span>Show on Home Grid</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(item.featured)}
                          onChange={(e) => handleUpdateItem(idx, { featured: e.target.checked })}
                          className="h-4 w-4 accent-[#0B4639]"
                        />
                        <span>Dark featured card</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function CustomPagesEditor({
  draft,
  navigation,
  onChange,
  onChangeNavigation,
  onOpenNavigation,
}: {
  draft: PagesCmsContent;
  navigation: NavigationCmsContent;
  onChange: (next: PagesCmsContent) => void;
  onChangeNavigation: (next: NavigationCmsContent) => void;
  onOpenNavigation: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(
    draft.customPages[0]?.id ?? null
  );

  const selectedIndex = draft.customPages.findIndex((p) => p.id === selectedId);
  const activePage = selectedIndex >= 0 ? draft.customPages[selectedIndex] : null;

  const handleCreatePage = () => {
    const newId = makeUniquePageSlug(
      'new-guide-page',
      draft.customPages.map((p) => p.id)
    );
    const created: CustomPageItem = {
      id: newId,
      kicker: 'Extra Guide',
      title: 'New guide page',
      subtitle: 'Write a calm, plain-language summary for men and couples reading this page.',
      showDisclaimer: false,
      disclaimerTitle: 'Educational guide — not medical advice.',
      disclaimerBody: 'Consult a qualified andrologist, urologist, or fertility specialist for your care.',
      published: true,
      sections: [
        {
          id: `sec-${Date.now()}`,
          heading: 'Key overview',
          body: 'Add your first paragraph here. Separate multiple paragraphs with a blank line.',
          bullets: ['First practical takeaway'],
        },
      ],
    };
    onChange({ customPages: [...draft.customPages, created] });
    setSelectedId(newId);
  };

  const handleUpdatePage = (idx: number, patch: Partial<CustomPageItem>) => {
    const next = [...draft.customPages];
    next[idx] = { ...next[idx], ...patch };
    onChange({ customPages: next });
  };

  const handleRenameSlug = (idx: number, rawSlug: string) => {
    const otherIds = draft.customPages.filter((_, i) => i !== idx).map((p) => p.id);
    const safeSlug = makeUniquePageSlug(rawSlug, otherIds);
    handleUpdatePage(idx, { id: safeSlug });
    setSelectedId(safeSlug);
  };

  const handleDeletePage = (idx: number) => {
    const next = draft.customPages.filter((_, i) => i !== idx);
    onChange({ customPages: next });
    setSelectedId(next[0]?.id ?? null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-[19px] font-bold text-[#122621]">
            Custom pages ({draft.customPages.length})
          </h3>
          <p className="mt-0.5 text-[13px] text-[#516861]">
            Create extra standalone pages. After publishing here, go to <strong>Headers &amp; Links</strong> to place a page in the top menu, footer, or homepage cards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SectionSaveButton label="Save pages" />
          <button
            type="button"
            onClick={handleCreatePage}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0B4639] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#0D5B4B] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create new page</span>
          </button>
        </div>
      </div>

      {draft.customPages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C7DAD3] bg-[#F8FBFA] p-10 text-center space-y-3">
          <p className="text-[15px] font-medium text-[#2F4640]">
            No custom pages yet.
          </p>
          <p className="text-[13.5px] text-[#516861] max-w-md mx-auto">
            Add extra pages like a Nutrition &amp; Lifestyle guide, FAQ page, Clinic Prep Sheet, or Success Mindset article.
          </p>
          <button
            type="button"
            onClick={handleCreatePage}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0B4639] px-5 py-2 text-[13.5px] font-semibold text-white hover:bg-[#0D5B4B]"
          >
            <Plus className="h-4 w-4" />
            <span>Create your first page</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Page list sidebar */}
          <div className="lg:col-span-4 space-y-2">
            {draft.customPages.map((p, idx) => {
              const isSelected = p.id === selectedId;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    isSelected
                      ? 'border-[#0B4639] bg-[#EAF4F0]'
                      : 'border-[#DCE6E2] bg-white hover:bg-[#F8FBFA]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className="w-full text-left"
                  >
                    <p className="font-semibold text-[14px] text-[#122621] truncate">
                      {p.title || 'Untitled page'}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#516861] truncate">
                      #page/{p.id} · {p.published ? 'Live' : 'Draft'}
                    </p>
                  </button>
                  <div className="mt-2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          customPages: moveArrayItem(draft.customPages, idx, idx - 1),
                        })
                      }
                      disabled={idx === 0}
                      aria-label="Move page up"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCE6E2] bg-white text-[#122621] disabled:opacity-35"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          customPages: moveArrayItem(draft.customPages, idx, idx + 1),
                        })
                      }
                      disabled={idx === draft.customPages.length - 1}
                      aria-label="Move page down"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCE6E2] bg-white text-[#122621] disabled:opacity-35"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <a
                      href={`#page/${p.id}`}
                      className="inline-flex h-7 items-center gap-1 rounded border border-[#DCE6E2] bg-white px-2 text-[11px] font-medium text-[#0B4639] hover:bg-[#F2F7F5]"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Open</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeletePage(idx)}
                      aria-label={`Delete ${p.title}`}
                      className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCE6E2] bg-white text-[#7D4B3B] hover:bg-[#FFF0EC]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active page editor */}
          {activePage && selectedIndex >= 0 && (
            <div className="lg:col-span-8 rounded-2xl border border-[#DCE6E2] bg-[#F8FBFA] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-serif text-[18px] font-bold text-[#122621]">
                  Editing: {activePage.title || 'Untitled page'}
                </h4>
                <label className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#0B4639] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activePage.published}
                    onChange={(e) =>
                      handleUpdatePage(selectedIndex, { published: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0B4639]"
                  />
                  <span>Published (visible on site)</span>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <RichTextField
                  label="Page title (H1 heading)"
                  value={activePage.title}
                  onChange={(val) =>
                    handleUpdatePage(selectedIndex, { title: val })
                  }
                  previewDark
                />
                <div>
                  <label className={labelCls}>Kicker label</label>
                  <input
                    type="text"
                    value={activePage.kicker}
                    onChange={(e) =>
                      handleUpdatePage(selectedIndex, { kicker: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>URL slug (used as #page/slug)</label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12.5px] text-[#516861] shrink-0">#page/</span>
                  <input
                    type="text"
                    defaultValue={activePage.id}
                    key={activePage.id}
                    onBlur={(e) => handleRenameSlug(selectedIndex, e.target.value)}
                    className={`${inputCls} font-mono text-[13px]`}
                  />
                </div>
              </div>

              <RichTextField
                label="Intro subtitle"
                value={activePage.subtitle}
                multiline
                rows={2}
                previewDark
                onChange={(val) =>
                  handleUpdatePage(selectedIndex, { subtitle: val })
                }
              />

              {/* One-click Placement Panel */}
              {(() => {
                const target = `page/${activePage.id}`;
                const existingNav = navigation.items.find(
                  (it) => sanitizeNavigationTarget(it.target) === target
                );
                const updatePlacement = (
                  patch: Partial<Pick<NavLinkItem, 'showInHeader' | 'showInFooter' | 'showInHomeGrid' | 'featured'>>
                ) => {
                  onChangeNavigation({
                    ...navigation,
                    items: upsertPagePlacement(navigation.items, activePage, patch),
                  });
                };
                return (
                  <div className="rounded-xl border border-[#B9DCD0] bg-[#EAF4F0]/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[13px] font-semibold text-[#0B4639]">
                          Where this page appears
                        </p>
                        <p className="text-[12px] text-[#435A53]">
                          Add this page anywhere on the site right from here.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenNavigation}
                        className="text-[12px] font-semibold text-[#0B4639] underline hover:text-[#0D7A67]"
                      >
                        Reorder in Headers &amp; Links →
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-2.5 text-[13px] text-[#122621]">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(existingNav?.showInHeader)}
                          onChange={(e) => updatePlacement({ showInHeader: e.target.checked })}
                          className="h-4 w-4 accent-[#0B4639]"
                        />
                        <span>Top header menu</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(existingNav?.showInHomeGrid)}
                          onChange={(e) => updatePlacement({ showInHomeGrid: e.target.checked })}
                          className="h-4 w-4 accent-[#0B4639]"
                        />
                        <span>Homepage guide card</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(existingNav?.showInFooter)}
                          onChange={(e) => updatePlacement({ showInFooter: e.target.checked })}
                          className="h-4 w-4 accent-[#0B4639]"
                        />
                        <span>Footer links</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(existingNav?.featured)}
                          onChange={(e) =>
                            updatePlacement({
                              featured: e.target.checked,
                              showInHomeGrid: e.target.checked ? true : existingNav?.showInHomeGrid,
                            })
                          }
                          className="h-4 w-4 accent-[#0B4639]"
                        />
                        <span>Highlight card</span>
                      </label>
                    </div>
                  </div>
                );
              })()}

              <MediaField
                label="Page top image or video (optional)"
                helperText="Upload an image/GIF or paste a Google Drive, YouTube, Vimeo, or https:// link."
                value={activePage.media ?? null}
                onChange={(nextMedia) =>
                  handleUpdatePage(selectedIndex, { media: nextMedia })
                }
              />

              <div className="rounded-xl border border-[#EED592] bg-[#FFFDF2] p-4 space-y-3">
                <label className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#7C4A00] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activePage.showDisclaimer}
                    onChange={(e) =>
                      handleUpdatePage(selectedIndex, { showDisclaimer: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#965B00]"
                  />
                  <span>Show amber safety disclaimer banner</span>
                </label>
                {activePage.showDisclaimer && (
                  <div className="space-y-3 pt-1">
                    <input
                      type="text"
                      placeholder="Disclaimer title"
                      value={activePage.disclaimerTitle}
                      onChange={(e) =>
                        handleUpdatePage(selectedIndex, { disclaimerTitle: e.target.value })
                      }
                      className={inputCls}
                    />
                    <textarea
                      rows={2}
                      placeholder="Disclaimer body"
                      value={activePage.disclaimerBody}
                      onChange={(e) =>
                        handleUpdatePage(selectedIndex, { disclaimerBody: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                )}
              </div>

              {/* Page Content Sections */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h5 className="font-serif text-[16px] font-bold text-[#122621]">
                    Page sections ({activePage.sections.length})
                  </h5>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdatePage(selectedIndex, {
                        sections: [
                          ...activePage.sections,
                          {
                            id: `sec-${Date.now()}`,
                            heading: 'New section heading',
                            body: '',
                            bullets: [],
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6E2] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#0B4639] hover:bg-[#EAF4F0]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add section</span>
                  </button>
                </div>

                {activePage.sections.map((sec, sIdx) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-[#DCE6E2] bg-white p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11.5px] font-semibold text-[#0D7A67]">
                        Section {sIdx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdatePage(selectedIndex, {
                              sections: moveArrayItem(activePage.sections, sIdx, sIdx - 1),
                            })
                          }
                          disabled={sIdx === 0}
                          aria-label="Move section up"
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCE6E2] disabled:opacity-35"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdatePage(selectedIndex, {
                              sections: moveArrayItem(activePage.sections, sIdx, sIdx + 1),
                            })
                          }
                          disabled={sIdx === activePage.sections.length - 1}
                          aria-label="Move section down"
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCE6E2] disabled:opacity-35"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdatePage(selectedIndex, {
                              sections: activePage.sections.filter((_, i) => i !== sIdx),
                            })
                          }
                          aria-label="Delete section"
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCE6E2] text-[#7D4B3B] hover:bg-[#FFF0EC]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <RichTextField
                      label="Section heading"
                      value={sec.heading}
                      onChange={(val) => {
                        const nextSecs = [...activePage.sections];
                        nextSecs[sIdx] = { ...sec, heading: val };
                        handleUpdatePage(selectedIndex, { sections: nextSecs });
                      }}
                    />
                    <RichTextField
                      label="Paragraph text (blank line between paragraphs)"
                      value={sec.body}
                      multiline
                      rows={4}
                      placeholder="Write your content here — select text to apply bold, italic, fonts, size, or colors."
                      onChange={(val) => {
                        const nextSecs = [...activePage.sections];
                        nextSecs[sIdx] = { ...sec, body: val };
                        handleUpdatePage(selectedIndex, { sections: nextSecs });
                      }}
                    />

                    <MediaField
                      label={`Section ${sIdx + 1} image or video (optional)`}
                      value={sec.media ?? null}
                      onChange={(nextMedia) => {
                        const nextSecs = [...activePage.sections];
                        nextSecs[sIdx] = { ...sec, media: nextMedia };
                        handleUpdatePage(selectedIndex, { sections: nextSecs });
                      }}
                    />

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-[#435A53]">
                          Bullet points ({sec.bullets.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextSecs = [...activePage.sections];
                            nextSecs[sIdx] = { ...sec, bullets: [...sec.bullets, ''] };
                            handleUpdatePage(selectedIndex, { sections: nextSecs });
                          }}
                          className="text-[12px] font-semibold text-[#0B4639] hover:underline"
                        >
                          + Add bullet
                        </button>
                      </div>
                      {sec.bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={bullet}
                            onChange={(e) => {
                              const nextBullets = [...sec.bullets];
                              nextBullets[bIdx] = e.target.value;
                              const nextSecs = [...activePage.sections];
                              nextSecs[sIdx] = { ...sec, bullets: nextBullets };
                              handleUpdatePage(selectedIndex, { sections: nextSecs });
                            }}
                            className={inputCls}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextSecs = [...activePage.sections];
                              nextSecs[sIdx] = {
                                ...sec,
                                bullets: sec.bullets.filter((_, i) => i !== bIdx),
                              };
                              handleUpdatePage(selectedIndex, { sections: nextSecs });
                            }}
                            aria-label="Remove bullet"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE6E2] text-[#7D4B3B] hover:bg-[#FFF0EC]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

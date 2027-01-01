import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateIVFCostEstimate, formatINR, formatRangeINR } from './costCalculator';
import { assessIvfReadiness, computeProgress, filterChecklistItems } from './checklistHelpers';
import { mergeSectionContent, validateCmsSectionPayload } from '../lib/cmsSchema';
import {
  findPublishedCustomPage,
  getHeaderNavLinks,
  makeUniquePageSlug,
  moveArrayItem,
  sanitizeNavigationTarget,
  slugifyPageId,
  upsertPagePlacement,
} from './navigationHelpers';
import {
  DEFAULT_DESIGN_SETTINGS,
  parseRichText,
  sanitizeHexColor,
  stripRichTextFormatting,
  wrapSelection,
} from './richText';
import {
  extractGoogleDriveId,
  extractVimeoId,
  extractYouTubeId,
  isGifFile,
  MAX_INLINE_IMAGE_DATA_LENGTH,
  normalizeMediaInput,
  resolveSafeMedia,
} from './mediaHelpers';

test('formatINR formats Indian lakh and thousand grouping accurately', () => {
  assert.equal(formatINR(500), '₹500');
  assert.equal(formatINR(1500), '₹1,500');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatRangeINR(95000, 135000), '₹95,000 – ₹1,35,000');
});

test('calculateIVFCostEstimate computes single cycle mid-range IVF without add-ons', () => {
  const result = calculateIVFCostEstimate({
    clinicTier: 'midrange',
    procedure: 'ivf',
    cycles: 1,
    selectedAddOnIds: [],
    includeContingencyBuffer: false,
  });
  assert.equal(result.subtotalLow, 130000);
  assert.equal(result.subtotalHigh, 195000);
  assert.equal(result.bufferLow, 0);
  assert.equal(result.totalLow, 130000);
  assert.equal(result.totalHigh, 195000);
});

test('calculateIVFCostEstimate scales cycles, includes add-ons once, and adds 15% buffer', () => {
  const result = calculateIVFCostEstimate({
    clinicTier: 'tertiary',
    procedure: 'icsi',
    cycles: 2,
    selectedAddOnIds: ['surgical-retrieval', 'freezing'],
    includeContingencyBuffer: true,
  });
  // Base 2*(160k..225k) = 320k..450k; Meds 2*(50k..85k) = 100k..170k; Add-ons = 40k..115k
  assert.equal(result.subtotalLow, 460000);
  assert.equal(result.subtotalHigh, 735000);
  assert.equal(result.bufferLow, 69000);
  assert.equal(result.bufferHigh, 110250);
  assert.equal(result.totalLow, 529000);
  assert.equal(result.totalHigh, 845250);
});

test('computeProgress clamps bounds cleanly and computes percentage', () => {
  assert.deepEqual(computeProgress(32, 8), { checked: 8, remaining: 24, percent: 25 });
  assert.deepEqual(computeProgress(32, 40), { checked: 32, remaining: 0, percent: 100 });
  assert.deepEqual(computeProgress(0, 0), { checked: 0, remaining: 0, percent: 0 });
});

test('filterChecklistItems filters by status and category', () => {
  const sample = [
    { id: '1', category: 'Lab', text: 'In-house embryologist' },
    { id: '2', category: 'Lab', text: 'Backup power' },
    { id: '3', category: 'Pricing', text: 'Written quote' },
  ];
  const checked = { '1': true };
  assert.equal(filterChecklistItems(sample, checked, 'remaining').length, 2);
  assert.equal(filterChecklistItems(sample, checked, 'checked').length, 1);
  assert.equal(filterChecklistItems(sample, checked, 'all', 'Lab').length, 2);
  assert.equal(filterChecklistItems(sample, checked, 'remaining', 'Lab').length, 1);
});

test('assessIvfReadiness guides male-first before IVF unless severe factor exists', () => {
  const evalFirst = assessIvfReadiness({
    twoSemenAnalysesDone: false,
    sawAndrologist: false,
    femaleAgeOver35: false,
    tryingMonths: 14,
    treatableCausesChecked: false,
    severeFactorOrTubal: false,
  });
  assert.equal(evalFirst.stage, 'evaluate-first');

  const severe = assessIvfReadiness({
    twoSemenAnalysesDone: false,
    sawAndrologist: false,
    femaleAgeOver35: false,
    tryingMonths: 4,
    treatableCausesChecked: false,
    severeFactorOrTubal: true,
  });
  assert.equal(severe.stage, 'ready-for-specialist');

  const ready = assessIvfReadiness({
    twoSemenAnalysesDone: true,
    sawAndrologist: true,
    femaleAgeOver35: true,
    tryingMonths: 8,
    treatableCausesChecked: true,
    severeFactorOrTubal: false,
  });
  assert.equal(ready.stage, 'ready-for-specialist');
});

test('mergeSectionContent applies valid CMS overrides and ignores empty/invalid fields', () => {
  const merged = mergeSectionContent('home', {
    heroHeadline: 'Updated editorial headline',
    heroSubtitle: '   ',
    unknownShadowField: 'ignored',
  });
  assert.equal(merged.heroHeadline, 'Updated editorial headline');
  assert.ok(merged.heroSubtitle.length > 20);
  assert.equal('unknownShadowField' in merged, false);
});

test('validateCmsSectionPayload enforces non-empty map bounds', () => {
  assert.equal(validateCmsSectionPayload('home', { heroHeadline: 'Valid' }), null);
  assert.ok(validateCmsSectionPayload('home', {}) !== null);
  assert.ok(validateCmsSectionPayload('home', []) !== null);
});

test('slugifyPageId and makeUniquePageSlug avoid reserved routes and duplicates', () => {
  assert.equal(slugifyPageId('Male Diet & Sleep!'), 'male-diet-sleep');
  assert.equal(slugifyPageId('home'), 'home-guide');
  assert.equal(slugifyPageId('   '), 'new-page');
  assert.equal(makeUniquePageSlug('faq', ['faq', 'faq-2']), 'faq-3');
});

test('moveArrayItem reorders immutably and guards out-of-bounds indices', () => {
  const original = ['a', 'b', 'c', 'd'];
  assert.deepEqual(moveArrayItem(original, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(moveArrayItem(original, 3, 1), ['a', 'd', 'b', 'c']);
  assert.deepEqual(moveArrayItem(original, -1, 2), original);
  assert.deepEqual(original, ['a', 'b', 'c', 'd']);
});

test('sanitizeNavigationTarget allows only built-in routes and safe custom page slugs', () => {
  assert.equal(sanitizeNavigationTarget('#understanding'), 'understanding');
  assert.equal(sanitizeNavigationTarget('page/diet-guide'), 'page/diet-guide');
  assert.equal(sanitizeNavigationTarget('javascript:alert(1)'), null);
  assert.equal(sanitizeNavigationTarget('https://evil.example'), null);
});

test('getHeaderNavLinks and findPublishedCustomPage filter hidden/draft items safely', () => {
  const links = getHeaderNavLinks([
    {
      id: '1',
      target: 'understanding',
      label: 'Understanding',
      showInHeader: true,
      showInFooter: true,
      showInHomeGrid: true,
      cardTitle: 'Understanding',
      cardDescription: '',
    },
    {
      id: '2',
      target: 'javascript:bad',
      label: 'Bad Link',
      showInHeader: true,
      showInFooter: true,
      showInHomeGrid: true,
      cardTitle: '',
      cardDescription: '',
    },
    {
      id: '3',
      target: 'page/faq',
      label: 'FAQ',
      showInHeader: false,
      showInFooter: true,
      showInHomeGrid: false,
      cardTitle: 'FAQ',
      cardDescription: '',
    },
  ]);
  assert.equal(links.length, 1);
  assert.equal(links[0].id, '1');

  const page = findPublishedCustomPage(
    [
      {
        id: 'draft-page',
        kicker: '',
        title: 'Draft',
        subtitle: '',
        showDisclaimer: false,
        disclaimerTitle: '',
        disclaimerBody: '',
        published: false,
        sections: [],
      },
      {
        id: 'live-page',
        kicker: '',
        title: 'Live FAQ',
        subtitle: '',
        showDisclaimer: false,
        disclaimerTitle: '',
        disclaimerBody: '',
        published: true,
        sections: [],
      },
    ],
    'page/live-page'
  );
  assert.equal(page?.title, 'Live FAQ');
  assert.equal(
    findPublishedCustomPage(
      [
        {
          id: 'draft-page',
          kicker: '',
          title: 'Draft',
          subtitle: '',
          showDisclaimer: false,
          disclaimerTitle: '',
          disclaimerBody: '',
          published: false,
          sections: [],
        },
      ],
      'page/draft-page'
    ),
    null
  );
});

test('mergeSectionContent allows empty customPages array when deleting all custom pages', () => {
  const merged = mergeSectionContent('pages', { customPages: [] });
  assert.deepEqual(merged.customPages, []);
});

test('parseRichText handles formatting tokens, nested styles, breaks, and rejects unapproved colors', () => {
  const nodes = parseRichText(
    'Hi **bold *it*** __un__ ==hl== [color:#0B4639]ok[/color] [color:#ff00ff]blocked[/color] [font:mono]code[/font] [size:lg]big[/size]\nnext'
  );
  assert.equal(nodes.find((n) => n.type === 'bold')?.children?.[1]?.type, 'italic');
  assert.ok(nodes.some((n) => n.type === 'underline'));
  assert.ok(nodes.some((n) => n.type === 'highlight'));
  assert.ok(nodes.some((n) => n.type === 'color' && n.value === '#0B4639'));
  assert.ok(!nodes.some((n) => n.type === 'color' && n.value === '#FF00FF'));
  assert.ok(nodes.some((n) => n.type === 'text' && n.text === 'blocked'));
  assert.ok(nodes.some((n) => n.type === 'font' && n.value === 'mono'));
  assert.ok(nodes.some((n) => n.type === 'size' && n.value === 'lg'));
  assert.ok(nodes.some((n) => n.type === 'break'));
});

test('stripRichTextFormatting removes tokens while keeping plain readable text', () => {
  const raw = '[font:serif][color:#C86446]**Check** *first*, __then__ ==decide==[/color][/font]';
  assert.equal(stripRichTextFormatting(raw), 'Check first, then decide');
});

test('wrapSelection wraps selected range or inserts placeholder when collapsed', () => {
  const wrapped = wrapSelection('Hello world', 6, 11, '**', '**');
  assert.equal(wrapped.value, 'Hello **world**');
  assert.equal(wrapped.nextStart, 8);
  assert.equal(wrapped.nextEnd, 13);

  const inserted = wrapSelection('Hi ', 3, 3, '*', '*', 'word');
  assert.equal(inserted.value, 'Hi *word*');
  assert.equal(inserted.nextStart, 4);
  assert.equal(inserted.nextEnd, 8);
});

test('mergeSectionContent hydrates valid global design settings safely', () => {
  const merged = mergeSectionContent('design', {
    headingFont: 'Playfair Display',
    baseFontSize: '18px',
  });
  assert.equal(merged.headingFont, 'Playfair Display');
  assert.equal(merged.baseFontSize, '18px');
  assert.equal(merged.bodyFont, DEFAULT_DESIGN_SETTINGS.bodyFont);
});

test('mediaHelpers parses YouTube, Vimeo, Google Drive, MP4, and rejects unsafe URLs', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractVimeoId('https://vimeo.com/76979871'), '76979871');
  assert.equal(
    extractGoogleDriveId('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrSt/view?usp=sharing'),
    '1AbCdEfGhIjKlMnOpQrSt'
  );

  const yt = resolveSafeMedia({ type: 'video', url: 'https://youtu.be/dQw4w9WgXcQ', caption: 'Step guide' });
  assert.equal(yt?.kind, 'iframe');
  assert.equal(yt?.src, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');

  const mp4 = resolveSafeMedia({ type: 'video', url: 'https://cdn.example.com/ivf.mp4' });
  assert.equal(mp4?.kind, 'video');

  assert.equal(resolveSafeMedia({ type: 'video', url: 'javascript:alert(1)' }), null);
  assert.equal(resolveSafeMedia({ type: 'image', url: 'data:text/html;base64,PHNjcmlwdD4=' }), null);
  assert.equal(resolveSafeMedia({ type: 'image', url: 'https://cdn.example.com/step1.png', alt: 'Step 1' })?.kind, 'image');
  assert.equal(normalizeMediaInput({ type: 'image', url: 'javascript:alert(1)' }), null);
});

test('mergeSectionContent preserves valid roadmapMedia on IVF section and drops unsafe media', () => {
  const valid = mergeSectionContent('ivf', {
    roadmapMedia: { type: 'video', url: 'https://youtu.be/dQw4w9WgXcQ', caption: 'Walkthrough' },
  });
  assert.equal(valid.roadmapMedia?.type, 'video');
  assert.equal(valid.roadmapMedia?.caption, 'Walkthrough');

  const invalid = mergeSectionContent('ivf', {
    roadmapMedia: { type: 'video', url: 'https://evil.example/embed' },
  });
  assert.equal(invalid.roadmapMedia, null);
});

test('isGifFile and resolveSafeMedia preserve animated GIF data URLs within Firestore limit', () => {
  assert.equal(isGifFile({ type: 'image/gif', name: 'steps.bin' }), true);
  assert.equal(isGifFile({ type: '', name: 'cycle-animation.GIF' }), true);
  assert.equal(isGifFile({ type: 'image/png', name: 'diagram.png' }), false);

  const tinyGif = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
  const resolved = resolveSafeMedia({ type: 'image', url: tinyGif, alt: 'Animated steps' });
  assert.equal(resolved?.kind, 'image');
  assert.equal(resolved?.src, tinyGif);

  const tooBigGif = `data:image/gif;base64,${'A'.repeat(MAX_INLINE_IMAGE_DATA_LENGTH + 10)}`;
  assert.equal(resolveSafeMedia({ type: 'image', url: tooBigGif }), null);

  const driveGif = resolveSafeMedia({
    type: 'image',
    url: 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrSt/view?usp=sharing',
    alt: 'Animated IVF steps',
  });
  assert.equal(driveGif?.kind, 'image');
  assert.equal(driveGif?.src, 'https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOpQrSt');
});

test('sanitizeHexColor allows valid 6-digit hex colors and rejects unsafe values', () => {
  assert.equal(sanitizeHexColor('#faf8f4', '#F6F9F8'), '#FAF8F4');
  assert.equal(sanitizeHexColor('url(evil)', '#F6F9F8'), '#F6F9F8');
  assert.equal(sanitizeHexColor('#fff', '#F6F9F8'), '#F6F9F8');
});

test('upsertPagePlacement creates and updates custom page menu placement cleanly', () => {
  const initial = upsertPagePlacement(
    [],
    { id: 'diet-tips', title: '**Diet** Tips', subtitle: 'Simple daily habits.' },
    { showInHeader: true }
  );
  assert.equal(initial.length, 1);
  assert.equal(initial[0].target, 'page/diet-tips');
  assert.equal(initial[0].label, 'Diet Tips');
  assert.equal(initial[0].showInHeader, true);
  assert.equal(initial[0].showInFooter, false);

  const updated = upsertPagePlacement(
    initial,
    { id: 'diet-tips', title: 'Diet Tips' },
    { showInFooter: true, showInHomeGrid: true }
  );
  assert.equal(updated.length, 1);
  assert.equal(updated[0].showInHeader, true);
  assert.equal(updated[0].showInFooter, true);
  assert.equal(updated[0].showInHomeGrid, true);
});

test('mergeSectionContent merges heroMedia and whyMedia on built-in sections safely', () => {
  const home = mergeSectionContent('home', {
    heroMedia: { type: 'image', url: 'https://cdn.example.com/hero.png', alt: 'Hero' },
    whyMedia: { type: 'video', url: 'javascript:alert(1)' },
  });
  assert.equal(home.heroMedia?.type, 'image');
  assert.equal(home.whyMedia, null);
});

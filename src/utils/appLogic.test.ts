import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateIVFCostEstimate, formatINR, formatRangeINR } from './costCalculator';
import { assessIvfReadiness, computeProgress, filterChecklistItems } from './checklistHelpers';
import { mergeSectionContent, validateCmsSectionPayload } from '../lib/cmsSchema';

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

import {
  CauseItem,
  CAUSES_LIST,
  DiagnosticStep,
  DIAGNOSTIC_STEPS,
  DOCTOR_GUIDE_LIST,
  DoctorGuide,
  POSSIBLE_TREATMENTS,
  ROUTINE_SIGNS,
  SemenParameter,
  StatHighlight,
  TreatmentOption,
  UNDERSTANDING_STATS,
  URGENT_SIGNS,
  WHO_SEMEN_PARAMETERS,
} from '../data/understandingData';
import {
  EMOTIONAL_STRATEGIES,
  IVF_ROADMAP_PHASES,
  IvfPhase,
  PAIN_COPING_ITEMS,
  PainCopingCard,
  PREP_CHECKLIST_ITEMS,
  PrepChecklistItem,
  WHEN_TO_APPROACH_LIST,
} from '../data/ivfGuideData';
import {
  ART_ACT_BASICS,
  CLINIC_CHECKLIST_32,
  ClinicChecklistItem,
  CONSULTATION_QUESTIONS,
  RED_FLAGS_LIST,
} from '../data/choosingCentreData';
import { BANGALORE_COST_TABLE, CostReferenceRow, MONEY_PITFALLS } from '../data/costsData';
import { CustomPageItem, NavLinkItem } from '../utils/navigationHelpers';
import { DEFAULT_DESIGN_SETTINGS, SiteDesignSettings } from '../utils/richText';
import { MediaItem, normalizeMediaInput } from '../utils/mediaHelpers';

export type CmsSectionId =
  | 'home'
  | 'understanding'
  | 'ivf'
  | 'choosing'
  | 'costs'
  | 'assistant'
  | 'navigation'
  | 'pages'
  | 'design';

export const ALL_CMS_SECTION_IDS: CmsSectionId[] = [
  'home',
  'understanding',
  'ivf',
  'choosing',
  'costs',
  'assistant',
  'navigation',
  'pages',
  'design',
];

export interface HomeCmsContent {
  brandName: string;
  brandSubtitle: string;
  heroKicker: string;
  heroHeadline: string;
  heroSubtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  whyKicker: string;
  whyHeadline: string;
  whyCards: { title: string; body: string }[];
  pathHeadline: string;
  pathSubtitle: string;
  ctaBannerTitle: string;
  ctaBannerSubtitle: string;
  footerTagline: string;
  footerNeutralityPledge: string;
  footerSafetyText: string;
  footerHelplineText: string;
  heroMedia: MediaItem | null;
  whyMedia: MediaItem | null;
}

export interface UnderstandingCmsContent {
  kicker: string;
  title: string;
  subtitle: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  introTitle: string;
  introParagraph1: string;
  introParagraph2: string;
  stats: StatHighlight[];
  routineSigns: string[];
  urgentSigns: string[];
  causes: CauseItem[];
  diagnosticSteps: DiagnosticStep[];
  semenParameters: SemenParameter[];
  treatments: TreatmentOption[];
  doctors: DoctorGuide[];
  heroMedia: MediaItem | null;
  introMedia: MediaItem | null;
}

export interface IvfCmsContent {
  kicker: string;
  title: string;
  subtitle: string;
  heroMedia: MediaItem | null;
  roadmapMedia: MediaItem | null;
  whenToApproach: { condition: string; detail: string }[];
  roadmapPhases: IvfPhase[];
  prepItems: PrepChecklistItem[];
  painItems: PainCopingCard[];
  emotionalStrategies: { title: string; detail: string }[];
}

export interface ChoosingCmsContent {
  kicker: string;
  title: string;
  subtitle: string;
  artActBasics: { title: string; detail: string }[];
  checklist: ClinicChecklistItem[];
  consultationQuestions: string[];
  redFlags: string[];
  heroMedia: MediaItem | null;
}

export interface CostsCmsContent {
  kicker: string;
  title: string;
  subtitle: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  costTable: CostReferenceRow[];
  moneyPitfalls: { title: string; detail: string }[];
  heroMedia: MediaItem | null;
}

export interface AssistantCmsContent {
  kicker: string;
  title: string;
  subtitle: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  starterPrompts: string[];
  privacyNote: string;
  heroMedia: MediaItem | null;
}

export interface NavigationCmsContent {
  ctaLabel: string;
  showCtaButton: boolean;
  items: NavLinkItem[];
}

export interface PagesCmsContent {
  customPages: CustomPageItem[];
}

export interface SiteContentBundle {
  home: HomeCmsContent;
  understanding: UnderstandingCmsContent;
  ivf: IvfCmsContent;
  choosing: ChoosingCmsContent;
  costs: CostsCmsContent;
  assistant: AssistantCmsContent;
  navigation: NavigationCmsContent;
  pages: PagesCmsContent;
  design: SiteDesignSettings;
}

export interface CmsSectionMeta {
  version: number;
  updatedBy?: string;
  updatedAt?: string | null;
  hasOverride: boolean;
}

export const DEFAULT_SITE_CONTENT: SiteContentBundle = {
  home: {
    brandName: 'Male Infertility First',
    brandSubtitle: 'Bangalore IVF Guide',
    heroKicker: 'Education-first · Bangalore-focused · ART Act aware',
    heroHeadline: 'Understand male infertility first. Then decide on IVF — with clarity.',
    heroSubtitle:
      'In roughly half of couples who struggle to conceive, a male factor plays a part. Yet the man’s evaluation is often skipped or left until last. This guide helps you change that order — calmly, affordably, and before any expensive commitment.',
    primaryCtaLabel: 'Start with male infertility',
    secondaryCtaLabel: 'Ask the AI assistant',
    whyKicker: 'Why male-first',
    whyHeadline: 'The evaluation that changes every later decision',
    whyCards: [
      {
        title: 'The common gap',
        body: 'Many couples spend months on the woman’s tests while the man’s evaluation waits — even though it starts with two semen analyses and a hormone panel, costs a few thousand rupees, and takes weeks, not months.',
      },
      {
        title: 'Treatable causes exist',
        body: 'Varicocele, hormonal imbalances, blockages, infections and lifestyle factors are among the causes that can sometimes be treated — and conception sometimes follows without IVF at all.',
      },
      {
        title: 'Calm before commitment',
        body: 'Knowing your baseline protects both emotional energy and savings. When IVF or ICSI genuinely is the right step, you walk into consultations ready to verify labs, pricing, and ART Act safeguards.',
      },
    ],
    pathHeadline: 'Your path through this guide',
    pathSubtitle: 'Read in order if you’re starting fresh, or jump to the section you need today.',
    ctaBannerTitle: 'Questions in your own words?',
    ctaBannerSubtitle:
      'Ask the assistant — brief, safe, judgment-free answers, with 15 free questions a day.',
    footerTagline:
      'Evidence-based, plain-language guidance for men and couples navigating male-factor infertility — so your first expensive decision is an informed one.',
    footerNeutralityPledge:
      'We inform, never rank — no clinic or doctor is endorsed, promoted or paid for.',
    footerSafetyText:
      'This site is education only. It cannot diagnose, treat or replace a clinician. Only a qualified doctor — an andrologist or urologist for male evaluation, a fertility specialist for treatment — can advise on your care.',
    footerHelplineText:
      'Emotional support in India: Tele-MANAS 14416 (24×7, free). For sudden severe pain or other emergencies, go to the nearest hospital.',
    heroMedia: null,
    whyMedia: null,
  },
  understanding: {
    kicker: 'Guide 01 · Start here',
    title: 'Understanding male infertility',
    subtitle:
      'What it actually means, what causes it, how testing works, who to see — and which problems may be treated before IVF is ever discussed.',
    disclaimerTitle: 'Educational guide — not a substitute for clinical diagnosis.',
    disclaimerBody:
      'Everything here is general information for men and couples exploring fertility care. Only a qualified clinician — an andrologist or urologist for male evaluation, a fertility specialist for treatment — can diagnose you, interpret your reports, or advise on treatment. For sudden or severe symptoms, seek urgent care at the nearest hospital.',
    introTitle: 'What it actually means',
    introParagraph1:
      'A couple is usually described as facing infertility when pregnancy hasn’t happened after about a year of regular, unprotected sex (or 6 months if the woman is 35 or older). In roughly half of these couples a male factor contributes — alone, or alongside a female factor. Male infertility is therefore a couple’s issue with a man’s half, and it is remarkably common.',
    introParagraph2:
      'The encouraging part: the male evaluation is simple, inexpensive and fast. A semen analysis needs no referral, and the results — read properly, twice — direct everything that follows.',
    stats: UNDERSTANDING_STATS,
    routineSigns: ROUTINE_SIGNS,
    urgentSigns: URGENT_SIGNS,
    causes: CAUSES_LIST,
    diagnosticSteps: DIAGNOSTIC_STEPS,
    semenParameters: WHO_SEMEN_PARAMETERS,
    treatments: POSSIBLE_TREATMENTS,
    doctors: DOCTOR_GUIDE_LIST,
    heroMedia: null,
    introMedia: null,
  },
  ivf: {
    kicker: 'Guide 02 · Roadmap & support',
    title: 'When & how of IVF',
    subtitle:
      'Know when approaching an IVF centre actually makes sense, walk through each step of a cycle, prepare calmly over 90 days, and learn practical ways to handle pain and emotions.',
    heroMedia: null,
    roadmapMedia: null,
    whenToApproach: WHEN_TO_APPROACH_LIST,
    roadmapPhases: IVF_ROADMAP_PHASES,
    prepItems: PREP_CHECKLIST_ITEMS,
    painItems: PAIN_COPING_ITEMS,
    emotionalStrategies: EMOTIONAL_STRATEGIES,
  },
  choosing: {
    kicker: 'Guide 03 · Objective vetting',
    title: 'Choosing an IVF centre',
    subtitle:
      'We inform, never rank — no clinic or doctor is endorsed here. Use the ART Act 2021 basics and 32-point checklist below to evaluate any Bangalore centre calmly on your own terms.',
    artActBasics: ART_ACT_BASICS,
    checklist: CLINIC_CHECKLIST_32,
    consultationQuestions: CONSULTATION_QUESTIONS,
    redFlags: RED_FLAGS_LIST,
    heroMedia: null,
  },
  costs: {
    kicker: 'Guide 04 · Expenses & planning',
    title: 'Costs & planning',
    subtitle:
      'Understand typical Bangalore fertility expenses in ₹ before you commit. Numbers below are illustrative planning ranges — always ask a registered centre for a written itemized quote.',
    disclaimerTitle: 'Planning ranges — not clinic quotes.',
    disclaimerBody:
      'Actual expenses vary widely with medicines required, age, lab protocols, surgical retrieval needs, and hospital tier. Use this estimator to budget calmly and spot missing items when reading quotes.',
    costTable: BANGALORE_COST_TABLE,
    moneyPitfalls: MONEY_PITFALLS,
    heroMedia: null,
  },
  assistant: {
    kicker: 'Guide 05 · Q&A Assistant',
    title: 'Ask the assistant',
    subtitle:
      'Brief, calm, plain-language answers about male infertility, tests, choosing a centre, costs in ₹, preparation, and emotional coping.',
    disclaimerTitle: 'Educational Q&A — never ranks clinics or replaces a doctor.',
    disclaimerBody:
      'Do not share full names, phone numbers, or sensitive IDs. For sudden severe testicular pain or swelling, go to an emergency room immediately. Emotional support in India: Tele-MANAS 14416 (24×7, free).',
    starterPrompts: [
      'Why are two semen analyses needed before jumping to IVF?',
      'Which doctor should a man see first — urologist, andrologist, or IVF specialist?',
      'What does a sperm concentration of 10 million/mL generally mean?',
      'What should I check in an IVF centre in Bangalore before paying?',
      'How painful is egg retrieval or TESA, and how long is recovery?',
      'What are typical IVF + ICSI expenses in Bangalore in ₹?',
    ],
    privacyNote: 'Your questions are not saved or retained after your answer is returned.',
    heroMedia: null,
  },
  navigation: {
    ctaLabel: 'Ask the Assistant',
    showCtaButton: true,
    items: [
      {
        id: 'nav-understanding',
        target: 'understanding',
        label: 'Understanding',
        showInHeader: true,
        showInFooter: true,
        showInHomeGrid: true,
        cardTitle: 'Understanding & Diagnosis',
        cardDescription: 'Causes, warning signs, tests, and which doctor to see first.',
        iconKey: 'microscope',
      },
      {
        id: 'nav-ivf',
        target: 'ivf',
        label: 'When & How of IVF',
        showInHeader: true,
        showInFooter: true,
        showInHomeGrid: true,
        cardTitle: 'When & How of IVF',
        cardDescription: 'When a centre makes sense, the roadmap, pain control and emotions.',
        iconKey: 'clipboard',
      },
      {
        id: 'nav-choosing',
        target: 'choosing',
        label: 'Choosing a Centre',
        showInHeader: true,
        showInFooter: true,
        showInHomeGrid: true,
        cardTitle: 'Choosing a Centre',
        cardDescription: 'A 32-point checklist, questions to ask, red flags, ART Act basics.',
        iconKey: 'shield',
      },
      {
        id: 'nav-costs',
        target: 'costs',
        label: 'Costs & Planning',
        showInHeader: true,
        showInFooter: true,
        showInHomeGrid: true,
        cardTitle: 'Costs & Planning',
        cardDescription: 'Typical Bangalore ranges in ₹, an estimator, and money pitfalls.',
        iconKey: 'rupee',
      },
      {
        id: 'nav-assistant',
        target: 'assistant',
        label: 'Ask the AI Assistant',
        showInHeader: false,
        showInFooter: true,
        showInHomeGrid: true,
        cardTitle: 'Ask the Assistant',
        cardDescription: '15 free questions a day, answered briefly and safely.',
        featured: true,
        iconKey: 'message',
      },
    ],
  },
  pages: {
    customPages: [],
  },
  design: DEFAULT_DESIGN_SETTINGS,
};

export function mergeSectionContent<K extends CmsSectionId>(
  sectionId: K,
  override: unknown
): SiteContentBundle[K] {
  const base = DEFAULT_SITE_CONTENT[sectionId];
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return base;
  }
  const merged = { ...base } as Record<string, unknown>;
  for (const key of Object.keys(base) as Array<keyof SiteContentBundle[K]>) {
    const k = String(key);
    const val = (override as Record<string, unknown>)[k];
    if (val === undefined || val === null) continue;
    const baseVal = (base as unknown as Record<string, unknown>)[k];
    if (k.endsWith('Media')) {
      merged[k] = normalizeMediaInput(val);
    } else if (typeof baseVal === 'string' && typeof val === 'string' && val.trim().length > 0) {
      merged[k] = val;
    } else if (typeof baseVal === 'boolean' && typeof val === 'boolean') {
      merged[k] = val;
    } else if (Array.isArray(baseVal) && Array.isArray(val)) {
      if (sectionId === 'pages' || val.length > 0) {
        merged[k] = val;
      }
    }
  }
  return merged as unknown as SiteContentBundle[K];
}

export function validateCmsSectionPayload(sectionId: CmsSectionId, payload: unknown): string | null {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return 'Content payload must be an object.';
  }
  const record = payload as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length === 0 || keys.length > 40) {
    return 'Content section must contain between 1 and 40 fields.';
  }
  const serializedSize = JSON.stringify(payload).length;
  if (serializedSize > 850000) {
    return `Section content for "${sectionId}" is too large (${Math.round(serializedSize / 1024)} KB). Please use https:// links for large images, GIFs, or videos.`;
  }
  return null;
}

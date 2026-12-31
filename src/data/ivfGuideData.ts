import type { MediaItem } from '../utils/mediaHelpers';

export interface IvfPhase {
  number: string;
  title: string;
  duration: string;
  summary: string;
  maleRole: string;
  whatToExpect: string;
  media?: MediaItem | null;
}

export interface PrepChecklistItem {
  id: string;
  group: 'Lifestyle (90 days)' | 'Documents' | 'Cycle Logistics';
  text: string;
}

export interface PainCopingCard {
  id: string;
  procedure: string;
  typicalFeel: string;
  howManaged: string;
  recoveryNote: string;
}

export const WHEN_TO_APPROACH_LIST: { condition: string; detail: string }[] = [
  {
    condition: 'Complete male evaluation is done',
    detail: 'Two semen analyses a few weeks apart, a physical exam, and hormone checks have ruled out easily reversible causes.',
  },
  {
    condition: 'Severe male factor or azoospermia',
    detail: 'Very low motile sperm counts or zero sperm in ejaculate often need specialist planning with surgical retrieval and ICSI.',
  },
  {
    condition: 'Time & age matter together',
    detail: 'No pregnancy after 12 months of trying (or 6 months if the woman is 35 or older) — do not wait another year silently.',
  },
  {
    condition: 'Female factors or repeated failed IUI',
    detail: 'Blocked fallopian tubes, severe endometriosis, low ovarian reserve, or 3–4 well-timed unsuccessful IUI cycles.',
  },
];

export const IVF_ROADMAP_PHASES: IvfPhase[] = [
  {
    number: '01',
    title: 'Baseline workup & consent',
    duration: '2–4 weeks',
    summary:
      'Both partners complete updated infectious screening, hormone baselines, ultrasound, and written ART Act consent forms before medicines start.',
    maleRole:
      'Confirm abstinence plan, review any current medicines, and store a backup frozen semen sample if travel or performance stress is a concern.',
    whatToExpect:
      'Mostly consultations, blood tests, and paperwork — ask for a written itemized cost sheet before paying an advance.',
  },
  {
    number: '02',
    title: 'Ovarian stimulation & monitoring',
    duration: '10–14 days',
    summary:
      'Daily hormone injections help multiple follicles grow together. Your partner visits the clinic every 2–4 days for quick scans and blood checks.',
    maleRole:
      'Share the mental load: help track injection times, accompany her to monitoring visits when possible, and keep household logistics calm.',
    whatToExpect:
      'Mild abdominal fullness, bloating, fatigue, and emotional sensitivity as hormone levels rise.',
  },
  {
    number: '03',
    title: 'Trigger, egg retrieval & sperm collection',
    duration: '1 day (36 hrs after trigger)',
    summary:
      'Eggs are retrieved transvaginally under short anaesthesia (usually 15–25 minutes). The male partner provides a fresh sample (or undergoes planned TESA/PESA/micro-TESE).',
    maleRole:
      'Follow the clinic’s 2–5 day abstinence window closely. Avoid fever/saunas and let the lab know immediately if collection feels difficult.',
    whatToExpect:
      'Cramping or mild spotting after retrieval for 1–2 days; mild soreness if surgical sperm retrieval is performed.',
  },
  {
    number: '04',
    title: 'Fertilization (IVF vs ICSI) & embryo growth',
    duration: '3–5 days in lab',
    summary:
      'In standard IVF, eggs and sperm meet in a dish. In ICSI (common for male-factor infertility), an embryologist places one selected sperm inside each mature egg.',
    maleRole:
      'Wait for Day 1 fertilization count and Day 3/5 blastocyst updates together. Avoid blaming yourself for numbers — biology swings naturally.',
    whatToExpect:
      'Typical drop-off between eggs retrieved, mature eggs, fertilized embryos, and Day 5 blastocysts is completely normal.',
  },
  {
    number: '05',
    title: 'Embryo transfer (fresh or frozen)',
    duration: '15–30 minutes',
    summary:
      'One (or occasionally two) selected embryos are gently placed into the uterus through a thin catheter. Many clinics now prefer a frozen transfer (FET) in the next cycle to let hormones settle.',
    maleRole:
      'Be present, handle the ride home, and know that resting normally is fine — strict bed rest is not usually required.',
    whatToExpect:
      'Usually painless or mild period-like cramp, no anaesthesia needed in most cases.',
  },
  {
    number: '06',
    title: 'Two-week wait & blood hCG test',
    duration: '10–14 days',
    summary:
      'Luteal support medicines continue until a blood beta-hCG test confirms pregnancy. Home urine tests taken too early can show false results.',
    maleRole:
      'Agree in advance on whether you will test only on lab day, protect quiet evenings, and avoid scouring online forums late at night.',
    whatToExpect:
      'This is often the hardest emotional stretch of the entire cycle — plan gentle distractions rather than waiting silently.',
  },
];

export const PREP_CHECKLIST_ITEMS: PrepChecklistItem[] = [
  {
    id: 'prep-sleep',
    group: 'Lifestyle (90 days)',
    text: 'Aim for 7–8 hours of regular sleep — sperm maturation takes roughly 74–90 days.',
  },
  {
    id: 'prep-smoke',
    group: 'Lifestyle (90 days)',
    text: 'Stop smoking, vaping, and heavy alcohol to lower sperm DNA fragmentation.',
  },
  {
    id: 'prep-heat',
    group: 'Lifestyle (90 days)',
    text: 'Avoid saunas, steam rooms, hot tubs, tight synthetic briefs, and laptops directly on the lap.',
  },
  {
    id: 'prep-meds',
    group: 'Lifestyle (90 days)',
    text: 'Review every supplement, gym steroid, hair-loss pill, or blood-pressure medicine with your doctor.',
  },
  {
    id: 'prep-docs-semen',
    group: 'Documents',
    text: 'Organize all previous semen analyses, hormone panels, and scrotal ultrasound films in one folder.',
  },
  {
    id: 'prep-docs-partner',
    group: 'Documents',
    text: 'Include partner AMH, scans, past discharge summaries, and Aadhaar/ID required for ART Act registration.',
  },
  {
    id: 'prep-docs-consent',
    group: 'Documents',
    text: 'Request blank copies of consent and pricing forms to read calmly at home before signing.',
  },
  {
    id: 'prep-abstinence',
    group: 'Cycle Logistics',
    text: 'Note the exact 2–5 day abstinence window advised by the lab (longer is not always better).',
  },
  {
    id: 'prep-backup',
    group: 'Cycle Logistics',
    text: 'Ask whether freezing a backup sperm sample ahead of retrieval day would remove stress.',
  },
  {
    id: 'prep-leave',
    group: 'Cycle Logistics',
    text: 'Plan flexible work hours on retrieval and transfer days, plus a comfortable ride home.',
  },
];

export const PAIN_COPING_ITEMS: PainCopingCard[] = [
  {
    id: 'injections',
    procedure: 'Daily hormone injections',
    typicalFeel: 'Quick pinch or mild sting at the belly or thigh site.',
    howManaged: 'Ice the spot for 30 seconds before injecting, rotate sites daily, and let refrigerated pens warm briefly.',
    recoveryNote: 'Usually settles within minutes.',
  },
  {
    id: 'egg-retrieval',
    procedure: 'Egg retrieval',
    typicalFeel: 'Performed under short anaesthesia so there is no pain during the procedure; dull period-like cramps afterward.',
    howManaged: 'Clinic-prescribed pain relief, warm compress on the abdomen, hydration with electrolytes, and quiet rest.',
    recoveryNote: 'Most return to desk work in 1–2 days. Seek urgent care for severe pain, fever, or rapid bloating.',
  },
  {
    id: 'tesa-tese',
    procedure: 'TESA / PESA / micro-TESE',
    typicalFeel: 'Local numbness or short anaesthesia during the procedure; aching or swelling for a few days after.',
    howManaged: 'Wrapped ice pack (15 min on/off), supportive cotton briefs, prescribed pain relief, and avoiding heavy lifting.',
    recoveryNote: 'Avoid gym workouts or cycling for 7–14 days or as your urologist advises.',
  },
  {
    id: 'transfer',
    procedure: 'Embryo transfer',
    typicalFeel: 'Mild discomfort from the speculum and full bladder — typically brief and gentle.',
    howManaged: 'Slow breathing through the nose and reassuring focus; rarely needs sedation.',
    recoveryNote: 'Resume gentle daily walking the same day unless advised otherwise.',
  },
];

export const EMOTIONAL_STRATEGIES: { title: string; detail: string }[] = [
  {
    title: 'Drop the blame silently',
    detail: 'Fertility is a biological equation between two bodies. Saying “we are solving this together” removes unspoken guilt that men often hide.',
  },
  {
    title: 'Set a firm family script',
    detail: 'Decide together what you will share — e.g. “We are working with doctors and will share news when we have it.” Silence from relatives protects energy.',
  },
  {
    title: 'Protect 30 minutes of non-IVF time daily',
    detail: 'Take a walk, cook, or watch something unrelated without discussing scans, money, or lab odds.',
  },
  {
    title: 'Prepare for grief and relief together',
    detail: 'A negative test feels heavy even when expected. Give yourselves a planned pause before making any new financial or medical commitment.',
  },
  {
    title: 'Speak up if distress lingers',
    detail: 'Persistent hopelessness, insomnia, or anger are signals for support, not weakness. In India, Tele-MANAS (14416) is free, confidential, and open 24×7.',
  },
];

export interface StatHighlight {
  value: string;
  label: string;
}

export interface CauseItem {
  id: string;
  title: string;
  description: string;
  iconKey:
    | 'thermometer'
    | 'pill'
    | 'microscope'
    | 'dna'
    | 'users'
    | 'flask'
    | 'flame'
    | 'shield-x';
}

export interface DiagnosticStep {
  id: string;
  title: string;
  detail: string;
}

export interface SemenParameter {
  id: string;
  label: string;
  limit: string;
  plainMeaning: string;
  belowLimitNote: string;
}

export interface TreatmentOption {
  id: string;
  title: string;
  forWhom: string;
  summary: string;
  timeline: string;
}

export interface DoctorGuide {
  id: string;
  step: string;
  title: string;
  whenToSee: string;
  whatTheyDo: string;
}

export const UNDERSTANDING_STATS: StatHighlight[] = [
  { value: '~1 in 6', label: 'couples face difficulty conceiving' },
  { value: '~50%', label: 'of cases involve a male factor' },
  { value: '₹500–1,500', label: 'typical cost of a semen analysis in Bangalore' },
];

export const ROUTINE_SIGNS: string[] = [
  'No pregnancy after 12 months of trying (6 months if the woman is 35 or older)',
  'Problems with erections, ejaculation or sexual desire',
  'Swelling, lump, pain or heaviness in the testicle or scrotum',
  'Noticeably reduced facial or body hair, or breast tissue growth',
  'Recurrent chest or respiratory infections (a possible tube-related condition)',
  'You simply want clarity before years pass by — that is reason enough',
];

export const URGENT_SIGNS: string[] = [
  'Sudden, severe testicular pain or swelling (possible torsion — go to an emergency room now)',
  'A new lump or heaviness in a testicle',
  'Blood in the semen, especially more than once',
  'Fever with burning urination or discharge',
  'Recent mumps, groin injury or pelvic/urological surgery with fertility concerns',
  'Complete inability to ejaculate',
];

export const CAUSES_LIST: CauseItem[] = [
  {
    id: 'varicocele',
    title: 'Varicocele',
    description:
      'Enlarged veins in the scrotum that raise local temperature. Present in a large share of men with fertility problems, and often correctable with a minor procedure.',
    iconKey: 'thermometer',
  },
  {
    id: 'hormonal',
    title: 'Hormonal imbalances',
    description:
      'Low testosterone signalling, high prolactin, thyroid or pituitary problems can switch down sperm production. Often treatable by the right specialist.',
    iconKey: 'pill',
  },
  {
    id: 'blockages',
    title: 'Blockages',
    description:
      'The tubes that carry sperm (vas deferens, epididymis, ejaculatory duct) can be blocked from birth, after infections, or after surgery — production may be normal but delivery is not.',
    iconKey: 'microscope',
  },
  {
    id: 'genetics',
    title: 'Sperm production & genetics',
    description:
      'Conditions such as Klinefelter syndrome, Y-chromosome microdeletions or cystic fibrosis carrier status affect production or the tubes. Genetic tests are advised in specific situations.',
    iconKey: 'dna',
  },
  {
    id: 'ejaculation',
    title: 'Ejaculation disorders',
    description:
      'Retrograde ejaculation (semen goes backward into the bladder, common with diabetes), premature or absent ejaculation change where sperm ends up — not how much is made.',
    iconKey: 'users',
  },
  {
    id: 'infections',
    title: 'Infections',
    description:
      'Past or current infections of the reproductive tract (including untreated chlamydia, mumps after puberty, prostatitis) can inflame, scar or damage production and tubes.',
    iconKey: 'flask',
  },
  {
    id: 'lifestyle',
    title: 'Lifestyle & heat',
    description:
      'Smoking, heavy alcohol, obesity, chronic heat exposure (saunas, hot baths, laptop on the lap, long driving), poor sleep and high stress all measurably affect sperm.',
    iconKey: 'flame',
  },
  {
    id: 'medicines',
    title: 'Medicines & steroids',
    description:
      'Anabolic steroids, some hair-loss and blood-pressure medicines, chemotherapy and testosterone therapy itself can suppress sperm — review your medicines with a doctor.',
    iconKey: 'shield-x',
  },
];

export const DIAGNOSTIC_STEPS: DiagnosticStep[] = [
  {
    id: 'hormone-panel',
    title: 'Hormone panel.',
    detail: 'FSH, LH, testosterone, prolactin — the chemical signals behind production.',
  },
  {
    id: 'ultrasound',
    title: 'Scrotal ultrasound.',
    detail: 'Looks for varicocele, blockages and anatomy.',
  },
  {
    id: 'post-ejac-urine',
    title: 'Post-ejaculation urine test.',
    detail: 'Catches retrograde ejaculation.',
  },
  {
    id: 'genetic-tests',
    title: 'Genetic tests when indicated.',
    detail: 'Karyotype, Y-microdeletion, CFTR — usually for very low counts or azoospermia.',
  },
  {
    id: 'physical-exam',
    title: 'Physical examination.',
    detail: 'Never skipped — a hands-on exam finds things no report shows.',
  },
];

export const WHO_SEMEN_PARAMETERS: SemenParameter[] = [
  {
    id: 'volume',
    label: 'Volume',
    limit: '≥ 1.4 mL',
    plainMeaning: 'The total amount of semen produced in one ejaculate (after 2–5 days of abstinence).',
    belowLimitNote:
      'Low volume can happen from incomplete collection, short abstinence, blocked ejaculatory ducts, or retrograde ejaculation into the bladder.',
  },
  {
    id: 'concentration',
    label: 'Sperm concentration',
    limit: '≥ 16 million per mL',
    plainMeaning: 'How many sperm cells are present in each millilitre of semen fluid.',
    belowLimitNote:
      'A lower number is called oligozoospermia; zero sperm is azoospermia. One low sample does not confirm a pattern — always repeat in a few weeks.',
  },
  {
    id: 'total-count',
    label: 'Total sperm number',
    limit: '≥ 39 million per ejaculate',
    plainMeaning: 'Volume multiplied by concentration — the total pool of sperm in the entire sample.',
    belowLimitNote:
      'Doctors weigh total sperm number alongside motility to understand overall natural or IUI chances.',
  },
  {
    id: 'total-motility',
    label: 'Total motility',
    limit: '≥ 42%',
    plainMeaning: 'Percentage of sperm showing any movement (moving forward or twitching in place).',
    belowLimitNote:
      'Lower motility can stem from varicocele, heat, smoking, infection, oxidative stress, or lab transport delays.',
  },
  {
    id: 'progressive-motility',
    label: 'Progressive motility',
    limit: '≥ 30%',
    plainMeaning: 'Percentage of sperm swimming actively forward — the ones able to reach the egg.',
    belowLimitNote:
      'Even if total count looks normal, low forward movement matters when deciding between natural trying, IUI, or IVF/ICSI.',
  },
  {
    id: 'vitality',
    label: 'Vitality',
    limit: '≥ 54%',
    plainMeaning: 'Percentage of sperm that are alive (usually checked when motility is very low).',
    belowLimitNote:
      'Alive but non-moving sperm can sometimes still fertilize an egg with ICSI, whereas dead sperm cannot.',
  },
  {
    id: 'morphology',
    label: 'Normal morphology',
    limit: '≥ 4%',
    plainMeaning: 'Percentage of sperm with a typical head, mid-piece, and tail shape under strict criteria.',
    belowLimitNote:
      'Many men are surprised that 4% is normal. Isolated low morphology rarely rules out pregnancy on its own.',
  },
];

export const POSSIBLE_TREATMENTS: TreatmentOption[] = [
  {
    id: 'lifestyle-meds',
    title: 'Lifestyle & medication review',
    forWhom: 'Mildly low count, motility, or medicine-related suppression',
    summary:
      'Stopping tobacco/heat exposure, adjusting sleep and weight, reviewing gym steroids or hair-loss drugs (like finasteride), and treating nutritional gaps.',
    timeline: '3 months (one sperm cycle)',
  },
  {
    id: 'hormonal-therapy',
    title: 'Targeted hormone treatment',
    forWhom: 'Low FSH/LH signalling, high prolactin, or thyroid imbalance',
    summary:
      'Medications that restart or balance the brain-to-testis signal. Never take testosterone shots if trying to conceive — they suppress sperm production.',
    timeline: '3–6 months with lab follow-up',
  },
  {
    id: 'infection-tx',
    title: 'Treating infections',
    forWhom: 'Confirmed reproductive tract infection or prostatitis',
    summary:
      'A prescribed course of antibiotics and anti-inflammatory care based on semen culture or urine tests, not guesswork.',
    timeline: '2–6 weeks + repeat check',
  },
  {
    id: 'varicocele-repair',
    title: 'Microsurgical varicocele repair',
    forWhom: 'Clinically palpable varicocele with abnormal semen parameters',
    summary:
      'A brief day-care procedure that ties off enlarged scrotal veins to lower local heat and improve sperm counts, motility, and DNA quality in suitable men.',
    timeline: '3–9 months to see peak effect',
  },
  {
    id: 'retrieval',
    title: 'Surgical sperm retrieval',
    forWhom: 'Obstructive or non-obstructive azoospermia',
    summary:
      'Procedures such as PESA, TESA, or micro-TESE retrieve sperm directly from the epididymis or testis so they can be used with ICSI.',
    timeline: 'Day-care procedure',
  },
  {
    id: 'iui',
    title: 'Intrauterine insemination (IUI)',
    forWhom: 'Mild male factor or ejaculatory difficulty with open tubes',
    summary:
      'Washed, concentrated motile sperm are placed directly into the uterus around ovulation. Much less invasive and lower cost than IVF when criteria fit.',
    timeline: 'Per menstrual cycle',
  },
];

export const DOCTOR_GUIDE_LIST: DoctorGuide[] = [
  {
    id: 'urologist',
    step: 'Step 1',
    title: 'Andrologist or Urologist',
    whenToSee: 'Start here whenever a semen analysis is abnormal, you notice pain/lumps, or you have hormone or erection concerns.',
    whatTheyDo: 'Performs physical exam, orders scrotal Doppler ultrasound and hormone panel, checks for varicocele, infection, blockages, or reversible drug effects.',
  },
  {
    id: 'reproductive-endo',
    step: 'Step 2',
    title: 'Reproductive Endocrinologist / IVF Specialist',
    whenToSee: 'See together with your partner once male and female evaluations are underway, or directly when severe factor / female age ≥35 applies.',
    whatTheyDo: 'Coordinates couple-level strategy (timed intercourse, IUI, IVF, or ICSI), monitors ovarian stimulation, and guides consent and lab steps.',
  },
  {
    id: 'embryologist',
    step: 'Behind the lab',
    title: 'Clinical Embryologist',
    whenToSee: 'You may not meet them first, but always ask whether the clinic has a full-time, in-house embryologist.',
    whatTheyDo: 'Performs semen prep, IVF/ICSI fertilization, embryo culture, grading, freezing, and thawing inside the lab.',
  },
  {
    id: 'counsellor',
    step: 'Support',
    title: 'Fertility Counsellor / Psychologist',
    whenToSee: 'Whenever stress, silence, shame, or decision fatigue begins affecting your sleep or relationship.',
    whatTheyDo: 'Helps couples navigate blame, family pressure, treatment breaks, and hard financial or donor decisions safely.',
  },
];

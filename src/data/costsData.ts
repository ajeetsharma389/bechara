export interface CostReferenceRow {
  item: string;
  range: string;
  notes: string;
  stage: 'Diagnosis' | 'Pre-IVF' | 'IVF Cycle' | 'Lab & Storage';
}

export const BANGALORE_COST_TABLE: CostReferenceRow[] = [
  {
    item: 'Semen analysis (WHO 6th ed. standard)',
    range: '₹500 – ₹1,500',
    notes: 'Usually done twice, 2–4 weeks apart. Use an accredited andrology lab.',
    stage: 'Diagnosis',
  },
  {
    item: 'Male hormone panel (FSH, LH, Testosterone, Prolactin)',
    range: '₹1,800 – ₹4,500',
    notes: 'Often morning fasting draw; add thyroid panel if advised.',
    stage: 'Diagnosis',
  },
  {
    item: 'Scrotal Doppler ultrasound',
    range: '₹1,500 – ₹3,500',
    notes: 'Screens for varicocele, testicular volume, and tract anatomy.',
    stage: 'Diagnosis',
  },
  {
    item: 'Sperm DNA fragmentation test (DFI)',
    range: '₹6,000 – ₹12,000',
    notes: 'Not routine for everyone — asked for specific clinical histories.',
    stage: 'Diagnosis',
  },
  {
    item: 'Microsurgical varicocele repair',
    range: '₹45,000 – ₹1,10,000',
    notes: 'Varies by hospital room tier and microsurgery setup; sometimes partly insured.',
    stage: 'Pre-IVF',
  },
  {
    item: 'IUI cycle (with monitoring)',
    range: '₹12,000 – ₹28,000',
    notes: 'Per cycle, excluding stronger stimulation injections if required.',
    stage: 'Pre-IVF',
  },
  {
    item: 'Standard IVF cycle (base procedure)',
    range: '₹95,000 – ₹1,90,000',
    notes: 'Covers monitoring, retrieval, lab work, and fresh transfer in typical Bangalore setups.',
    stage: 'IVF Cycle',
  },
  {
    item: 'ICSI cycle (base procedure)',
    range: '₹1,15,000 – ₹2,25,000',
    notes: 'Common for male-factor infertility where individual sperm is injected into each egg.',
    stage: 'IVF Cycle',
  },
  {
    item: 'Stimulation & luteal medicines',
    range: '₹35,000 – ₹85,000',
    notes: 'Biggest swing factor — depends on ovarian reserve, age, and brand choices.',
    stage: 'IVF Cycle',
  },
  {
    item: 'Surgical sperm retrieval (TESA / PESA / micro-TESE)',
    range: '₹20,000 – ₹75,000',
    notes: 'Needle aspiration sits at the lower end; micro-TESE in hospital OT sits higher.',
    stage: 'Lab & Storage',
  },
  {
    item: 'Embryo freezing (vitrification) + 1st year storage',
    range: '₹20,000 – ₹40,000',
    notes: 'Annual renewal afterward typically ₹8,000 – ₹18,000 per year.',
    stage: 'Lab & Storage',
  },
  {
    item: 'Frozen embryo transfer (FET)',
    range: '₹35,000 – ₹60,000',
    notes: 'Needed when doing a freeze-all cycle or using stored embryos later.',
    stage: 'Lab & Storage',
  },
  {
    item: 'Embryo genetic testing (PGT-A)',
    range: '₹35,000 – ₹85,000+',
    notes: 'Depends on biopsy + number of embryos tested; discuss medical indication first.',
    stage: 'Lab & Storage',
  },
];

export const MONEY_PITFALLS: { title: string; detail: string }[] = [
  {
    title: '“All-inclusive” quotes that skip injections',
    detail: 'Always verify whether stimulation injections, trigger shot, and progesterone support are inside the package or billed separately at the clinic pharmacy.',
  },
  {
    title: 'Hidden retrieval, anaesthesia, or freeze-all fees',
    detail: 'If your doctor switches to a freeze-all plan for safety, confirm whether freezing and the later FET are billed as extra rounds.',
  },
  {
    title: 'Multi-cycle refund package fine print',
    detail: 'Read exclusions carefully — age cut-offs, egg-count minimums, and donor switches often void refund guarantees or leave you paying for meds every time.',
  },
  {
    title: 'Annual cryostorage renewals',
    detail: 'Set a calendar reminder for renewal dates and ask the clinic’s exact policy before moving or disposing of stored samples.',
  },
  {
    title: 'Health insurance realities in India',
    detail: 'Most standard policies exclude IVF, though some corporate plans offer limited maternity/infertility riders and diagnostic tests or varicocele surgery may qualify partially. Confirm in writing with your TPA.',
  },
  {
    title: 'Leaving room for a 15% buffer',
    detail: 'Extra scans, dose adjustments, or an unexpected blood panel happen in real cycles. Planning a buffer reduces panic mid-treatment.',
  },
];

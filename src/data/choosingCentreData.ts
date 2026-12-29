export interface ClinicChecklistItem {
  id: string;
  category:
    | 'Registration & Doctors'
    | 'Embryology Lab'
    | 'Male-First Approach'
    | 'Pricing & Ethics'
    | 'Consent & Support';
  text: string;
}

export const ART_ACT_BASICS: { title: string; detail: string }[] = [
  {
    title: 'National Registry listing',
    detail: 'Under India’s Assisted Reproductive Technology (Regulation) Act, 2021, clinics and banks must be registered with the National ART & Surrogacy Registry.',
  },
  {
    title: 'Level 1 vs Level 2 clinic',
    detail: 'Confirm the clinic is registered as a Level 2 ART clinic if it performs IVF/ICSI, egg retrieval, and embryo freezing — not just basic IUI.',
  },
  {
    title: 'Written informed consent',
    detail: 'You must receive clear written information about risks, alternatives, success expectations, and storage duration before signing.',
  },
  {
    title: 'Age & donor rules',
    detail: 'The Act defines age limits for couples seeking ART and regulates donor privacy, screening, and gametes so records cannot be sold or misused.',
  },
];

export const CLINIC_CHECKLIST_CATEGORIES = [
  'All',
  'Registration & Doctors',
  'Embryology Lab',
  'Male-First Approach',
  'Pricing & Ethics',
  'Consent & Support',
] as const;

export const CLINIC_CHECKLIST_32: ClinicChecklistItem[] = [
  // Registration & Doctors (7)
  { id: 'c01', category: 'Registration & Doctors', text: 'Verified active ART Act 2021 registration on the National Registry (Level 2 for IVF/ICSI).' },
  { id: 'c02', category: 'Registration & Doctors', text: 'Clear medical registration numbers (KMC / NMC) displayed for the lead doctors.' },
  { id: 'c03', category: 'Registration & Doctors', text: 'You meet the actual doctor who will oversee your cycle — not only a coordinator.' },
  { id: 'c04', category: 'Registration & Doctors', text: 'Access to a qualified andrologist or urologist on-site or by structured referral.' },
  { id: 'c05', category: 'Registration & Doctors', text: '24×7 emergency contact protocol and clear hospital admission tie-up for complications.' },
  { id: 'c06', category: 'Registration & Doctors', text: 'Doctor listens calmly, answers written questions, and does not rush you out.' },
  { id: 'c07', category: 'Registration & Doctors', text: 'Backup specialist identified if your primary doctor is away on retrieval day.' },

  // Embryology Lab (7)
  { id: 'c08', category: 'Embryology Lab', text: 'Dedicated, full-time in-house clinical embryologist (not solely visiting freelancers).' },
  { id: 'c09', category: 'Embryology Lab', text: 'Positive-pressure cleanroom air filtration (HEPA / VOC filters) maintained and logged.' },
  { id: 'c10', category: 'Embryology Lab', text: 'Uninterrupted power backup (UPS + generator) specifically for incubators and cryo tanks.' },
  { id: 'c11', category: 'Embryology Lab', text: 'Alarmed temperature and liquid-nitrogen level monitoring for frozen embryos and sperm.' },
  { id: 'c12', category: 'Embryology Lab', text: 'Double-witnessing protocol (two staff check IDs) during egg/sperm/embryo handling.' },
  { id: 'c13', category: 'Embryology Lab', text: 'Written policy for embryo transfer/transport if you ever want to shift clinics later.' },
  { id: 'c14', category: 'Embryology Lab', text: 'Lab avoids pushing unnecessary add-ons without clear medical evidence.' },

  // Male-First Approach (6)
  { id: 'c15', category: 'Male-First Approach', text: 'Asks for two semen analyses a few weeks apart before recommending IVF/ICSI.' },
  { id: 'c16', category: 'Male-First Approach', text: 'Reviews or recommends a physical exam and hormone panel for abnormal sperm reports.' },
  { id: 'c17', category: 'Male-First Approach', text: 'Checks for treatable causes (varicocele, infection, lifestyle, medicines) first.' },
  { id: 'c18', category: 'Male-First Approach', text: 'Explains clearly why IUI, standard IVF, or ICSI is being suggested — with pros and cons.' },
  { id: 'c19', category: 'Male-First Approach', text: 'Offers private, clean, unhurried collection room away from busy waiting areas.' },
  { id: 'c20', category: 'Male-First Approach', text: 'Provides surgical sperm retrieval (TESA/PESA/micro-TESE) capability when indicated.' },

  // Pricing & Ethics (7)
  { id: 'c21', category: 'Pricing & Ethics', text: 'Gives an itemized written estimate covering base cycle, medicines, scans, and anaesthesia.' },
  { id: 'c22', category: 'Pricing & Ethics', text: 'Clearly states separate fees for freezing, annual storage, FET, and surgical retrieval.' },
  { id: 'c23', category: 'Pricing & Ethics', text: 'Explains what happens financially if a cycle is cancelled before retrieval or transfer.' },
  { id: 'c24', category: 'Pricing & Ethics', text: 'Never quotes “guaranteed pregnancy” or misleading 80–90% blanket success rates.' },
  { id: 'c25', category: 'Pricing & Ethics', text: 'Quotes live-birth or realistic age-specific rates rather than just biochemical positives.' },
  { id: 'c26', category: 'Pricing & Ethics', text: 'No pressure to pay an advance package on the same day as your first consultation.' },
  { id: 'c27', category: 'Pricing & Ethics', text: 'Provides proper GST-exempt/medical invoices and itemized pharmacy receipts.' },

  // Consent & Support (5)
  { id: 'c28', category: 'Consent & Support', text: 'Shares copies of all lab reports, stimulation charts, and embryo grading photos with you.' },
  { id: 'c29', category: 'Consent & Support', text: 'Explains single vs double embryo transfer risks honestly (twin pregnancy risks).' },
  { id: 'c30', category: 'Consent & Support', text: 'Offers access to trained fertility counselling before and during treatment.' },
  { id: 'c31', category: 'Consent & Support', text: 'Lets you take consent forms home to read before signing.' },
  { id: 'c32', category: 'Consent & Support', text: 'Both partners feel respected, heard, and free to seek a second opinion.' },
];

export const CONSULTATION_QUESTIONS: string[] = [
  'What is our exact ART Act Level 2 registration number so we can verify it on the National Registry?',
  'Have you reviewed the male partner’s full history and physical exam — are there treatable causes before IVF?',
  'Who will actually perform our monitoring scans, egg retrieval, and embryo transfer?',
  'Is your clinical embryologist full-time and in-house? What double-witnessing system do you use?',
  'For our specific age and sperm profile, what is a realistic live-birth probability per transfer?',
  'Please give us an itemized written estimate including injections, anaesthesia, freezing, storage, and FET.',
  'What happens to our embryos and fees if a cycle is cancelled or if we later switch clinics?',
  'Why are you recommending each extra test or add-on (such as PGT-A, ERA, or DNA fragmentation)?',
];

export const RED_FLAGS_LIST: string[] = [
  'Promising “guaranteed baby”, “100% success”, or unrealistic blanket success percentages.',
  'Pushing you straight to IVF on the first visit without repeating an abnormal semen analysis or examining the man.',
  'Refusing to share written itemized pricing, medicine lists, or copies of your own lab reports.',
  'Pressuring you to swipe a booking deposit immediately before “this week’s discount expires”.',
  'Recommending donor sperm or donor eggs abruptly without explaining diagnosis or getting a second opinion.',
  'No clarity on who owns the lab, whether an embryologist is full-time, or where samples are handled.',
  'Dismissive attitude toward your questions, pain concerns, or desire for a second opinion.',
];

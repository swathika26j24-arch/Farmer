/**
 * Official public government portals and helplines for reference.
 * Links point only to primary `.gov.in` / `.nic.in` domains or official toll-free numbers.
 */

export const NON_GOV_DISCLAIMER =
  'Kisora is an independent, non-government informational mobile application. It is NOT affiliated with, endorsed by, authorized by, or operated on behalf of the Government of India, any State Government, ministry, bank, or CSC. Always verify official rules, eligibility criteria, benefit amounts, and application deadlines directly on the official government portals listed below.';

export const PRIVACY_POINTS = [
  {
    id: 'local-only',
    icon: 'phone-portrait-outline',
    title: 'Stored locally on your device',
    description:
      'Your profile, saved schemes, document checklists, notes, reminders, and decision history stay strictly on your phone using AsyncStorage.',
  },
  {
    id: 'no-account',
    icon: 'person-remove-outline',
    title: 'No account or login required',
    description:
      'Kisora does not collect your name, Aadhaar number, land records, bank details, or phone number on any external server.',
  },
  {
    id: 'optional-perms',
    icon: 'notifications-outline',
    title: 'Optional notification permission',
    description:
      'Notification permission is requested only if you choose to enable timed reminders. Declining keeps reminders working inside the app.',
  },
  {
    id: 'full-control',
    icon: 'trash-outline',
    title: 'Full user control to delete data',
    description:
      'You can remove individual bookmarks, history entries, or reminders — or wipe all local data at any time from Settings.',
  },
  {
    id: 'external-links',
    icon: 'open-outline',
    title: 'External official portals',
    description:
      'When you tap an official government link, it opens outside Kisora in your device browser under that portal’s own privacy policy.',
  },
];

export const OFFICIAL_RESOURCES = [
  {
    id: 'kcc-helpline',
    name: 'Kisan Call Centre (Toll-Free)',
    category: 'Helpline',
    description: 'Free agricultural advisory helpline available in multiple regional languages.',
    phone: '1800-180-1551',
    url: null,
    verifiedLabel: 'Official Helpline',
  },
  {
    id: 'pm-kisan-portal',
    name: 'PM-KISAN Samman Nidhi',
    category: 'Central Portal',
    description: 'Farmer registration, e-KYC, and beneficiary payment status.',
    url: 'https://pmkisan.gov.in',
    phone: '155261',
    verifiedLabel: '.gov.in',
  },
  {
    id: 'pmfby-portal',
    name: 'PMFBY Crop Insurance',
    category: 'Central Portal',
    description: 'Crop insurance enrollment, premium calculator, and claim tracking.',
    url: 'https://pmfby.gov.in',
    phone: '14447',
    verifiedLabel: '.gov.in',
  },
  {
    id: 'myscheme-portal',
    name: 'myScheme National Portal',
    category: 'Discovery Portal',
    description: 'Central Government directory of public welfare and farmer schemes.',
    url: 'https://www.myscheme.gov.in',
    verifiedLabel: '.gov.in',
  },
  {
    id: 'enam-portal',
    name: 'e-NAM National Agriculture Market',
    category: 'Market Portal',
    description: 'Online wholesale mandi trading and live agricultural commodity prices.',
    url: 'https://www.enam.gov.in',
    phone: '1800-270-0224',
    verifiedLabel: '.gov.in',
  },
  {
    id: 'pmkusum-portal',
    name: 'PM-KUSUM (MNRE Solar Pumps)',
    category: 'Energy Portal',
    description: 'Official Ministry of New and Renewable Energy portal for solar farm pumps.',
    url: 'https://pmkusum.mnre.gov.in',
    verifiedLabel: '.gov.in',
  },
  {
    id: 'pmksy-portal',
    name: 'PMKSY Micro-Irrigation',
    category: 'Irrigation Portal',
    description: 'Information on drip/sprinkler irrigation and watershed programs.',
    url: 'https://pmksy.gov.in',
    verifiedLabel: '.gov.in',
  },
  {
    id: 'soil-health-portal',
    name: 'Soil Health Card Portal',
    category: 'Advisory Portal',
    description: 'Soil testing labs, nutrient reports, and crop-wise fertilizer guidance.',
    url: 'https://soilhealth.dac.gov.in',
    verifiedLabel: '.gov.in',
  },
  {
    id: 'tnagrisnet-portal',
    name: 'TN AgriSNet (Tamil Nadu)',
    category: 'State Portal',
    description: 'Official Tamil Nadu Department of Agriculture schemes and services.',
    url: 'https://www.tnagrisnet.tn.gov.in',
    verifiedLabel: '.gov.in',
  },
  {
    id: 'csc-locator',
    name: 'Common Service Centre (CSC) Locator',
    category: 'Assistance',
    description: 'Find your nearest government-authorized CSC center for assisted applications.',
    url: 'https://findmycsc.nic.in',
    verifiedLabel: '.nic.in',
  },
];

export const QUICK_HELP_GUIDES = [
  {
    step: 1,
    title: 'Find schemes for your farm',
    description: 'Use Home or Schemes to search and filter by category, state, benefit type, and coverage.',
    icon: 'search-outline',
  },
  {
    step: 2,
    title: 'Check potential eligibility',
    description: 'Enter your land size, state, category, and crops to see estimate-only matches and missing info.',
    icon: 'shield-checkmark-outline',
  },
  {
    step: 3,
    title: 'Compare up to 4 schemes',
    description: 'Select up to 4 schemes to compare benefits, eligibility, documents, and procedures side by side.',
    icon: 'git-compare-outline',
  },
  {
    step: 4,
    title: 'Prepare documents & apply officially',
    description: 'Track Prepared/Pending/N/A docs in Application Guide, then submit on the official .gov.in portal or CSC.',
    icon: 'checkbox-outline',
  },
];

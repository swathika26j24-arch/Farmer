export const SCHEME_CATEGORIES = [
  { id: 'all', label: 'All', icon: 'grid-outline' },
  { id: 'subsidy', label: 'Subsidy', icon: 'cash-outline' },
  { id: 'insurance', label: 'Insurance', icon: 'shield-checkmark-outline' },
  { id: 'credit', label: 'Credit', icon: 'card-outline' },
  { id: 'irrigation', label: 'Irrigation', icon: 'water-outline' },
  { id: 'equipment', label: 'Equipment', icon: 'construct-outline' },
  { id: 'training', label: 'Advisory', icon: 'school-outline' },
];

export const SCHEME_LEVELS = [
  { id: 'all', label: 'All Coverage' },
  { id: 'central', label: 'Central Govt' },
  { id: 'state', label: 'State Govt' },
];

export const BENEFIT_TYPES = [
  { id: 'all', label: 'All Benefits' },
  { id: 'cash_transfer', label: 'Direct Cash (DBT)' },
  { id: 'subsidy_pct', label: 'Cost Subsidy' },
  { id: 'insurance_cover', label: 'Risk Insurance' },
  { id: 'low_interest_credit', label: 'Low-Interest Credit' },
  { id: 'free_service', label: 'Free Service' },
  { id: 'market_access', label: 'Market Access' },
];

export const INDIAN_STATES = [
  'All India',
  'Andhra Pradesh',
  'Bihar',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
];

export const STATE_FILTER_OPTIONS = INDIAN_STATES.map((st) => ({
  id: st,
  label: st,
}));

export const FARMER_CATEGORIES = [
  { id: 'marginal', label: 'Marginal (< 2.5 acres)' },
  { id: 'small', label: 'Small (2.5–5 acres)' },
  { id: 'semi_medium', label: 'Semi-Medium (5–10 acres)' },
  { id: 'medium', label: 'Medium (10–25 acres)' },
  { id: 'large', label: 'Large (> 25 acres)' },
];

export const CROP_OPTIONS = [
  'Paddy / Rice',
  'Wheat',
  'Cotton',
  'Sugarcane',
  'Pulses',
  'Millets',
  'Vegetables',
  'Fruits / Horticulture',
  'Oilseeds',
  'Spices',
];

export const IRRIGATION_TYPES = [
  { id: 'rainfed', label: 'Rainfed' },
  { id: 'borewell', label: 'Borewell / Tube well' },
  { id: 'canal', label: 'Canal' },
  { id: 'drip', label: 'Drip / Sprinkler' },
];

export const LANGUAGE_OPTIONS = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी (Coming soon)' },
];

export const THEME_OPTIONS = [
  { id: 'system', label: 'System Default' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

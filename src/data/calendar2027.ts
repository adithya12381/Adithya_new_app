export type FixedEventType = 'poya' | 'holiday' | 'birthday';

export interface FixedEvent {
  type: FixedEventType;
  label: string;
  detail: string;
}

export type CustomDayCategory = 'anniversary' | 'date' | 'milestone' | 'note';

export interface CustomDayEntry {
  title: string;
  note: string;
  category: CustomDayCategory;
  updatedAt: number;
}

export interface CoupleProfile {
  recipientName: string;
  senderName: string;
  relationshipStartDate: string;
  birthdayTitle: string;
  birthdayLetter: string;
}

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTH_POEMS: string[] = [
  'A quiet new chapter waiting to be filled with our favorite mornings.',
  'Soft days, warm coffee, and every small reason you make me smile.',
  'Through changing seasons, my favorite place is still right beside you.',
  'New year light, laughter echoing late, and blessings on every step.',
  'Lantern glow and gentle evenings that feel peaceful just with you.',
  'Mid-year calm, long talks, and promises kept without needing words.',
  'The month the world became brighter — celebrating the day you were born.',
  'Golden afternoons and memories we will still talk about years from now.',
  'Steady hearts, quiet gratitude, and comfort in knowing we have each other.',
  'Warm lights, cozy nights, and dreams we are building one day at a time.',
  'Cooler breezes, closer hands, and appreciation for every little moment.',
  'Closing the year grateful for every laugh, photo, and song we shared.',
];

export const FIXED_EVENTS_2027: Record<string, FixedEvent> = {
  '2027-01-15': {
    type: 'holiday',
    label: 'Thai Pongal',
    detail: 'Tamil Harvest Festival · Public & Bank Holiday',
  },
  '2027-01-22': {
    type: 'poya',
    label: 'Duruthu Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-02-04': {
    type: 'holiday',
    label: 'Independence Day',
    detail: 'Sri Lanka National Day · Public, Bank & Mercantile Holiday',
  },
  '2027-02-20': {
    type: 'poya',
    label: 'Navam Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-03-06': {
    type: 'holiday',
    label: 'Mahasivarathri',
    detail: 'Mahasivarathri Day · Public & Bank Holiday',
  },
  '2027-03-10': {
    type: 'holiday',
    label: 'Eid-Ul-Fitr',
    detail: 'Ramazan Festival Day · Public & Bank Holiday',
  },
  '2027-03-22': {
    type: 'poya',
    label: 'Medin Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-03-26': {
    type: 'holiday',
    label: 'Good Friday',
    detail: 'Good Friday · Public & Bank Holiday',
  },
  '2027-04-13': {
    type: 'holiday',
    label: 'Day Before S&T New Year',
    detail: 'Day Prior to Sinhala & Tamil New Year · Public & Bank Holiday',
  },
  '2027-04-14': {
    type: 'holiday',
    label: 'Sinhala & Tamil New Year',
    detail: 'Aluth Avurudu · Public, Bank & Mercantile Holiday',
  },
  '2027-04-20': {
    type: 'poya',
    label: 'Bak Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-05-01': {
    type: 'holiday',
    label: 'May Day',
    detail: 'International Workers Day · Public, Bank & Mercantile Holiday',
  },
  '2027-05-17': {
    type: 'holiday',
    label: 'Eid-Ul-Alha',
    detail: 'Hadji Festival Day · Public & Bank Holiday',
  },
  '2027-05-19': {
    type: 'poya',
    label: 'Vesak Poya',
    detail: 'Vesak Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-05-20': {
    type: 'holiday',
    label: 'Day After Vesak Poya',
    detail: 'Day Following Vesak Full Moon · Public, Bank & Mercantile Holiday',
  },
  '2027-06-18': {
    type: 'poya',
    label: 'Poson Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-07-06': {
    type: 'birthday',
    label: 'Your Birthday',
    detail: 'July 6 · The brightest day on the 2027 calendar',
  },
  '2027-07-18': {
    type: 'poya',
    label: 'Esala Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-08-15': {
    type: 'holiday',
    label: 'Milad-Un-Nabi',
    detail: 'Holy Prophet Birthday · Public, Bank & Mercantile Holiday',
  },
  '2027-08-16': {
    type: 'poya',
    label: 'Nikini Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-09-15': {
    type: 'poya',
    label: 'Binara Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-10-15': {
    type: 'poya',
    label: 'Vap Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-10-28': {
    type: 'holiday',
    label: 'Deepavali',
    detail: 'Festival of Lights · Public & Bank Holiday',
  },
  '2027-11-13': {
    type: 'poya',
    label: 'Ill Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-12-13': {
    type: 'poya',
    label: 'Unduwap Poya',
    detail: 'Full Moon Poya Day · Public & Bank Holiday',
  },
  '2027-12-25': {
    type: 'holiday',
    label: 'Christmas Day',
    detail: 'Christmas Day · Public, Bank & Mercantile Holiday',
  },
};

export const DEFAULT_COUPLE_PROFILE: CoupleProfile = {
  recipientName: 'My Love',
  senderName: 'Yours Always',
  relationshipStartDate: '2024-07-06',
  birthdayTitle: 'Happy Birthday, My Love',
  birthdayLetter:
    'Wishing the happiest birthday to the one who brightens every ordinary day of my life. May 2027 bring you gentle mornings, endless laughter, peace of mind, and every dream your heart quietly holds. No matter the month or season, I am grateful to walk through time beside you.',
};

export const CATEGORY_LABELS: Record<CustomDayCategory, string> = {
  anniversary: 'Anniversary',
  date: 'Date Night',
  milestone: 'Milestone',
  note: 'Sweet Note',
};

export function formatDateKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function formatHumanDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

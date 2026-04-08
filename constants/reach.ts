import { Pillar } from '@/types';

// ─── REACH Color Tokens ───────────────────────────────────────────────────────

export const REACH_COLORS = {
  rest:          '#5B82B0', // Rest — calming blue
  exercise:      '#D49A3E', // Exercise — energetic amber
  attitude:      '#B06BA8', // Attitude — expressive purple
  chiropractic:  '#6A9E6E', // Chiropractic — healing green
  diet:          '#CD6B5B', // Diet — warm terracotta

  // UI Neutrals
  background:    '#F7F8FA',
  surface:       '#FFFFFF',
  border:        '#E8EAF0',
  textPrimary:   '#1A1D2E',
  textSecondary: '#6B7280',
  textMuted:     '#9CA3AF',

  // Semantic
  success:       '#34C759',
  warning:       '#FF9500',
  danger:        '#FF3B30',
  info:          '#007AFF',
} as const;

// ─── REACH Pillars Config ─────────────────────────────────────────────────────

export const REACH_PILLARS: Pillar[] = [
  {
    key:          'rest',
    label:        'Rest',
    color:        REACH_COLORS.rest,
    icon:         'moon',
    goal:         '7–9 hours of sleep',
    autoPopulate: true,
    unit:         'hrs',
  },
  {
    key:          'exercise',
    label:        'Exercise',
    color:        REACH_COLORS.exercise,
    icon:         'fitness',
    goal:         '30 min active movement',
    autoPopulate: true,
    unit:         'min',
  },
  {
    key:          'attitude',
    label:        'Attitude',
    color:        REACH_COLORS.attitude,
    icon:         'sunny',
    goal:         'Daily gratitude or mindfulness',
    autoPopulate: false,
  },
  {
    key:          'chiropractic',
    label:        'Chiropractic',
    color:        REACH_COLORS.chiropractic,
    icon:         'body',
    goal:         'Track how your body feels',
    autoPopulate: false,
    unit:         '/5',
  },
  {
    key:          'diet',
    label:        'Healthy Diet',
    color:        REACH_COLORS.diet,
    icon:         'nutrition',
    goal:         '8 glasses of water + whole foods',
    autoPopulate: false,
    unit:         'glasses',
  },
];

// ─── Pillar lookup helper ─────────────────────────────────────────────────────

export const getPillar = (key: string) =>
  REACH_PILLARS.find((p) => p.key === key);

// ─── Body Feel Emoji Scale ────────────────────────────────────────────────────

export const BODY_FEEL_SCALE = [
  { value: 1, emoji: '😣', label: 'Struggling' },
  { value: 2, emoji: '😕', label: 'Fair' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
];

// ─── Daily Affirmations ───────────────────────────────────────────────────────

export const AFFIRMATIONS = [
  'Your body is capable of healing. Trust the process.',
  'Every small step today is an investment in tomorrow\'s health.',
  'Consistency beats perfection — showing up matters.',
  'Your spine is the highway of your nervous system. Protect it.',
  'Rest is not laziness. It\'s how your body rebuilds.',
  'Movement is medicine. Even a short walk counts.',
  'What you eat today becomes how you feel tomorrow.',
  'Gratitude shifts your nervous system into healing mode.',
  'You are one adjustment away from a better day.',
  'Health is a daily practice, not a destination.',
  'Your chiropractic care is an investment in your whole-body wellness.',
  'Drink water. Move your body. Rest well. Repeat.',
  'A grateful mind heals faster than a worried one.',
  'Small hinges swing big doors. Your daily habits shape your health.',
  'You\'ve got this. One pillar at a time.',
];

export const getDailyAffirmation = (): string => {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return AFFIRMATIONS[dayOfYear % AFFIRMATIONS.length];
};

// ─── Sleep Quality Derivation ─────────────────────────────────────────────────

export const deriveSleepQuality = (
  hours: number,
  deepHours: number,
  remHours: number
): number => {
  let score = 3;
  if (hours >= 7 && hours <= 9) score++;
  if (hours >= 7.5 && hours <= 8.5) score++;
  if (deepHours >= 1.5) score++;
  if (remHours >= 1.5) score++;
  return Math.min(Math.max(Math.round(score / 1.4), 1), 5);
};

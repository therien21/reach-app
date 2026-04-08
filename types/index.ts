// ─── Database Types ─────────────────────────────────────────────────────────

export interface Practice {
  id: string;
  name: string;
  brand_color: string | null;
  tagline: string | null;
  owner_id: string;
  created_at: string;
}

export interface Patient {
  id: string;
  practice_id: string;
  user_id: string;
  full_name: string;
  date_of_birth: string | null;
  phone: string | null;
  avatar_url: string | null;
  onboarded_at: string | null;
  created_at: string;
}

export interface DeviceConnection {
  id: string;
  patient_id: string;
  device_type: 'apple_health' | 'garmin' | 'fitbit' | 'google_fit' | 'oura';
  device_name: string | null;
  last_sync: string | null;
  connected: boolean;
  created_at: string;
}

export interface ReachLog {
  id: string;
  patient_id: string;
  log_date: string; // ISO date string YYYY-MM-DD
  // Rest
  sleep_hours: number | null;
  sleep_quality: number | null; // 1-5
  sleep_bedtime: string | null; // ISO timestamp
  sleep_wake: string | null;   // ISO timestamp
  sleep_deep_hours: number | null;
  sleep_rem_hours: number | null;
  // Exercise
  active_minutes: number | null;
  steps: number | null;
  calories_burned: number | null;
  resting_hr: number | null;
  // Attitude
  attitude_done: boolean;
  attitude_note: string | null;
  // Chiropractic
  chiro_feel: number | null; // 1-5
  chiro_note: string | null;
  // Diet
  diet_score: number | null; // 1-5
  water_glasses: number | null; // 0-8
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  practice_id: string;
  patient_id: string;
  sender_type: 'practice' | 'patient';
  body: string;
  read: boolean;
  created_at: string;
}

export interface FamilyLink {
  id: string;
  primary_patient_id: string;
  linked_patient_id: string;
  relationship: string | null;
  created_at: string;
}

// ─── HealthKit / Sensor Types ────────────────────────────────────────────────

export interface SleepData {
  hours: number;
  quality: number; // derived 1-5
  bedtime: string | null;
  wakeTime: string | null;
  deepHours: number;
  remHours: number;
}

export interface ActivityData {
  activeMinutes: number;
  steps: number;
  caloriesBurned: number;
  restingHR: number | null;
}

export interface HealthKitData {
  sleep: SleepData | null;
  activity: ActivityData | null;
  lastUpdated: Date | null;
}

// ─── REACH Pillar Types ──────────────────────────────────────────────────────

export type PillarKey = 'rest' | 'exercise' | 'attitude' | 'chiropractic' | 'diet';

export interface Pillar {
  key: PillarKey;
  label: string;
  color: string;
  icon: string; // Ionicons name
  goal: string;
  autoPopulate: boolean;
  unit?: string;
}

export interface PillarProgress {
  key: PillarKey;
  completed: boolean;
  value?: number | string;
}

// ─── Dashboard Types ─────────────────────────────────────────────────────────

export interface PatientSummary {
  id: string;
  full_name: string;
  reach_score: number; // 0-5
  avg_sleep: number;
  avg_activity: number;
  last_active: string;
  status: 'on-track' | 'at-risk' | 'inactive';
}

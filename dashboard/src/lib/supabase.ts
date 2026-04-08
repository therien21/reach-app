import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL  as string
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnon)

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PatientRow {
  id: string
  user_id: string
  full_name: string
  date_of_birth: string | null
  phone: string | null
  avatar_url: string | null
  onboarded_at: string | null
  created_at: string
}

export interface ReachLogRow {
  id: string
  patient_id: string
  log_date: string
  sleep_hours: number | null
  sleep_quality: number | null
  active_minutes: number | null
  steps: number | null
  attitude_done: boolean | null
  attitude_note: string | null
  chiro_feel: number | null
  water_glasses: number | null
  diet_score: number | null
  resting_hr: number | null
}

export interface MessageRow {
  id: string
  patient_id: string
  practice_id: string
  sender_type: 'practice' | 'patient'
  body: string
  read_at: string | null
  created_at: string
}

// ─── Patients ─────────────────────────────────────────────────────────────────

export async function getPatients(practiceId: string) {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('practice_id', practiceId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as PatientRow[]
}

// ─── REACH Logs ───────────────────────────────────────────────────────────────

export async function getLogsForPatient(patientId: string, days = 7): Promise<ReachLogRow[]> {
  const since = new Date()
  since.setDate(since.getDate() - days)
  const { data, error } = await supabase
    .from('reach_logs')
    .select('*')
    .eq('patient_id', patientId)
    .gte('log_date', since.toISOString().split('T')[0])
    .order('log_date', { ascending: true })
  if (error) throw error
  return (data ?? []) as ReachLogRow[]
}

export async function getAllRecentLogs(days = 7): Promise<ReachLogRow[]> {
  const since = new Date()
  since.setDate(since.getDate() - days)
  const { data, error } = await supabase
    .from('reach_logs')
    .select('*')
    .gte('log_date', since.toISOString().split('T')[0])
    .order('log_date', { ascending: true })
  if (error) throw error
  return (data ?? []) as ReachLogRow[]
}

// ─── Messages ─────────────────────────────────────────────────────────────────

export async function getMessagesForPatient(patientId: string): Promise<MessageRow[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: true })
    .limit(100)
  if (error) throw error
  return (data ?? []) as MessageRow[]
}

export async function sendMessage(payload: {
  patient_id: string
  practice_id: string
  body: string
}) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ ...payload, sender_type: 'practice' })
    .select()
    .single()
  if (error) throw error
  return data as MessageRow
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function calcReachScore(log: Partial<ReachLogRow>): number {
  const scores: number[] = []
  if (log.sleep_hours != null)   scores.push(Math.min(log.sleep_hours / 8, 1) * 100)
  if (log.active_minutes != null) scores.push(Math.min(log.active_minutes / 30, 1) * 100)
  if (log.attitude_done != null)  scores.push(log.attitude_done ? 100 : 0)
  if (log.chiro_feel != null)     scores.push(((log.chiro_feel - 1) / 4) * 100)
  if (log.water_glasses != null)  scores.push(Math.min(log.water_glasses / 8, 1) * 100)
  if (scores.length === 0) return 0
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
}

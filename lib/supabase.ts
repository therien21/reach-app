import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[REACH] Missing Supabase env vars. Copy .env.example → .env and fill in your project credentials.'
  );
}

// Use AsyncStorage on native for auth session persistence,
// fall back to in-memory storage on web.
const storage =
  Platform.OS !== 'web'
    ? {
        getItem: (key: string) => AsyncStorage.getItem(key),
        setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
        removeItem: (key: string) => AsyncStorage.removeItem(key),
      }
    : undefined;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// ─── Auth helpers ─────────────────────────────────────────────────────────────

export const signInWithEmail = (email: string, password: string) =>
  supabase.auth.signInWithPassword({ email, password });

export const signUpWithEmail = (email: string, password: string) =>
  supabase.auth.signUp({ email, password });

export const signOut = () => supabase.auth.signOut();

export const getSession = () => supabase.auth.getSession();

export const onAuthStateChange = (
  callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]
) => supabase.auth.onAuthStateChange(callback);

// ─── Patient / Practice helpers ───────────────────────────────────────────────

export const getMyPatientProfile = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('patients')
    .select('*, practices(name, brand_color, tagline)')
    .eq('user_id', user.id)
    .single();

  if (error) {
    console.error('[Supabase] getMyPatientProfile:', error.message);
    return null;
  }
  return data;
};

// ─── REACH Log helpers ────────────────────────────────────────────────────────

export const getTodayLog = async (patientId: string) => {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('reach_logs')
    .select('*')
    .eq('patient_id', patientId)
    .eq('log_date', today)
    .maybeSingle();

  if (error) {
    console.error('[Supabase] getTodayLog:', error.message);
    return null;
  }
  return data;
};

export const upsertTodayLog = async (
  patientId: string,
  fields: Partial<Record<string, unknown>>
) => {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('reach_logs')
    .upsert(
      { patient_id: patientId, log_date: today, ...fields },
      { onConflict: 'patient_id,log_date' }
    )
    .select()
    .single();

  if (error) {
    console.error('[Supabase] upsertTodayLog:', error.message);
    return null;
  }
  return data;
};

export const getLogsForDays = async (patientId: string, days = 7) => {
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  const fromStr = from.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('reach_logs')
    .select('*')
    .eq('patient_id', patientId)
    .gte('log_date', fromStr)
    .order('log_date', { ascending: true });

  if (error) {
    console.error('[Supabase] getLogsForDays:', error.message);
    return [];
  }
  return data ?? [];
};

// ─── Messages helpers ─────────────────────────────────────────────────────────

export const getMessages = async (patientId: string) => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error('[Supabase] getMessages:', error.message);
    return [];
  }
  return data ?? [];
};

export const markMessageRead = async (messageId: string) => {
  await supabase.from('messages').update({ read: true }).eq('id', messageId);
};

/**
 * Home Screen — Today's REACH Dashboard
 *
 * Shows:
 *  - Greeting header with streak
 *  - REACH Ring with completion count
 *  - Auto-populated: Sleep card + Exercise card (side by side)
 *  - Manual check-ins: Attitude, Chiropractic, Healthy Diet
 *  - Daily affirmation
 *
 * All interactions auto-save to Supabase via upsertTodayLog.
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import { REACH_COLORS, REACH_PILLARS } from '@/constants/reach';
import { useHealthKit } from '@/hooks/useHealthKit';
import { getMyPatientProfile, getTodayLog, upsertTodayLog } from '@/lib/supabase';

import { REACHRing }      from '@/components/REACHRing';
import { SleepCard }      from '@/components/SleepCard';
import { ExerciseCard }   from '@/components/ExerciseCard';
import { AttitudeCard }   from '@/components/AttitudeCard';
import { ChiroCard }      from '@/components/ChiroCard';
import { DietCard }       from '@/components/DietCard';
import { AffirmationCard } from '@/components/AffirmationCard';
import type { PillarKey, ReachLog } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PatientInfo {
  id:          string;
  full_name:   string;
  practice_id: string;
  practices?:  { name: string; brand_color: string; tagline: string } | null;
}

// ─── Greeting ─────────────────────────────────────────────────────────────────

const getGreeting = (name: string): string => {
  const hour = new Date().getHours();
  const first = name.split(' ')[0];
  if (hour < 12) return `Good morning, ${first} 🌅`;
  if (hour < 17) return `Good afternoon, ${first} ☀️`;
  return `Good evening, ${first} 🌙`;
};

const formatDate = (): string =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

// ─── Component ────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const healthKit = useHealthKit();

  const [patient,       setPatient]       = useState<PatientInfo | null>(null);
  const [log,           setLog]           = useState<Partial<ReachLog> | null>(null);
  const [loadingData,   setLoadingData]   = useState(true);
  const [refreshing,    setRefreshing]    = useState(false);

  // Manual check-in state
  const [attitudeDone, setAttitudeDone] = useState(false);
  const [attitudeNote, setAttitudeNote] = useState('');
  const [chiroFeel,    setChiroFeel]    = useState<number | null>(null);
  const [chiroNote,    setChiroNote]    = useState('');
  const [dietScore,    setDietScore]    = useState<number | null>(null);
  const [waterGlasses, setWaterGlasses] = useState(0);

  // Autosave debounce
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Load patient + today's log ──────────────────────────────────────────

  const loadData = useCallback(async () => {
    try {
      const p = await getMyPatientProfile();
      if (!p) return;
      setPatient(p);

      const todayLog = await getTodayLog(p.id);
      if (todayLog) {
        setLog(todayLog);
        setAttitudeDone(todayLog.attitude_done ?? false);
        setAttitudeNote(todayLog.attitude_note ?? '');
        setChiroFeel(todayLog.chiro_feel ?? null);
        setChiroNote(todayLog.chiro_note ?? '');
        setDietScore(todayLog.diet_score ?? null);
        setWaterGlasses(todayLog.water_glasses ?? 0);
      }
    } catch (error) {
      console.error('[Home] loadData:', error);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // ─── Auto-sync HealthKit data to Supabase ────────────────────────────────

  useEffect(() => {
    if (!patient || !healthKit.sleep || !healthKit.activity) return;

    const syncHealthData = async () => {
      await upsertTodayLog(patient.id, {
        sleep_hours:      healthKit.sleep!.hours,
        sleep_quality:    healthKit.sleep!.quality,
        sleep_bedtime:    healthKit.sleep!.bedtime,
        sleep_wake:       healthKit.sleep!.wakeTime,
        sleep_deep_hours: healthKit.sleep!.deepHours,
        sleep_rem_hours:  healthKit.sleep!.remHours,
        active_minutes:   healthKit.activity!.activeMinutes,
        steps:            healthKit.activity!.steps,
        calories_burned:  healthKit.activity!.caloriesBurned,
        resting_hr:       healthKit.activity!.restingHR,
      });
    };

    syncHealthData();
  }, [patient, healthKit.sleep, healthKit.activity]);

  // ─── Debounced autosave for manual fields ────────────────────────────────

  const scheduleAutosave = useCallback(
    (fields: Record<string, unknown>) => {
      if (!patient) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        await upsertTodayLog(patient.id, fields);
      }, 800);
    },
    [patient]
  );

  const handleAttitudeToggle = (done: boolean) => {
    setAttitudeDone(done);
    scheduleAutosave({ attitude_done: done, attitude_note: attitudeNote });
  };

  const handleAttitudeNote = (note: string) => {
    setAttitudeNote(note);
    scheduleAutosave({ attitude_done: attitudeDone, attitude_note: note });
  };

  const handleChiroFeel = (val: number) => {
    setChiroFeel(val);
    scheduleAutosave({ chiro_feel: val, chiro_note: chiroNote });
  };

  const handleChiroNote = (note: string) => {
    setChiroNote(note);
    scheduleAutosave({ chiro_feel: chiroFeel, chiro_note: note });
  };

  const handleDietScore = (score: number) => {
    setDietScore(score);
    scheduleAutosave({ diet_score: score, water_glasses: waterGlasses });
  };

  const handleWater = (glasses: number) => {
    setWaterGlasses(glasses);
    scheduleAutosave({ diet_score: dietScore, water_glasses: glasses });
  };

  // ─── Compute completed pillars ───────────────────────────────────────────

  const completedPillars = new Set<PillarKey>();
  if ((healthKit.sleep?.hours ?? 0) >= 7)              completedPillars.add('rest');
  if ((healthKit.activity?.activeMinutes ?? 0) >= 30)  completedPillars.add('exercise');
  if (attitudeDone)                                    completedPillars.add('attitude');
  if (chiroFeel !== null)                              completedPillars.add('chiropractic');
  if ((waterGlasses >= 6) || dietScore !== null)       completedPillars.add('diet');

  // ─── Pull to refresh ────────────────────────────────────────────────────

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadData(), healthKit.refresh()]);
    setRefreshing(false);
  }, [loadData, healthKit.refresh]);

  // ─── Render ─────────────────────────────────────────────────────────────

  if (loadingData) {
    return (
      <SafeAreaView style={[styles.container, styles.loadingCenter]}>
        <ActivityIndicator size="large" color={REACH_COLORS.chiropractic} />
        <Text style={styles.loadingText}>Loading your wellness data…</Text>
      </SafeAreaView>
    );
  }

  if (!patient) {
    return (
      <SafeAreaView style={[styles.container, styles.loadingCenter]}>
        <Text style={styles.errorText}>
          Your patient profile hasn't been set up yet.{'\n'}
          Please contact your chiropractic office.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={REACH_COLORS.chiropractic}
          />
        }
      >
        {/* ── Header ─────────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{getGreeting(patient.full_name)}</Text>
            <Text style={styles.dateText}>{formatDate()}</Text>
          </View>
          <View style={styles.streakBadge}>
            <Ionicons name="flame" size={16} color="#FF6B35" />
            <Text style={styles.streakText}>
              {(log as any)?.streak ?? '—'}
            </Text>
          </View>
        </View>

        {/* ── Practice banner (if branded) ────────────────────────────── */}
        {patient.practices?.tagline && (
          <View style={[styles.practiceBanner, {
            backgroundColor: (patient.practices.brand_color ?? REACH_COLORS.chiropractic) + '15'
          }]}>
            <Text style={[styles.practiceTagline, {
              color: patient.practices.brand_color ?? REACH_COLORS.chiropractic
            }]}>
              {patient.practices.tagline}
            </Text>
          </View>
        )}

        {/* ── REACH Ring Card ──────────────────────────────────────────── */}
        <View style={styles.ringCard}>
          <REACHRing completed={completedPillars} size={160} />
          <View style={styles.ringInfo}>
            <Text style={styles.ringTitle}>
              {completedPillars.size === 5
                ? '🎉 Full REACH today!'
                : `${completedPillars.size} of 5 pillars complete`}
            </Text>
            <Text style={styles.ringSubtitle}>
              {REACH_PILLARS
                .filter((p) => !completedPillars.has(p.key))
                .map((p) => p.label)
                .join(', ')}
              {completedPillars.size < 5 ? ' remaining' : ''}
            </Text>
            {/* Pillar dot indicators */}
            <View style={styles.pillarDots}>
              {REACH_PILLARS.map((p) => (
                <View
                  key={p.key}
                  style={[
                    styles.pillarDot,
                    {
                      backgroundColor: completedPillars.has(p.key)
                        ? p.color
                        : REACH_COLORS.border,
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        </View>

        {/* ── Auto-populated cards (side by side) ─────────────────────── */}
        <View style={styles.row}>
          <SleepCard
            today={healthKit.sleep}
            history={healthKit.sleepHistory}
            loading={healthKit.isLoading}
          />
          <ExerciseCard
            today={healthKit.activity}
            history={healthKit.activityHistory}
            loading={healthKit.isLoading}
          />
        </View>

        {!healthKit.isAvailable && (
          <View style={styles.healthKitNote}>
            <Ionicons name="information-circle-outline" size={14} color={REACH_COLORS.textMuted} />
            <Text style={styles.healthKitNoteText}>
              Sleep & exercise auto-fill from Apple Health on iPhone.
            </Text>
          </View>
        )}

        {/* ── Section label ────────────────────────────────────────────── */}
        <Text style={styles.sectionLabel}>Manual Check-ins</Text>

        {/* ── Attitude ────────────────────────────────────────────────── */}
        <AttitudeCard
          done={attitudeDone}
          note={attitudeNote}
          onToggle={handleAttitudeToggle}
          onNote={handleAttitudeNote}
        />

        {/* ── Chiropractic ─────────────────────────────────────────────── */}
        <ChiroCard
          value={chiroFeel}
          note={chiroNote}
          onChange={handleChiroFeel}
          onNote={handleChiroNote}
        />

        {/* ── Diet ────────────────────────────────────────────────────── */}
        <DietCard
          waterGlasses={waterGlasses}
          dietScore={dietScore}
          onWater={handleWater}
          onDietScore={handleDietScore}
        />

        {/* ── Affirmation ──────────────────────────────────────────────── */}
        <AffirmationCard />

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: REACH_COLORS.background },
  loadingCenter: { justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText:   { fontSize: 14, color: REACH_COLORS.textSecondary },
  errorText:     { fontSize: 15, color: REACH_COLORS.textSecondary, textAlign: 'center', paddingHorizontal: 32, lineHeight: 22 },

  scroll: { paddingHorizontal: 16, paddingTop: 12, gap: 14 },

  // Header
  header:      { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  headerLeft:  { flex: 1 },
  greeting:    { fontSize: 22, fontWeight: '800', color: REACH_COLORS.textPrimary, lineHeight: 28 },
  dateText:    { fontSize: 13, color: REACH_COLORS.textSecondary, marginTop: 2 },
  streakBadge: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             4,
    backgroundColor: '#FF6B3515',
    paddingHorizontal: 10,
    paddingVertical:   6,
    borderRadius:    20,
  },
  streakText:  { fontSize: 13, fontWeight: '700', color: '#FF6B35' },

  practiceBanner: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  practiceTagline: { fontSize: 13, fontWeight: '600', fontStyle: 'italic' },

  // Ring card
  ringCard: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    20,
    padding:         20,
    flexDirection:   'row',
    alignItems:      'center',
    gap:             20,
    shadowColor:     '#000',
    shadowOpacity:   0.06,
    shadowRadius:    12,
    shadowOffset:    { width: 0, height: 3 },
    elevation:       3,
  },
  ringInfo:    { flex: 1 },
  ringTitle:   { fontSize: 16, fontWeight: '800', color: REACH_COLORS.textPrimary, marginBottom: 4 },
  ringSubtitle: { fontSize: 12, color: REACH_COLORS.textSecondary, lineHeight: 16, marginBottom: 10 },
  pillarDots:  { flexDirection: 'row', gap: 6 },
  pillarDot:   { width: 10, height: 10, borderRadius: 5 },

  // Side-by-side cards
  row: { flexDirection: 'row', gap: 12 },

  // HealthKit note
  healthKitNote: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           6,
  },
  healthKitNoteText: { fontSize: 12, color: REACH_COLORS.textMuted },

  sectionLabel: {
    fontSize:   13,
    fontWeight: '700',
    color:      REACH_COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  bottomPad: { height: 20 },
});

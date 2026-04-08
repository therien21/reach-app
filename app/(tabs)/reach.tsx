/**
 * REACH Plan Screen — All 5 pillars with progress, goals, and task details
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { REACH_COLORS, REACH_PILLARS } from '@/constants/reach';
import { getMyPatientProfile, getTodayLog, getLogsForDays } from '@/lib/supabase';
import type { PillarKey } from '@/types';

// ─── Pillar detail content ─────────────────────────────────────────────────

const PILLAR_DETAILS: Record<PillarKey, {
  why: string;
  tasks: string[];
  tip: string;
}> = {
  rest: {
    why: 'Quality sleep is when your spine and nervous system recover. Poor rest amplifies pain sensitivity and slows healing.',
    tasks: [
      'Aim for 7–9 hours each night',
      'Keep a consistent bed/wake time',
      'Avoid screens 60 min before bed',
      'Sleep on a supportive mattress',
    ],
    tip: 'Try sleeping on your back or side — never on your stomach, which strains the neck.',
  },
  exercise: {
    why: 'Regular movement supports spinal health, improves circulation, and reduces inflammation — a core pillar of chiropractic care.',
    tasks: [
      '30+ minutes of movement daily',
      'Include stretching & mobility work',
      'Core strengthening exercises',
      'Low-impact cardio (walk, swim, bike)',
    ],
    tip: 'Your chiropractor can recommend specific exercises tailored to your condition.',
  },
  attitude: {
    why: 'A positive mindset reduces cortisol, which can cause inflammation. Gratitude practices have measurable effects on nervous system health.',
    tasks: [
      'Daily gratitude — name 3 things you\'re thankful for',
      '5 min of deep breathing or meditation',
      'Positive affirmation review',
      'Limit negative media consumption',
    ],
    tip: 'Even 2 minutes of mindful breathing activates the parasympathetic nervous system — your "rest and digest" state.',
  },
  chiropractic: {
    why: 'Regular adjustments maintain spinal alignment, reduce nerve interference, and support whole-body function — not just pain relief.',
    tasks: [
      'Keep all scheduled appointments',
      'Track how your body feels daily',
      'Note specific symptoms for your chiropractor',
      'Follow home care recommendations',
    ],
    tip: 'The more data you track, the better your chiropractor can tailor your care plan.',
  },
  diet: {
    why: 'Anti-inflammatory nutrition supports disc health, reduces pain, and gives your body the building blocks for healing.',
    tasks: [
      '8 glasses of water daily',
      'Prioritize anti-inflammatory foods (omega-3s, greens, berries)',
      'Reduce processed foods and sugar',
      'Consider a magnesium-rich diet for muscle health',
    ],
    tip: 'Staying hydrated keeps your spinal discs properly hydrated — they\'re 80% water!',
  },
};

// ─── Progress bar ─────────────────────────────────────────────────────────

const ProgressBar: React.FC<{ value: number; color: string }> = ({ value, color }) => (
  <View style={pgStyles.track}>
    <View style={[pgStyles.fill, { width: `${value * 100}%`, backgroundColor: color }]} />
  </View>
);

const pgStyles = StyleSheet.create({
  track: { height: 6, borderRadius: 3, backgroundColor: REACH_COLORS.border, overflow: 'hidden' },
  fill:  { height: '100%', borderRadius: 3 },
});

// ─── Pillar Card ──────────────────────────────────────────────────────────

const PillarCard: React.FC<{
  pillarKey: PillarKey;
  progress:  number;      // 0–1
  weekAvg:   number;      // 0–1
  completed: boolean;
}> = ({ pillarKey, progress, weekAvg, completed }) => {
  const [expanded, setExpanded] = useState(false);
  const pillar  = REACH_PILLARS.find((p) => p.key === pillarKey)!;
  const details = PILLAR_DETAILS[pillarKey];
  const letter  = pillar.label[0];

  return (
    <TouchableOpacity
      style={[styles.pillarCard, { borderLeftColor: pillar.color }]}
      onPress={() => setExpanded((e) => !e)}
      activeOpacity={0.85}
    >
      {/* Header row */}
      <View style={styles.pillarHeader}>
        <View style={[styles.pillarLetter, { backgroundColor: pillar.color }]}>
          <Text style={styles.pillarLetterText}>{letter}</Text>
        </View>
        <View style={styles.pillarInfo}>
          <View style={styles.pillarTitleRow}>
            <Text style={styles.pillarTitle}>{pillar.label}</Text>
            {completed && <Ionicons name="checkmark-circle" size={16} color={REACH_COLORS.success} />}
          </View>
          <Text style={styles.pillarGoal}>{pillar.goal}</Text>
          <View style={styles.progressWrap}>
            <ProgressBar value={progress} color={pillar.color} />
          </View>
          <View style={styles.statsRow}>
            <Text style={styles.statLabel}>Today: {Math.round(progress * 100)}%</Text>
            <Text style={styles.statLabel}>7-day avg: {Math.round(weekAvg * 100)}%</Text>
          </View>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={REACH_COLORS.textMuted}
        />
      </View>

      {/* Expanded detail */}
      {expanded && (
        <View style={styles.pillarDetail}>
          <Text style={styles.detailWhy}>{details.why}</Text>

          <Text style={styles.detailSectionTitle}>Your Daily Tasks</Text>
          {details.tasks.map((task, i) => (
            <View key={i} style={styles.taskRow}>
              <View style={[styles.taskDot, { backgroundColor: pillar.color }]} />
              <Text style={styles.taskText}>{task}</Text>
            </View>
          ))}

          <View style={[styles.tipBox, { backgroundColor: pillar.color + '12', borderColor: pillar.color + '40' }]}>
            <Ionicons name="bulb-outline" size={14} color={pillar.color} />
            <Text style={[styles.tipText, { color: pillar.color }]}>{details.tip}</Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────

export default function REACHPlanScreen() {
  const [patient,     setPatient]     = useState<any>(null);
  const [todayLog,    setTodayLog]    = useState<any>(null);
  const [weekLogs,    setWeekLogs]    = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      const load = async () => {
        setLoading(true);
        const p = await getMyPatientProfile();
        if (!p) { setLoading(false); return; }
        setPatient(p);
        const [today, week] = await Promise.all([
          getTodayLog(p.id),
          getLogsForDays(p.id, 7),
        ]);
        setTodayLog(today);
        setWeekLogs(week);
        setLoading(false);
      };
      load();
    }, [])
  );

  // ─── Compute pillar progress ──────────────────────────────────────────

  const getPillarProgress = (key: PillarKey, log: any): number => {
    if (!log) return 0;
    switch (key) {
      case 'rest':          return Math.min((log.sleep_hours ?? 0) / 8, 1);
      case 'exercise':      return Math.min((log.active_minutes ?? 0) / 30, 1);
      case 'attitude':      return log.attitude_done ? 1 : 0;
      case 'chiropractic':  return log.chiro_feel ? log.chiro_feel / 5 : 0;
      case 'diet': {
        const waterPct = Math.min((log.water_glasses ?? 0) / 8, 1);
        const dietPct  = log.diet_score ? log.diet_score / 5 : 0;
        return (waterPct + dietPct) / 2;
      }
      default: return 0;
    }
  };

  const getWeekAvg = (key: PillarKey): number => {
    if (weekLogs.length === 0) return 0;
    const sum = weekLogs.reduce((acc, log) => acc + getPillarProgress(key, log), 0);
    return sum / weekLogs.length;
  };

  const totalREACHScore = (
    REACH_PILLARS.reduce((sum, p) => sum + getPillarProgress(p.key, todayLog), 0) / 5
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={REACH_COLORS.chiropractic} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={styles.screenTitle}>Your REACH Plan</Text>
        <Text style={styles.screenSubtitle}>
          Five pillars to whole-body wellness — tracked daily, powered by your chiropractor.
        </Text>

        {/* Overall score */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabelText}>Today's REACH Score</Text>
          <Text style={styles.scoreNumber}>{Math.round(totalREACHScore * 100)}%</Text>
          <View style={styles.scoreBarWrap}>
            <View style={styles.scoreBarTrack}>
              {REACH_PILLARS.map((p, i) => (
                <View
                  key={p.key}
                  style={{
                    flex:            1,
                    height:          8,
                    backgroundColor: getPillarProgress(p.key, todayLog) > 0 ? p.color : REACH_COLORS.border,
                    borderRadius:    4,
                    marginHorizontal: 1,
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Pillar cards */}
        {REACH_PILLARS.map((p) => (
          <PillarCard
            key={p.key}
            pillarKey={p.key}
            progress={getPillarProgress(p.key, todayLog)}
            weekAvg={getWeekAvg(p.key)}
            completed={getPillarProgress(p.key, todayLog) >= 1}
          />
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: REACH_COLORS.background },
  center:    { justifyContent: 'center', alignItems: 'center' },
  scroll:    { paddingHorizontal: 16, paddingTop: 12, gap: 14 },

  screenTitle:    { fontSize: 26, fontWeight: '800', color: REACH_COLORS.textPrimary },
  screenSubtitle: { fontSize: 14, color: REACH_COLORS.textSecondary, lineHeight: 20, marginTop: -6 },

  scoreCard: {
    backgroundColor: REACH_COLORS.textPrimary,
    borderRadius:    20,
    padding:         20,
    alignItems:      'center',
  },
  scoreLabelText: { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  scoreNumber:    { fontSize: 48, fontWeight: '900', color: '#fff', marginVertical: 4 },
  scoreBarWrap:   { width: '100%', marginTop: 8 },
  scoreBarTrack:  { flexDirection: 'row', gap: 4 },

  pillarCard: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    16,
    padding:         16,
    borderLeftWidth: 4,
    shadowColor:     '#000',
    shadowOpacity:   0.04,
    shadowRadius:    8,
    shadowOffset:    { width: 0, height: 2 },
    elevation:       2,
  },
  pillarHeader:   { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  pillarLetter:   { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  pillarLetterText: { fontSize: 18, fontWeight: '800', color: '#fff' },
  pillarInfo:     { flex: 1, gap: 4 },
  pillarTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillarTitle:    { fontSize: 16, fontWeight: '700', color: REACH_COLORS.textPrimary },
  pillarGoal:     { fontSize: 12, color: REACH_COLORS.textSecondary },
  progressWrap:   { marginTop: 6 },
  statsRow:       { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  statLabel:      { fontSize: 11, color: REACH_COLORS.textMuted },

  pillarDetail: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: REACH_COLORS.border, gap: 10 },
  detailWhy:    { fontSize: 13, color: REACH_COLORS.textSecondary, lineHeight: 20 },
  detailSectionTitle: { fontSize: 12, fontWeight: '700', color: REACH_COLORS.textPrimary, textTransform: 'uppercase', letterSpacing: 0.5 },
  taskRow:      { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  taskDot:      { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  taskText:     { flex: 1, fontSize: 13, color: REACH_COLORS.textSecondary, lineHeight: 20 },
  tipBox:       { flexDirection: 'row', gap: 8, padding: 12, borderRadius: 10, borderWidth: 1, alignItems: 'flex-start' },
  tipText:      { flex: 1, fontSize: 13, fontStyle: 'italic', lineHeight: 18 },
});

import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { REACH_COLORS, REACH_PILLARS } from '@/constants/reach';
import { MiniBarChart } from './MiniBarChart';
import type { ActivityData } from '@/types';

const EXERCISE = REACH_PILLARS.find((p) => p.key === 'exercise')!;

interface Props {
  today:   ActivityData | null;
  history: (ActivityData | null)[];
  loading?: boolean;
}

const getLast7Labels = (): string[] => {
  const days = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const labels: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    labels.push(days[d.getDay()]);
  }
  return labels;
};

export const ExerciseCard: React.FC<Props> = ({ today, history, loading }) => {
  const histValues = history.map((d) => d?.activeMinutes ?? null);
  const labels     = getLast7Labels();
  const goalMet    = (today?.activeMinutes ?? 0) >= 30;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: EXERCISE.color + '20' }]}>
          <Ionicons name="fitness" size={16} color={EXERCISE.color} />
        </View>
        <Text style={styles.title}>Exercise</Text>
        {loading && <ActivityIndicator size="small" color={EXERCISE.color} style={{ marginLeft: 'auto' }} />}
      </View>

      {today ? (
        <>
          <View style={styles.mainStat}>
            <Text style={[styles.bigNumber, { color: EXERCISE.color }]}>
              {today.activeMinutes}
            </Text>
            <Text style={styles.unit}>min</Text>
            {goalMet && (
              <Ionicons name="checkmark-circle" size={16} color={REACH_COLORS.success} style={{ marginLeft: 4 }} />
            )}
          </View>

          <View style={styles.subRow}>
            <Ionicons name="footsteps" size={12} color={REACH_COLORS.textMuted} />
            <Text style={styles.subText}>
              {today.steps.toLocaleString()} steps
            </Text>
          </View>

          {today.restingHR && (
            <View style={styles.subRow}>
              <Ionicons name="heart" size={12} color={REACH_COLORS.danger} />
              <Text style={styles.subText}>{today.restingHR} bpm resting</Text>
            </View>
          )}
        </>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            {loading ? 'Reading HealthKit…' : 'No activity yet'}
          </Text>
        </View>
      )}

      {histValues.length > 0 && (
        <View style={styles.chartWrap}>
          <MiniBarChart
            values={histValues}
            color={EXERCISE.color}
            maxValue={60}
            height={32}
            showLabels
            labels={labels}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    16,
    padding:         14,
    flex:            1,
    shadowColor:     '#000',
    shadowOpacity:   0.05,
    shadowRadius:    8,
    shadowOffset:    { width: 0, height: 2 },
    elevation:       2,
  },
  header:    { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  iconBadge: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  title:     { fontSize: 13, fontWeight: '700', color: REACH_COLORS.textPrimary },
  mainStat:  { flexDirection: 'row', alignItems: 'baseline', gap: 3, marginBottom: 6 },
  bigNumber: { fontSize: 28, fontWeight: '800' },
  unit:      { fontSize: 12, color: REACH_COLORS.textSecondary, fontWeight: '600' },
  subRow:    { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 },
  subText:   { fontSize: 11, color: REACH_COLORS.textSecondary },
  emptyState: { alignItems: 'center', paddingVertical: 12 },
  emptyText:  { fontSize: 12, color: REACH_COLORS.textMuted },
  chartWrap:  { marginTop: 8 },
});

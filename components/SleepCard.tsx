import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { REACH_COLORS, REACH_PILLARS } from '@/constants/reach';
import { MiniBarChart } from './MiniBarChart';
import type { SleepData } from '@/types';

const REST = REACH_PILLARS.find((p) => p.key === 'rest')!;

interface Props {
  today:   SleepData | null;
  history: (SleepData | null)[];
  loading?: boolean;
}

const DAY_LABELS = ['M','T','W','T','F','S','S'];

// Return the last 7 day-of-week abbreviations ending today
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

export const SleepCard: React.FC<Props> = ({ today, history, loading }) => {
  const qualityStars = today?.quality ?? 0;
  const histValues   = history.map((d) => d?.hours ?? null);
  const labels       = getLast7Labels();

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: REST.color + '20' }]}>
          <Ionicons name="moon" size={16} color={REST.color} />
        </View>
        <Text style={styles.title}>Rest</Text>
        {loading && <ActivityIndicator size="small" color={REST.color} style={{ marginLeft: 'auto' }} />}
      </View>

      {today ? (
        <>
          <View style={styles.mainStat}>
            <Text style={[styles.bigNumber, { color: REST.color }]}>
              {today.hours.toFixed(1)}
            </Text>
            <Text style={styles.unit}>hrs</Text>
          </View>

          <View style={styles.qualityRow}>
            {[1,2,3,4,5].map((star) => (
              <Ionicons
                key={star}
                name={star <= qualityStars ? 'star' : 'star-outline'}
                size={11}
                color={star <= qualityStars ? REST.color : REACH_COLORS.textMuted}
              />
            ))}
            <Text style={styles.qualityLabel}>quality</Text>
          </View>

          {today.bedtime && today.wakeTime && (
            <View style={styles.timesRow}>
              <Text style={styles.timeLabel}>
                {new Date(today.bedtime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
              <Ionicons name="arrow-forward" size={10} color={REACH_COLORS.textMuted} />
              <Text style={styles.timeLabel}>
                {new Date(today.wakeTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          )}
        </>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            {loading ? 'Reading HealthKit…' : 'No sleep data yet'}
          </Text>
        </View>
      )}

      {histValues.length > 0 && (
        <View style={styles.chartWrap}>
          <MiniBarChart
            values={histValues}
            color={REST.color}
            maxValue={10}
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
  mainStat:  { flexDirection: 'row', alignItems: 'baseline', gap: 3, marginBottom: 4 },
  bigNumber: { fontSize: 28, fontWeight: '800' },
  unit:      { fontSize: 12, color: REACH_COLORS.textSecondary, fontWeight: '600' },
  qualityRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 6 },
  qualityLabel: { fontSize: 10, color: REACH_COLORS.textMuted, marginLeft: 2 },
  timesRow:  { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  timeLabel: { fontSize: 10, color: REACH_COLORS.textSecondary },
  emptyState: { alignItems: 'center', paddingVertical: 12 },
  emptyText:  { fontSize: 12, color: REACH_COLORS.textMuted },
  chartWrap:  { marginTop: 8 },
});

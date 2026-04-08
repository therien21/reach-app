/**
 * MiniBarChart — compact 7-bar sparkline for sleep / activity history.
 */

import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { REACH_COLORS } from '@/constants/reach';

interface Props {
  values:   (number | null)[];
  color:    string;
  maxValue?: number;
  height?:  number;
  showLabels?: boolean;
  labels?: string[];
}

export const MiniBarChart: React.FC<Props> = ({
  values,
  color,
  maxValue,
  height = 40,
  showLabels = false,
  labels,
}) => {
  const nonNull = values.filter((v) => v !== null) as number[];
  const max = maxValue ?? (nonNull.length > 0 ? Math.max(...nonNull) : 1);

  return (
    <View style={styles.container}>
      <View style={[styles.bars, { height }]}>
        {values.map((val, i) => {
          const ratio = val !== null && max > 0 ? val / max : 0;
          return (
            <View key={i} style={styles.barWrapper}>
              <View style={[styles.barTrack, { height }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height:          `${Math.max(ratio * 100, val !== null ? 4 : 0)}%`,
                      backgroundColor: val !== null ? color : REACH_COLORS.border,
                      opacity:         val !== null ? 1 : 0.4,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
      {showLabels && labels && (
        <View style={styles.labelRow}>
          {labels.map((label, i) => (
            <Text key={i} style={styles.label}>{label}</Text>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { width: '100%' },
  bars:      { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  barWrapper: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  barTrack:  { width: '100%', justifyContent: 'flex-end', borderRadius: 3, overflow: 'hidden', backgroundColor: REACH_COLORS.border },
  barFill:   { width: '100%', borderRadius: 3 },
  labelRow:  { flexDirection: 'row', marginTop: 4, gap: 4 },
  label:     { flex: 1, textAlign: 'center', fontSize: 9, color: REACH_COLORS.textMuted },
});

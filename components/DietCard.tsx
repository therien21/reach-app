import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { REACH_COLORS, REACH_PILLARS } from '@/constants/reach';

const DIET = REACH_PILLARS.find((p) => p.key === 'diet')!;
const TOTAL_GLASSES = 8;

interface Props {
  waterGlasses: number;
  dietScore:    number | null;
  onWater:      (glasses: number) => void;
  onDietScore:  (score: number) => void;
}

const DIET_LABELS = ['Poor', 'Fair', 'Good', 'Great', 'Excellent'];

export const DietCard: React.FC<Props> = ({
  waterGlasses,
  dietScore,
  onWater,
  onDietScore,
}) => {
  const handleGlassTap = (index: number) => {
    // Toggle: tap filled → reduce, tap empty → fill to that level
    if (index < waterGlasses) {
      onWater(index);
    } else {
      onWater(index + 1);
    }
  };

  return (
    <View style={[styles.card, dietScore !== null && styles.cardActive]}>
      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: DIET.color + '20' }]}>
          <Ionicons name="nutrition" size={18} color={DIET.color} />
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Healthy Diet</Text>
          <Text style={styles.subtitle}>Hydration & nutrition check-in</Text>
        </View>
      </View>

      {/* Water tracker */}
      <View style={styles.sectionHeader}>
        <Ionicons name="water" size={14} color="#4DA6FF" />
        <Text style={styles.sectionLabel}>
          Water — {waterGlasses}/{TOTAL_GLASSES} glasses
        </Text>
      </View>

      <View style={styles.glassesRow}>
        {Array.from({ length: TOTAL_GLASSES }).map((_, i) => (
          <TouchableOpacity
            key={i}
            style={[
              styles.glass,
              i < waterGlasses && { backgroundColor: '#4DA6FF', borderColor: '#4DA6FF' },
            ]}
            onPress={() => handleGlassTap(i)}
          >
            <Ionicons
              name={i < waterGlasses ? 'water' : 'water-outline'}
              size={18}
              color={i < waterGlasses ? '#fff' : REACH_COLORS.textMuted}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* Diet quality score */}
      <View style={[styles.sectionHeader, { marginTop: 14 }]}>
        <Ionicons name="leaf" size={14} color={DIET.color} />
        <Text style={styles.sectionLabel}>Nutrition quality</Text>
      </View>

      <View style={styles.scoreRow}>
        {[1, 2, 3, 4, 5].map((score) => (
          <TouchableOpacity
            key={score}
            style={[
              styles.scoreBtn,
              dietScore === score && { backgroundColor: DIET.color, borderColor: DIET.color },
            ]}
            onPress={() => onDietScore(score)}
          >
            <Text style={[
              styles.scoreBtnText,
              dietScore === score && { color: '#fff' },
            ]}>
              {DIET_LABELS[score - 1]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    16,
    padding:         16,
    shadowColor:     '#000',
    shadowOpacity:   0.05,
    shadowRadius:    8,
    shadowOffset:    { width: 0, height: 2 },
    elevation:       2,
    borderWidth:     1.5,
    borderColor:     REACH_COLORS.border,
  },
  cardActive: { borderColor: DIET.color + '60' },
  header:     { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  iconBadge:  { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  titleBlock: { flex: 1 },
  title:      { fontSize: 15, fontWeight: '700', color: REACH_COLORS.textPrimary },
  subtitle:   { fontSize: 12, color: REACH_COLORS.textSecondary },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  sectionLabel:  { fontSize: 13, fontWeight: '600', color: REACH_COLORS.textSecondary },
  glassesRow: { flexDirection: 'row', gap: 6 },
  glass: {
    width:           36,
    height:          36,
    borderRadius:    8,
    borderWidth:     1.5,
    borderColor:     REACH_COLORS.border,
    justifyContent:  'center',
    alignItems:      'center',
    backgroundColor: REACH_COLORS.background,
  },
  scoreRow: { flexDirection: 'row', gap: 6 },
  scoreBtn: {
    flex:            1,
    paddingVertical: 7,
    borderRadius:    8,
    borderWidth:     1.5,
    borderColor:     REACH_COLORS.border,
    alignItems:      'center',
    backgroundColor: REACH_COLORS.background,
  },
  scoreBtnText: { fontSize: 10, fontWeight: '700', color: REACH_COLORS.textSecondary },
});

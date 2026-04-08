import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { REACH_COLORS, getDailyAffirmation } from '@/constants/reach';

export const AffirmationCard: React.FC = () => {
  const affirmation = getDailyAffirmation();

  return (
    <View style={styles.card}>
      <View style={styles.accentBar} />
      <View style={styles.content}>
        <Ionicons name="sparkles" size={18} color={REACH_COLORS.attitude} style={styles.icon} />
        <Text style={styles.text}>"{affirmation}"</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    16,
    overflow:        'hidden',
    flexDirection:   'row',
    shadowColor:     '#000',
    shadowOpacity:   0.04,
    shadowRadius:    6,
    shadowOffset:    { width: 0, height: 1 },
    elevation:       1,
  },
  accentBar: {
    width:           4,
    backgroundColor: REACH_COLORS.attitude,
  },
  content: {
    flex:            1,
    flexDirection:   'row',
    alignItems:      'center',
    padding:         16,
    gap:             10,
  },
  icon: { flexShrink: 0 },
  text: {
    flex:       1,
    fontSize:   14,
    color:      REACH_COLORS.textSecondary,
    fontStyle:  'italic',
    lineHeight: 20,
  },
});

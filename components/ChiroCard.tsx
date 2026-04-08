import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { REACH_COLORS, REACH_PILLARS, BODY_FEEL_SCALE } from '@/constants/reach';

const CHIRO = REACH_PILLARS.find((p) => p.key === 'chiropractic')!;

interface Props {
  value:    number | null;  // 1-5
  note:     string;
  onChange: (value: number) => void;
  onNote:   (note: string) => void;
}

export const ChiroCard: React.FC<Props> = ({ value, note, onChange, onNote }) => {
  const [showNote, setShowNote] = useState(false);

  return (
    <View style={[styles.card, value !== null && styles.cardActive]}>
      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: CHIRO.color + '20' }]}>
          <Ionicons name="body" size={18} color={CHIRO.color} />
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Chiropractic</Text>
          <Text style={styles.subtitle}>How does your body feel?</Text>
        </View>
        {value !== null && (
          <View style={[styles.valueBadge, { backgroundColor: CHIRO.color }]}>
            <Text style={styles.valueBadgeText}>
              {BODY_FEEL_SCALE.find((s) => s.value === value)?.emoji}
            </Text>
          </View>
        )}
      </View>

      {/* Emoji scale */}
      <View style={styles.scaleRow}>
        {BODY_FEEL_SCALE.map((item) => (
          <TouchableOpacity
            key={item.value}
            style={[
              styles.emojiBtn,
              value === item.value && { backgroundColor: CHIRO.color + '25', borderColor: CHIRO.color },
            ]}
            onPress={() => onChange(item.value)}
          >
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={[styles.emojiLabel, value === item.value && { color: CHIRO.color }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Optional note */}
      {value !== null && (
        <TouchableOpacity
          style={styles.noteToggle}
          onPress={() => setShowNote((s) => !s)}
        >
          <Ionicons
            name={showNote ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={REACH_COLORS.textSecondary}
          />
          <Text style={styles.noteToggleText}>
            {note ? 'Edit note for your chiropractor' : 'Add a note for your chiropractor'}
          </Text>
        </TouchableOpacity>
      )}

      {value !== null && showNote && (
        <TextInput
          style={styles.noteInput}
          placeholder="E.g. lower back tight this morning…"
          placeholderTextColor={REACH_COLORS.textMuted}
          value={note}
          onChangeText={onNote}
          multiline
          numberOfLines={2}
          returnKeyType="done"
          onSubmitEditing={Keyboard.dismiss}
        />
      )}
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
  cardActive: { borderColor: CHIRO.color + '60' },
  header:     { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  iconBadge:  { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  titleBlock: { flex: 1 },
  title:      { fontSize: 15, fontWeight: '700', color: REACH_COLORS.textPrimary },
  subtitle:   { fontSize: 12, color: REACH_COLORS.textSecondary },
  valueBadge: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  valueBadgeText: { fontSize: 18 },
  scaleRow:   { flexDirection: 'row', gap: 6 },
  emojiBtn: {
    flex:            1,
    alignItems:      'center',
    paddingVertical: 8,
    borderRadius:    10,
    borderWidth:     1.5,
    borderColor:     REACH_COLORS.border,
    backgroundColor: REACH_COLORS.background,
  },
  emoji:      { fontSize: 20 },
  emojiLabel: { fontSize: 8, color: REACH_COLORS.textMuted, marginTop: 2, textAlign: 'center' },
  noteToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  noteToggleText: { fontSize: 13, color: REACH_COLORS.textSecondary },
  noteInput:  {
    backgroundColor: REACH_COLORS.background,
    borderRadius:    10,
    padding:         12,
    fontSize:        14,
    color:           REACH_COLORS.textPrimary,
    marginTop:       10,
    textAlignVertical: 'top',
  },
});

import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, Switch, TextInput,
  TouchableOpacity, Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { REACH_COLORS, REACH_PILLARS } from '@/constants/reach';

const ATTITUDE = REACH_PILLARS.find((p) => p.key === 'attitude')!;

const GRATITUDE_PROMPTS = [
  'What made you smile today?',
  'Who are you grateful for?',
  'What\'s one thing going well in your health journey?',
  'What small win happened today?',
  'What are you looking forward to tomorrow?',
];

interface Props {
  done:     boolean;
  note:     string;
  onToggle: (done: boolean) => void;
  onNote:   (note: string) => void;
}

export const AttitudeCard: React.FC<Props> = ({ done, note, onToggle, onNote }) => {
  const [expanded, setExpanded] = useState(false);

  const prompt = GRATITUDE_PROMPTS[new Date().getDay() % GRATITUDE_PROMPTS.length];

  const handleToggle = (val: boolean) => {
    onToggle(val);
    if (val) setExpanded(true);
  };

  return (
    <View style={[styles.card, done && styles.cardDone]}>
      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: ATTITUDE.color + '20' }]}>
          <Ionicons name="sunny" size={18} color={ATTITUDE.color} />
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Attitude</Text>
          <Text style={styles.subtitle}>Gratitude & mindfulness</Text>
        </View>
        <Switch
          value={done}
          onValueChange={handleToggle}
          trackColor={{ false: REACH_COLORS.border, true: ATTITUDE.color }}
          thumbColor="#fff"
        />
      </View>

      {done && (
        <TouchableOpacity
          onPress={() => setExpanded((e) => !e)}
          style={styles.noteToggle}
        >
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={REACH_COLORS.textSecondary}
          />
          <Text style={styles.noteToggleText}>
            {note ? 'Edit your gratitude note' : 'Add a gratitude note'}
          </Text>
        </TouchableOpacity>
      )}

      {done && expanded && (
        <View style={styles.noteWrap}>
          <Text style={styles.prompt}>{prompt}</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="Write something you're grateful for…"
            placeholderTextColor={REACH_COLORS.textMuted}
            value={note}
            onChangeText={onNote}
            multiline
            numberOfLines={3}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
          />
        </View>
      )}

      {done && !expanded && note ? (
        <Text style={styles.notePreview} numberOfLines={2}>"{note}"</Text>
      ) : null}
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
  cardDone: {
    borderColor: REACH_COLORS.attitude + '60',
  },
  header:    { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBadge: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  titleBlock: { flex: 1 },
  title:     { fontSize: 15, fontWeight: '700', color: REACH_COLORS.textPrimary },
  subtitle:  { fontSize: 12, color: REACH_COLORS.textSecondary },
  noteToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  noteToggleText: { fontSize: 13, color: REACH_COLORS.textSecondary },
  noteWrap:  { marginTop: 10 },
  prompt:    { fontSize: 13, color: ATTITUDE.color, fontStyle: 'italic', marginBottom: 8 },
  noteInput: {
    backgroundColor:  REACH_COLORS.background,
    borderRadius:     10,
    padding:          12,
    fontSize:         14,
    color:            REACH_COLORS.textPrimary,
    minHeight:        72,
    textAlignVertical: 'top',
  },
  notePreview: {
    marginTop:  10,
    fontSize:   13,
    color:      REACH_COLORS.textSecondary,
    fontStyle:  'italic',
    lineHeight: 18,
  },
});

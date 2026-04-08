/**
 * Profile Screen — User info, health preferences, settings, sign out
 */

import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Switch, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { REACH_COLORS } from '@/constants/reach';
import { getMyPatientProfile, signOut } from '@/lib/supabase';

// ─── Row component ────────────────────────────────────────────────────────────

const SettingRow: React.FC<{
  icon:       string;
  iconColor?: string;
  label:      string;
  value?:     string;
  toggle?:    boolean;
  onPress?:   () => void;
  dangerous?: boolean;
}> = ({ icon, iconColor, label, value, toggle, onPress, dangerous }) => (
  <TouchableOpacity style={styles.settingRow} onPress={onPress} disabled={!onPress && !toggle}>
    <View style={[styles.settingIconWrap, { backgroundColor: (iconColor ?? REACH_COLORS.textSecondary) + '15' }]}>
      <Ionicons name={icon as any} size={18} color={iconColor ?? REACH_COLORS.textSecondary} />
    </View>
    <Text style={[styles.settingLabel, dangerous && styles.dangerText]}>{label}</Text>
    {value && <Text style={styles.settingValue}>{value}</Text>}
    {!toggle && !value && onPress && (
      <Ionicons name="chevron-forward" size={16} color={REACH_COLORS.textMuted} />
    )}
  </TouchableOpacity>
);

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <Text style={styles.sectionHeader}>{title}</Text>
);

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const [patient,           setPatient]           = useState<any>(null);
  const [loading,           setLoading]           = useState(true);
  const [notificationsOn,   setNotificationsOn]   = useState(true);
  const [weeklyReportOn,    setWeeklyReportOn]    = useState(true);
  const [healthRemindersOn, setHealthRemindersOn] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      const load = async () => {
        setLoading(true);
        const p = await getMyPatientProfile();
        setPatient(p);
        setLoading(false);
      };
      load();
    }, [])
  );

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of REACH?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => signOut(),
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={REACH_COLORS.chiropractic} />
      </SafeAreaView>
    );
  }

  const initials = patient?.full_name
    ? patient.full_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar + name */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{patient?.full_name ?? 'Unknown'}</Text>
            <Text style={styles.profilePractice}>
              {patient?.practices?.name ?? 'Your Practice'}
            </Text>
            <View style={styles.memberSince}>
              <Ionicons name="calendar-outline" size={12} color={REACH_COLORS.textMuted} />
              <Text style={styles.memberText}>
                Member since {patient?.created_at
                  ? new Date(patient.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                  : '—'}
              </Text>
            </View>
          </View>
        </View>

        {/* Practice info */}
        {patient?.practices && (
          <View style={[styles.practiceCard, {
            borderLeftColor: patient.practices.brand_color ?? REACH_COLORS.chiropractic,
          }]}>
            <Text style={styles.practiceCardTitle}>{patient.practices.name}</Text>
            {patient.practices.tagline && (
              <Text style={styles.practiceCardTagline}>{patient.practices.tagline}</Text>
            )}
          </View>
        )}

        {/* Account */}
        <SectionHeader title="Account" />
        <View style={styles.section}>
          <SettingRow
            icon="person-outline"
            iconColor={REACH_COLORS.chiropractic}
            label="Personal Information"
            onPress={() => Alert.alert('Coming soon', 'Profile editing coming in the next release.')}
          />
          <SettingRow
            icon="lock-closed-outline"
            iconColor={REACH_COLORS.rest}
            label="Change Password"
            onPress={() => Alert.alert('Coming soon', 'Password change coming in the next release.')}
          />
          <SettingRow
            icon="link-outline"
            iconColor={REACH_COLORS.exercise}
            label="Family Account Link"
            onPress={() => Alert.alert('Coming soon', 'Family linking coming in the next release.')}
          />
        </View>

        {/* Health Preferences */}
        <SectionHeader title="Health Preferences" />
        <View style={styles.section}>
          <SettingRow
            icon="bed-outline"
            iconColor={REACH_COLORS.rest}
            label="Sleep Goal"
            value="8 hrs"
            onPress={() => {}}
          />
          <SettingRow
            icon="fitness-outline"
            iconColor={REACH_COLORS.exercise}
            label="Activity Goal"
            value="30 min"
            onPress={() => {}}
          />
          <SettingRow
            icon="water-outline"
            iconColor={REACH_COLORS.diet}
            label="Hydration Goal"
            value="8 glasses"
            onPress={() => {}}
          />
        </View>

        {/* Notifications */}
        <SectionHeader title="Notifications" />
        <View style={styles.section}>
          <View style={styles.settingRow}>
            <View style={[styles.settingIconWrap, { backgroundColor: REACH_COLORS.attitude + '15' }]}>
              <Ionicons name="notifications-outline" size={18} color={REACH_COLORS.attitude} />
            </View>
            <Text style={styles.settingLabel}>Daily Check-in Reminder</Text>
            <Switch
              value={notificationsOn}
              onValueChange={setNotificationsOn}
              trackColor={{ false: REACH_COLORS.border, true: REACH_COLORS.attitude }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.settingRow}>
            <View style={[styles.settingIconWrap, { backgroundColor: REACH_COLORS.chiropractic + '15' }]}>
              <Ionicons name="bar-chart-outline" size={18} color={REACH_COLORS.chiropractic} />
            </View>
            <Text style={styles.settingLabel}>Weekly Progress Report</Text>
            <Switch
              value={weeklyReportOn}
              onValueChange={setWeeklyReportOn}
              trackColor={{ false: REACH_COLORS.border, true: REACH_COLORS.chiropractic }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.settingRow}>
            <View style={[styles.settingIconWrap, { backgroundColor: REACH_COLORS.diet + '15' }]}>
              <Ionicons name="heart-outline" size={18} color={REACH_COLORS.diet} />
            </View>
            <Text style={styles.settingLabel}>Health Insights</Text>
            <Switch
              value={healthRemindersOn}
              onValueChange={setHealthRemindersOn}
              trackColor={{ false: REACH_COLORS.border, true: REACH_COLORS.diet }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* App */}
        <SectionHeader title="App" />
        <View style={styles.section}>
          <SettingRow
            icon="document-text-outline"
            iconColor={REACH_COLORS.textSecondary}
            label="Privacy Policy"
            onPress={() => {}}
          />
          <SettingRow
            icon="shield-checkmark-outline"
            iconColor={REACH_COLORS.textSecondary}
            label="HIPAA Notice"
            onPress={() => {}}
          />
          <SettingRow
            icon="help-circle-outline"
            iconColor={REACH_COLORS.textSecondary}
            label="Help & Support"
            onPress={() => {}}
          />
        </View>

        {/* Version info */}
        <Text style={styles.versionText}>REACH v0.1.0 — Arc Health</Text>

        {/* Sign out */}
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={18} color={REACH_COLORS.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: REACH_COLORS.background },
  center:    { justifyContent: 'center', alignItems: 'center' },
  scroll:    { paddingHorizontal: 16, paddingTop: 12, gap: 14 },

  profileHeader: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             16,
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    20,
    padding:         20,
    shadowColor:     '#000',
    shadowOpacity:   0.05,
    shadowRadius:    10,
    elevation:       2,
  },
  avatarCircle: {
    width:           64,
    height:          64,
    borderRadius:    32,
    backgroundColor: REACH_COLORS.chiropractic,
    justifyContent:  'center',
    alignItems:      'center',
  },
  avatarText:      { fontSize: 24, fontWeight: '800', color: '#fff' },
  profileInfo:     { flex: 1 },
  profileName:     { fontSize: 20, fontWeight: '800', color: REACH_COLORS.textPrimary },
  profilePractice: { fontSize: 13, color: REACH_COLORS.textSecondary, marginTop: 2 },
  memberSince:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  memberText:      { fontSize: 11, color: REACH_COLORS.textMuted },

  practiceCard: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    14,
    padding:         14,
    borderLeftWidth: 4,
  },
  practiceCardTitle:   { fontSize: 15, fontWeight: '700', color: REACH_COLORS.textPrimary },
  practiceCardTagline: { fontSize: 13, color: REACH_COLORS.textSecondary, fontStyle: 'italic', marginTop: 2 },

  sectionHeader: {
    fontSize:      12,
    fontWeight:    '700',
    color:         REACH_COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom:  -6,
  },

  section: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    16,
    overflow:        'hidden',
    shadowColor:     '#000',
    shadowOpacity:   0.04,
    shadowRadius:    6,
    elevation:       1,
  },
  settingRow: {
    flexDirection:    'row',
    alignItems:       'center',
    gap:              12,
    paddingHorizontal: 16,
    paddingVertical:   13,
    borderBottomWidth: 1,
    borderBottomColor: REACH_COLORS.border,
  },
  settingIconWrap: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  settingLabel:    { flex: 1, fontSize: 15, color: REACH_COLORS.textPrimary },
  settingValue:    { fontSize: 14, color: REACH_COLORS.textSecondary },
  dangerText:      { color: REACH_COLORS.danger },

  versionText: { textAlign: 'center', fontSize: 12, color: REACH_COLORS.textMuted },

  signOutBtn: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             8,
    backgroundColor: REACH_COLORS.danger + '10',
    borderRadius:    14,
    paddingVertical: 14,
    borderWidth:     1,
    borderColor:     REACH_COLORS.danger + '30',
  },
  signOutText: { fontSize: 16, fontWeight: '700', color: REACH_COLORS.danger },
});

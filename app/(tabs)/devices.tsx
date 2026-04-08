/**
 * Devices Screen — Connected device status and available integrations
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Switch, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { REACH_COLORS } from '@/constants/reach';
import { getMyPatientProfile } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';
import { isHealthKitAvailable } from '@/lib/healthkit';
import type { DeviceConnection } from '@/types';

// ─── Available Integrations ───────────────────────────────────────────────────

const AVAILABLE_INTEGRATIONS = [
  {
    type:        'apple_health' as const,
    name:        'Apple Health',
    icon:        'heart-circle' as const,
    iconColor:   '#FF2D55',
    description: 'Auto-syncs sleep, activity, and heart rate',
    status:      'available',
    iosOnly:     true,
  },
  {
    type:        'garmin' as const,
    name:        'Garmin Connect',
    icon:        'watch' as const,
    iconColor:   '#009CDE',
    description: 'GPS watches — sleep, HRV, stress, body battery',
    status:      'coming_soon',
    iosOnly:     false,
  },
  {
    type:        'fitbit' as const,
    name:        'Fitbit / Google Fit',
    icon:        'fitness' as const,
    iconColor:   '#00B0B9',
    description: 'Fitbit trackers — steps, sleep stages, SpO2',
    status:      'coming_soon',
    iosOnly:     false,
  },
  {
    type:        'oura' as const,
    name:        'Oura Ring',
    icon:        'radio-button-on' as const,
    iconColor:   '#1B1B2F',
    description: 'Readiness score, HRV, deep sleep metrics',
    status:      'coming_soon',
    iosOnly:     false,
  },
];

export default function DevicesScreen() {
  const [patient,     setPatient]     = useState<any>(null);
  const [connections, setConnections] = useState<DeviceConnection[]>([]);
  const [loading,     setLoading]     = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      const load = async () => {
        setLoading(true);
        const p = await getMyPatientProfile();
        if (!p) { setLoading(false); return; }
        setPatient(p);

        const { data } = await supabase
          .from('device_connections')
          .select('*')
          .eq('patient_id', p.id);

        setConnections(data ?? []);
        setLoading(false);
      };
      load();
    }, [])
  );

  const appleHealthConn = connections.find((c) => c.device_type === 'apple_health');

  const handleAppleHealthToggle = async (val: boolean) => {
    if (!patient) return;
    if (val) {
      await supabase.from('device_connections').upsert({
        patient_id:  patient.id,
        device_type: 'apple_health',
        device_name: 'Apple Health',
        connected:   true,
        last_sync:   new Date().toISOString(),
      }, { onConflict: 'patient_id,device_type' });
    } else {
      await supabase.from('device_connections')
        .update({ connected: false })
        .eq('patient_id', patient.id)
        .eq('device_type', 'apple_health');
    }
    // Reload
    const { data } = await supabase
      .from('device_connections')
      .select('*')
      .eq('patient_id', patient.id);
    setConnections(data ?? []);
  };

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
        <Text style={styles.screenTitle}>Devices</Text>
        <Text style={styles.screenSubtitle}>
          Connect your wearables to auto-fill Rest and Exercise pillars.
        </Text>

        {/* How it works */}
        <View style={styles.explainerCard}>
          <Ionicons name="information-circle" size={20} color={REACH_COLORS.info} />
          <View style={{ flex: 1 }}>
            <Text style={styles.explainerTitle}>How auto-fill works</Text>
            <Text style={styles.explainerText}>
              When connected, your wearable data syncs nightly. Sleep hours and
              quality auto-fill your Rest pillar; active minutes and steps fill
              your Exercise pillar — no manual entry needed.
            </Text>
          </View>
        </View>

        {/* Connected devices */}
        <Text style={styles.sectionLabel}>Connected</Text>

        {connections.filter((c) => c.connected).length === 0 ? (
          <View style={styles.emptyConnected}>
            <Ionicons name="watch-outline" size={32} color={REACH_COLORS.textMuted} />
            <Text style={styles.emptyText}>No devices connected yet</Text>
          </View>
        ) : (
          connections.filter((c) => c.connected).map((conn) => {
            const integration = AVAILABLE_INTEGRATIONS.find((i) => i.type === conn.device_type);
            return (
              <View key={conn.id} style={styles.connectedCard}>
                <Ionicons
                  name={integration?.icon ?? 'watch'}
                  size={24}
                  color={integration?.iconColor ?? REACH_COLORS.chiropractic}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.connectedName}>{conn.device_name ?? integration?.name}</Text>
                  <Text style={styles.connectedSync}>
                    Last sync: {conn.last_sync
                      ? new Date(conn.last_sync).toLocaleDateString()
                      : 'Never'}
                  </Text>
                </View>
                <View style={styles.connectedBadge}>
                  <Text style={styles.connectedBadgeText}>Active</Text>
                </View>
              </View>
            );
          })
        )}

        {/* Available integrations */}
        <Text style={styles.sectionLabel}>Available Integrations</Text>

        {AVAILABLE_INTEGRATIONS.map((integration) => {
          const conn = connections.find((c) => c.device_type === integration.type);
          const isConnected = conn?.connected ?? false;
          const isComing    = integration.status === 'coming_soon';
          const isApple     = integration.type === 'apple_health';

          return (
            <View key={integration.type} style={[styles.integrationCard, isComing && styles.integrationDisabled]}>
              <View style={[styles.integrationIcon, { backgroundColor: integration.iconColor + '15' }]}>
                <Ionicons name={integration.icon} size={24} color={integration.iconColor} />
              </View>
              <View style={styles.integrationInfo}>
                <View style={styles.integrationTitleRow}>
                  <Text style={styles.integrationName}>{integration.name}</Text>
                  {integration.iosOnly && (
                    <View style={styles.iosBadge}>
                      <Text style={styles.iosBadgeText}>iOS</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.integrationDesc}>{integration.description}</Text>
                {isComing && <Text style={styles.comingSoon}>Coming soon</Text>}
              </View>
              {isApple && isHealthKitAvailable && (
                <Switch
                  value={isConnected}
                  onValueChange={handleAppleHealthToggle}
                  trackColor={{ false: REACH_COLORS.border, true: REACH_COLORS.success }}
                  thumbColor="#fff"
                />
              )}
              {isComing && (
                <TouchableOpacity style={styles.notifyBtn}>
                  <Text style={styles.notifyBtnText}>Notify me</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        {/* Privacy note */}
        <View style={styles.privacyNote}>
          <Ionicons name="lock-closed" size={14} color={REACH_COLORS.textMuted} />
          <Text style={styles.privacyText}>
            Your health data is encrypted and HIPAA-compliant. It is only shared
            with your care team at your chiropractic practice.
          </Text>
        </View>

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

  explainerCard: {
    backgroundColor: REACH_COLORS.info + '10',
    borderRadius:    14,
    padding:         14,
    flexDirection:   'row',
    gap:             10,
    borderWidth:     1,
    borderColor:     REACH_COLORS.info + '30',
  },
  explainerTitle: { fontSize: 13, fontWeight: '700', color: REACH_COLORS.textPrimary, marginBottom: 4 },
  explainerText:  { fontSize: 13, color: REACH_COLORS.textSecondary, lineHeight: 18 },

  sectionLabel: {
    fontSize: 13, fontWeight: '700', color: REACH_COLORS.textSecondary,
    textTransform: 'uppercase', letterSpacing: 1,
  },

  emptyConnected: { alignItems: 'center', paddingVertical: 20, gap: 8 },
  emptyText:      { fontSize: 14, color: REACH_COLORS.textMuted },

  connectedCard: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    14,
    padding:         14,
    flexDirection:   'row',
    alignItems:      'center',
    gap:             12,
    borderWidth:     1.5,
    borderColor:     REACH_COLORS.success + '40',
  },
  connectedName:  { fontSize: 15, fontWeight: '700', color: REACH_COLORS.textPrimary },
  connectedSync:  { fontSize: 12, color: REACH_COLORS.textSecondary },
  connectedBadge: { backgroundColor: REACH_COLORS.success + '20', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  connectedBadgeText: { fontSize: 11, fontWeight: '700', color: REACH_COLORS.success },

  integrationCard: {
    backgroundColor: REACH_COLORS.surface,
    borderRadius:    14,
    padding:         14,
    flexDirection:   'row',
    alignItems:      'center',
    gap:             12,
    shadowColor:     '#000',
    shadowOpacity:   0.04,
    shadowRadius:    6,
    elevation:       1,
  },
  integrationDisabled: { opacity: 0.7 },
  integrationIcon:     { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  integrationInfo:     { flex: 1 },
  integrationTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  integrationName:     { fontSize: 15, fontWeight: '700', color: REACH_COLORS.textPrimary },
  integrationDesc:     { fontSize: 12, color: REACH_COLORS.textSecondary, marginTop: 2 },
  comingSoon:          { fontSize: 11, color: REACH_COLORS.warning, fontWeight: '600', marginTop: 2 },

  iosBadge:     { backgroundColor: REACH_COLORS.info + '20', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  iosBadgeText: { fontSize: 9, fontWeight: '700', color: REACH_COLORS.info },

  notifyBtn:     { backgroundColor: REACH_COLORS.background, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: REACH_COLORS.border },
  notifyBtnText: { fontSize: 11, fontWeight: '600', color: REACH_COLORS.textSecondary },

  privacyNote: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: REACH_COLORS.surface, borderRadius: 12, padding: 12,
  },
  privacyText: { flex: 1, fontSize: 12, color: REACH_COLORS.textMuted, lineHeight: 18 },
});

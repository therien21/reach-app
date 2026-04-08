import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signInWithEmail, signUpWithEmail } from '@/lib/supabase';
import { REACH_COLORS, REACH_PILLARS } from '@/constants/reach';

export default function AuthScreen() {
  const [mode,     setMode]     = useState<'login' | 'signup'>('login');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const { error } =
        mode === 'login'
          ? await signInWithEmail(email, password)
          : await signUpWithEmail(email, password);

      if (error) Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        {/* Logo / Brand */}
        <View style={styles.brand}>
          <View style={styles.pillarsRow}>
            {REACH_PILLARS.map((p) => (
              <View key={p.key} style={[styles.pillarDot, { backgroundColor: p.color }]} />
            ))}
          </View>
          <Text style={styles.logo}>REACH</Text>
          <Text style={styles.tagline}>Your daily wellness journey</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email address"
            placeholderTextColor={REACH_COLORS.textMuted}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={REACH_COLORS.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setMode(mode === 'login' ? 'signup' : 'login')}
            style={styles.switchBtn}
          >
            <Text style={styles.switchText}>
              {mode === 'login'
                ? "Don't have an account? Sign up"
                : 'Already have an account? Sign in'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: REACH_COLORS.background },
  inner:     { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  brand:     { alignItems: 'center', marginBottom: 48 },
  pillarsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  pillarDot:  { width: 12, height: 12, borderRadius: 6 },
  logo: {
    fontSize:    42,
    fontWeight:  '800',
    color:       REACH_COLORS.textPrimary,
    letterSpacing: 6,
  },
  tagline: {
    fontSize:  15,
    color:     REACH_COLORS.textSecondary,
    marginTop: 6,
  },
  form: { gap: 14 },
  input: {
    backgroundColor: REACH_COLORS.surface,
    borderWidth:     1,
    borderColor:     REACH_COLORS.border,
    borderRadius:    12,
    paddingHorizontal: 16,
    paddingVertical:   14,
    fontSize:        16,
    color:           REACH_COLORS.textPrimary,
  },
  button: {
    backgroundColor: REACH_COLORS.textPrimary,
    borderRadius:    12,
    paddingVertical: 16,
    alignItems:      'center',
    marginTop:       4,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  switchBtn:  { alignItems: 'center', paddingVertical: 8 },
  switchText: { color: REACH_COLORS.textSecondary, fontSize: 14 },
});

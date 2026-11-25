import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { goBack } from '@/lib/navigation';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

import { useAuthContext } from '@/contexts/auth-context';

export default function RegisterScreen() {
  const { signUp, formState, clearError } = useAuthContext();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    if (!username || !email || !password) return;
    const ok = await signUp(email, password, username);
    if (ok) goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <Pressable style={styles.closeBtn} onPress={goBack}>
          <Ionicons name="close" size={22} color="#6B7280" />
        </Pressable>

        <View style={styles.brandRow}>
          <Ionicons name="flame" size={32} color="#F39C12" />
          <Text style={styles.brandText}>QuestLog</Text>
        </View>

        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Start your RPG journey today !</Text>

        {formState.status === 'error' && (
          <Pressable style={styles.errorBox} onPress={clearError}>
            <Ionicons name="warning-outline" size={16} color="#E74C3C" />
            <Text style={styles.errorText}>{formState.message}</Text>
          </Pressable>
        )}

        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <Ionicons name="person-outline" size={18} color="#4B5563" />
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="#4B5563"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoComplete="username-new"
            />
          </View>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={18} color="#4B5563" />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#4B5563"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={18} color="#4B5563" />
            <TextInput
              style={styles.input}
              placeholder="Password (min. 6 characters)"
              placeholderTextColor="#4B5563"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password-new"
            />
          </View>

          <Pressable
            style={[styles.submitBtn, formState.status === 'loading' && styles.submitBtnDisabled]}
            onPress={handleRegister}
            disabled={formState.status === 'loading'}
          >
            <Text style={styles.submitBtnText}>
              {formState.status === 'loading' ? 'Creating account…' : 'Create Account'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.switchLink}
          onPress={() => { clearError(); router.replace('/auth/login'); }}
        >
          <Text style={styles.switchText}>
            Already have an account?{' '}
            <Text style={styles.switchTextAccent}>Sign in</Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A14' },
  container: { flex: 1, padding: 24, gap: 16 },
  closeBtn: { alignSelf: 'flex-end', padding: 8 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  brandText: { fontSize: 24, fontWeight: '900', color: '#F1F1F1', letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: '900', color: '#F1F1F1', marginTop: 16 },
  subtitle: { fontSize: 14, color: '#6B7280' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(231,76,60,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(231,76,60,0.3)',
    borderRadius: 10,
    padding: 12,
  },
  errorText: { flex: 1, fontSize: 13, color: '#E74C3C' },
  form: { gap: 12, marginTop: 8 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161622',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    height: 52,
    paddingHorizontal: 14,
    gap: 10,
  },
  input: { flex: 1, fontSize: 15, color: '#F1F1F1' },
  submitBtn: {
    backgroundColor: '#F39C12',
    borderRadius: 12,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    shadowColor: '#F39C12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontSize: 16, fontWeight: '800', color: '#000' },
  switchLink: { alignItems: 'center', marginTop: 8 },
  switchText: { fontSize: 14, color: '#6B7280' },
  switchTextAccent: { color: '#F39C12', fontWeight: '700' },
});

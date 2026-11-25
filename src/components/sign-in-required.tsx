import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { goBack } from '@/lib/navigation';

/** Shown on screens that need an account when the user is a guest. */
export function SignInRequired({ message }: { message: string }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <Ionicons name="lock-closed-outline" size={64} color="#4B5563" />
        <Text style={styles.title}>Sign in required</Text>
        <Text style={styles.text}>{message}</Text>
        <Pressable style={styles.btn} onPress={() => router.push('/auth/login')}>
          <Text style={styles.btnText}>Sign In</Text>
        </Pressable>
        <Pressable onPress={goBack}>
          <Text style={styles.link}>Go back</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A14' },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  title: { fontSize: 22, fontWeight: '800', color: '#F1F1F1' },
  text: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
  btn: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  btnText: { fontSize: 15, fontWeight: '700', color: '#000' },
  link: { fontSize: 14, color: '#F39C12' },
});

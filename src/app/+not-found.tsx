import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function NotFoundScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <Ionicons name="skull-outline" size={64} color="#4B5563" />
        <Text style={styles.code}>404</Text>
        <Text style={styles.title}>Quest not found</Text>
        <Text style={styles.text}>This page doesn&apos;t exist in the realm.</Text>
        <Pressable style={styles.btn} onPress={() => router.replace('/' as Href)}>
          <Text style={styles.btnText}>Return to Quest Board</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A14' },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  code: { fontSize: 72, fontWeight: '900', color: '#1C1C2E', letterSpacing: 4 },
  title: { fontSize: 22, fontWeight: '800', color: '#F1F1F1' },
  text: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
  btn: {
    marginTop: 8,
    backgroundColor: '#F39C12',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  btnText: { fontSize: 15, fontWeight: '700', color: '#000' },
});

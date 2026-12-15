import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, type ErrorBoundaryProps } from 'expo-router';

/**
 * Shown by Expo Router when a screen crashes while rendering, instead of a blank or red screen.
 * The user can retry the screen or go back to the Quest Board. The technical details stay
 * folded away (open by default in development, to debug faster).
 */
export function CrashScreen({ error, retry }: ErrorBoundaryProps) {
  const [showDetails, setShowDetails] = useState(__DEV__);

  const goHome = () => {
    router.replace('/');
    retry();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.icon}>
          <Ionicons name="skull-outline" size={48} color="#E74C3C" />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          Your quest hit a wall
        </Text>
        <Text style={styles.text}>
          Something unexpected happened on this screen. Your progress is safe: XP and quests are
          saved online.
        </Text>

        <Pressable
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          onPress={retry}
          accessibilityRole="button"
        >
          <Ionicons name="refresh" size={18} color="#000" />
          <Text style={styles.primaryText}>Try again</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          onPress={goHome}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>Back to the Quest Board</Text>
        </Pressable>

        <Pressable onPress={() => setShowDetails((v) => !v)} accessibilityRole="button">
          <Text style={styles.detailsToggle}>{showDetails ? 'Hide details' : 'Show details'}</Text>
        </Pressable>
        {showDetails && (
          <Text style={styles.details} selectable>
            {error.name}: {error.message}
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A14' },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 32,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  icon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(231,76,60,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(231,76,60,0.35)',
    marginBottom: 6,
  },
  title: { fontSize: 22, fontWeight: '900', color: '#F1F1F1', textAlign: 'center' },
  text: { fontSize: 14, color: '#A0A5BA', textAlign: 'center', lineHeight: 21 },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'stretch',
    marginTop: 10,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: '#F39C12',
  },
  primaryText: { fontSize: 16, fontWeight: '800', color: '#000' },
  secondary: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.5)',
  },
  secondaryText: { fontSize: 15, fontWeight: '700', color: '#F39C12' },
  pressed: { opacity: 0.7 },
  detailsToggle: { fontSize: 13, color: '#6B7280', marginTop: 6, textDecorationLine: 'underline' },
  details: {
    alignSelf: 'stretch',
    fontSize: 12,
    color: '#8A8FA8',
    fontFamily: 'monospace',
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#161622',
  },
});

import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

// The app is always dark, whatever the phone setting
const theme = Colors.dark;

type Props =
  | { type: 'loading' }
  | { type: 'error'; message: string; onRetry: () => void; /** What could not load. */ title?: string }
  | { type: 'empty' };

export function StatusMessage(props: Props) {
  if (props.type === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.text} />
        <Text style={[styles.text, { color: theme.textSecondary }]}>Summoning quests…</Text>
      </View>
    );
  }

  if (props.type === 'error') {
    return (
      <View style={styles.container} role="alert">
        <Ionicons name="cloud-offline-outline" size={44} color="#E74C3C" />
        <Text style={[styles.title, { color: theme.text }]}>{props.title ?? 'Something went wrong'}</Text>
        <Text style={[styles.text, { color: theme.textSecondary }]}>{props.message}</Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.backgroundElement }]}
          onPress={props.onRetry}
        >
          <Text style={[styles.buttonText, { color: theme.text }]}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>No quests found</Text>
      <Text style={[styles.text, { color: theme.textSecondary }]}>
        Try adjusting your filters
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
    minHeight: 300,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  text: {
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

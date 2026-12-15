import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const LINE_HEIGHT = 22;

type Props = { title: string; description: string };

/**
 * Description of a quest on a single line. When it doesn't fit, a tap on it opens a popup
 * with the whole text.
 */
export function QuestDescription({ title, description }: Props) {
  const [truncated, setTruncated] = useState(false);
  const [open, setOpen] = useState(false);

  // An invisible copy without the line limit tells whether the text needs more than one line
  const measure = (e: LayoutChangeEvent) => {
    setTruncated(e.nativeEvent.layout.height > LINE_HEIGHT * 1.5);
  };

  return (
    <>
      <View>
        <Text style={[styles.text, styles.measure]} onLayout={measure} aria-hidden>
          {description}
        </Text>
        <Pressable
          onPress={() => setOpen(true)}
          disabled={!truncated}
          accessibilityRole={truncated ? 'button' : undefined}
          accessibilityHint={truncated ? 'Shows the whole description' : undefined}
          style={styles.row}
        >
          <Text style={[styles.text, styles.line]} numberOfLines={1} ellipsizeMode="tail">
            {description}
          </Text>
          {truncated && <Ionicons name="expand" size={14} color="#6B7280" />}
        </Pressable>
      </View>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Close" />
          <View style={styles.card} role="dialog">
            <View style={styles.header}>
              <Text style={styles.title} numberOfLines={2} accessibilityRole="header">
                {title}
              </Text>
              <Pressable style={styles.closeBtn} onPress={() => setOpen(false)} accessibilityLabel="Close">
                <Ionicons name="close" size={18} color="#F1F1F1" />
              </Pressable>
            </View>
            <Text style={styles.label}>DESCRIPTION</Text>
            <ScrollView style={styles.fullScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.text}>{description}</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 14, color: '#8A8FA8', lineHeight: LINE_HEIGHT },
  measure: { position: 'absolute', left: 0, right: 0, opacity: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  line: { flex: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '70%',
    backgroundColor: '#161622',
    borderRadius: 20,
    padding: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, fontSize: 18, fontWeight: '900', color: '#F1F1F1' },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#0A0A14',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  label: { fontSize: 10, fontWeight: '800', color: '#4B5563', letterSpacing: 1.5 },
  fullScroll: { flexGrow: 0 },
});

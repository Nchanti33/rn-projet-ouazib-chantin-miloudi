import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { CATEGORY_META } from '@/data/habit-categories';
import { formatCompletionTime, type Completion } from '@/models/completion';

type Props = {
  item: Completion;
  expanded: boolean;
  busy: boolean;
  onToggle: () => void;
  onSaveNote: (note: string) => void;
  onDelete: () => void;
};

export function CompletionRow({ item, expanded, busy, onToggle, onSaveNote, onDelete }: Props) {
  const meta = CATEGORY_META[item.habitCategory] ?? CATEGORY_META.strength;
  const [note, setNote] = useState(item.note ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleToggle = () => {
    setNote(item.note ?? '');
    setConfirmDelete(false);
    onToggle();
  };

  return (
    <View style={styles.row}>
      <View style={[styles.accent, { backgroundColor: meta.color }]} />
      <View style={styles.body}>
        <Pressable
          onPress={handleToggle}
          style={({ pressed }) => [pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${item.habitName}, edit entry`}
        >
          <LinearGradient
            colors={[meta.bgColor, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.content}
          >
            <View style={styles.left}>
              <Text style={styles.habit} numberOfLines={1}>
                {item.habitName}
              </Text>
              <Text style={styles.time}>
                <Text style={{ color: meta.color }}>{meta.label}</Text>
                {'  ·  '}
                {formatCompletionTime(item.completedAt)}
              </Text>
              {!expanded && item.note ? (
                <Text style={styles.note} numberOfLines={2}>
                  “{item.note}”
                </Text>
              ) : null}
            </View>
            <View style={styles.right}>
              <View style={styles.xpBadge}>
                <Ionicons name="flash" size={11} color="#F39C12" />
                <Text style={styles.xpText}>+{item.xpEarned} XP</Text>
              </View>
              <Ionicons
                name={expanded ? 'chevron-up' : 'create-outline'}
                size={16}
                color="#6B7280"
              />
            </View>
          </LinearGradient>
        </Pressable>

        {expanded && (
          <View style={styles.editor}>
            <Text style={styles.editorLabel}>JOURNAL NOTE</Text>
            <TextInput
              style={styles.input}
              value={note}
              onChangeText={setNote}
              placeholder="How did this quest go?"
              placeholderTextColor="#4B5563"
              multiline
              maxLength={280}
              editable={!busy}
            />
            <View style={styles.actions}>
              {busy ? (
                <ActivityIndicator color="#F39C12" />
              ) : confirmDelete ? (
                <>
                  <Text style={styles.confirmText}>Delete and lose {item.xpEarned} XP?</Text>
                  <Pressable
                    style={({ pressed }) => [styles.dangerBtn, pressed && styles.pressed]}
                    onPress={onDelete}
                  >
                    <Text style={styles.dangerBtnText}>Delete</Text>
                  </Pressable>
                  <Pressable onPress={() => setConfirmDelete(false)} hitSlop={8}>
                    <Text style={styles.cancelText}>Keep</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Pressable
                    style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
                    onPress={() => onSaveNote(note)}
                  >
                    <Text style={styles.saveBtnText}>Save</Text>
                  </Pressable>
                  <Pressable onPress={handleToggle} hitSlop={8}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.trashBtn, pressed && styles.pressed]}
                    onPress={() => setConfirmDelete(true)}
                    accessibilityLabel="Delete entry"
                  >
                    <Ionicons name="trash-outline" size={16} color="#E74C3C" />
                  </Pressable>
                </>
              )}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#161622',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  accent: { width: 4 },
  body: { flex: 1 },
  content: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  left: { flex: 1, gap: 3 },
  habit: { fontSize: 14, fontWeight: '700', color: '#F1F1F1' },
  time: { fontSize: 11, color: '#6B7280' },
  note: { fontSize: 12, color: '#8A8FA8', fontStyle: 'italic', marginTop: 2 },
  right: { alignItems: 'flex-end', gap: 8 },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(243,156,18,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  xpText: { fontSize: 12, fontWeight: '700', color: '#F39C12' },
  editor: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 12,
  },
  editorLabel: { fontSize: 10, fontWeight: '800', color: '#4B5563', letterSpacing: 1.5 },
  input: {
    color: '#F1F1F1',
    fontSize: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    padding: 10,
    minHeight: 64,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 34 },
  saveBtn: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveBtnText: { fontSize: 13, fontWeight: '700', color: '#000' },
  cancelText: { fontSize: 13, color: '#8A8FA8' },
  trashBtn: {
    marginLeft: 'auto',
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(231,76,60,0.1)',
  },
  confirmText: { flex: 1, fontSize: 12, color: '#E74C3C' },
  dangerBtn: {
    backgroundColor: '#E74C3C',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  dangerBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  pressed: { opacity: 0.7 },
});

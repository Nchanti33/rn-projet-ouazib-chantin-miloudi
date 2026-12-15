import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CATEGORY_META } from '@/data/habit-categories';
import type { Favorite } from '@/models/favorite';
import { getErrorMessage } from '@/lib/errors';

type Props = {
  favorite: Favorite;
  onOpen: () => void;
  onSaveNote: (note: string) => Promise<void>;
  onRemove: () => Promise<void>;
};

/** Saved quest: tap it to open the quest, use the pencil to write a personal note. */
export function FavoriteRow({ favorite, onOpen, onSaveNote, onRemove }: Props) {
  const meta = CATEGORY_META[favorite.habitCategory] ?? CATEGORY_META.strength;
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      setEditing(false);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not save your note'));
    }
    setBusy(false);
  };

  const toggleEditor = () => {
    setNote(favorite.note ?? '');
    setError(null);
    setEditing(!editing);
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Pressable
          style={({ pressed }) => [styles.main, pressed && styles.pressed]}
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityLabel={`Open ${favorite.habitName}`}
        >
          <View style={[styles.dot, { backgroundColor: meta.color }]} />
          <View style={styles.info}>
            <Text style={styles.name}>{favorite.habitName}</Text>
            <Text style={styles.details}>
              {meta.label} · +{favorite.xpReward} XP
            </Text>
            {!editing && favorite.note ? <Text style={styles.note}>“{favorite.note}”</Text> : null}
          </View>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          onPress={toggleEditor}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel={favorite.note ? 'Edit note' : 'Add a note'}
        >
          <Ionicons name={editing ? 'close' : 'create-outline'} size={18} color="#F39C12" />
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          onPress={() => run(onRemove)}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Remove from saved quests"
        >
          <Ionicons name="heart-dislike-outline" size={18} color="#8A8FA8" />
        </Pressable>
      </View>

      {editing && (
        <View style={styles.editor}>
          <TextInput
            style={styles.input}
            value={note}
            onChangeText={setNote}
            placeholder="e.g. Do it on Monday morning"
            placeholderTextColor="#6B7280"
            multiline
            autoFocus
            maxLength={200}
            editable={!busy}
          />
          <Pressable
            style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
            onPress={() => run(() => onSaveNote(note))}
            disabled={busy}
            accessibilityRole="button"
          >
            {busy ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.saveText}>Save note</Text>
            )}
          </Pressable>
        </View>
      )}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 14, fontWeight: '600', color: '#F1F1F1' },
  details: { fontSize: 12, color: '#8A8FA8' },
  note: { fontSize: 13, color: '#F1F1F1', fontStyle: 'italic', marginTop: 2 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  editor: { gap: 10, alignItems: 'flex-start' },
  input: {
    width: '100%',
    minHeight: 60,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: '#F1F1F1',
    fontSize: 14,
    textAlignVertical: 'top',
  },
  saveBtn: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  saveText: { fontSize: 13, fontWeight: '700', color: '#000' },
  error: { fontSize: 12, color: '#E74C3C' },
  pressed: { opacity: 0.7 },
});

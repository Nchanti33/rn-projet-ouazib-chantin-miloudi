import { type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  label: string;
  hint?: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  color?: string;
  selected: boolean;
  /** "radio": one choice among several. "checkbox": an option on its own. */
  role?: 'radio' | 'checkbox';
  onPress: () => void;
};

export function ChoiceCard({
  label,
  hint,
  icon,
  color = '#F39C12',
  selected,
  role = 'radio',
  onPress,
}: Props) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        selected && { borderColor: color, backgroundColor: `${color}1F` },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={{ checked: selected }}
    >
      {icon && <Ionicons name={icon} size={22} color={color} />}
      <View style={styles.texts}>
        <Text style={styles.label}>{label}</Text>
        {hint && <Text style={styles.hint}>{hint}</Text>}
      </View>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={22}
        color={selected ? color : '#4B5563'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 64,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#161622',
  },
  texts: { flex: 1, gap: 2 },
  label: { fontSize: 16, fontWeight: '700', color: '#F1F1F1' },
  hint: { fontSize: 13, color: '#8A8FA8' },
  pressed: { opacity: 0.8 },
});

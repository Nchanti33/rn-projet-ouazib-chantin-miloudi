import React, { type ComponentProps } from 'react';
import {
  TabList,
  TabSlot,
  TabTrigger,
  Tabs,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <WebNavBar>
          <TabTrigger name="index" href={'/' as Href} asChild>
            <NavButton icon="skull-outline">Quests</NavButton>
          </TabTrigger>
          <TabTrigger name="journal" href="/journal" asChild>
            <NavButton icon="book-outline">Journal</NavButton>
          </TabTrigger>
          <TabTrigger name="leaderboard" href="/leaderboard" asChild>
            <NavButton icon="trophy-outline">Ranking</NavButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <NavButton icon="person-outline">Profile</NavButton>
          </TabTrigger>
        </WebNavBar>
      </TabList>
    </Tabs>
  );
}

function NavButton({
  children,
  icon,
  isFocused,
  ref: _ref,
  ...props
}: TabTriggerSlotProps & { icon: IoniconName }) {
  return (
    <Pressable
      {...(props as React.ComponentProps<typeof Pressable>)}
      style={({ pressed }) => [styles.navBtn, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={15} color={isFocused ? '#F39C12' : '#6B7280'} />
      <Text style={[styles.navBtnText, { color: isFocused ? '#F1F1F1' : '#6B7280' }]}>
        {children}
      </Text>
    </Pressable>
  );
}

function WebNavBar(props: TabListProps) {
  return (
    <View style={styles.navBarOuter}>
      <View style={styles.navBarInner}>
        <View style={styles.brand}>
          <Ionicons name="flame" size={18} color="#F39C12" />
          <Text style={styles.brandText}>QuestLog</Text>
        </View>
        <View style={styles.navLinks}>{props.children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navBarOuter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  navBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161622',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 20,
    width: '100%',
    maxWidth: MaxContentWidth,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginRight: 'auto',
  },
  brandText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F1F1F1',
    letterSpacing: 1,
  },
  navLinks: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  navBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: { opacity: 0.7 },
});

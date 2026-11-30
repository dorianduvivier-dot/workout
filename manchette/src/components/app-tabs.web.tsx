import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, type PressableProps, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/theme';

import { Icon, type IconName, Txt } from './ui';

function TabButton({ isFocused, icon, label, ...props }: TabTriggerSlotProps & { icon: IconName; label: string }) {
  const c = useColors();
  return (
    <Pressable {...(props as PressableProps)} style={styles.tab} accessibilityRole="tab" accessibilityState={{ selected: !!isFocused }}>
      <Icon name={icon} size={24} color={isFocused ? c.primary : c.textTertiary} />
      <Txt variant="caption" weight="600" style={{ color: isFocused ? c.primary : c.textTertiary, fontSize: 11 }}>
        {label}
      </Txt>
    </Pressable>
  );
}

export default function AppTabs() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <View
          // asChild merges styles by spreading objects: pass a flat object, not an array.
          style={StyleSheet.flatten([
            styles.bar,
            { backgroundColor: c.card, borderTopColor: c.separator, paddingBottom: Math.max(insets.bottom, 6) },
          ])}>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="star" label="Mes équipes" />
          </TabTrigger>
          <TabTrigger name="competitions" href="/competitions" asChild>
            <TabButton icon="trophy" label="Compétitions" />
          </TabTrigger>
          <TabTrigger name="recherche" href="/recherche" asChild>
            <TabButton icon="search" label="Rechercher" />
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
});

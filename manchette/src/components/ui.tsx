import * as Haptics from 'expo-haptics';
import { SymbolView } from 'expo-symbols';
import { type ReactNode, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  type TextProps,
  View,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type Palette, radius, space, useColors } from '@/theme';
import { updatedLabel } from '@/utils/format';

// ------------------------------------------------------------------- icons

const ICONS = {
  home: ['house', 'home'],
  homeFill: ['house.fill', 'home'],
  trophy: ['trophy', 'emoji_events'],
  trophyFill: ['trophy.fill', 'emoji_events'],
  search: ['magnifyingglass', 'search'],
  star: ['star', 'star'],
  starFill: ['star.fill', 'star'],
  chevronRight: ['chevron.right', 'chevron_right'],
  chevronLeft: ['chevron.left', 'chevron_left'],
  calendar: ['calendar', 'calendar_month'],
  ranking: ['list.number', 'format_list_numbered'],
  results: ['checkmark.circle', 'check_circle'],
  location: ['mappin.and.ellipse', 'location_on'],
  clock: ['clock', 'schedule'],
  club: ['person.3', 'groups'],
  info: ['info.circle', 'info'],
  external: ['arrow.up.right.square', 'open_in_new'],
  sheet: ['doc.text', 'description'],
  globe: ['globe', 'public'],
  mail: ['envelope', 'mail'],
  whistle: ['flag', 'flag'],
  volleyball: ['volleyball.fill', 'sports_volleyball'],
  refresh: ['arrow.clockwise', 'refresh'],
  close: ['xmark', 'close'],
  week: ['calendar.badge.clock', 'event'],
  map: ['map', 'map'],
  medal: ['medal', 'military_tech'],
  person: ['figure.volleyball', 'sports_volleyball'],
  accessibility: ['figure.roll', 'accessible'],
  ear: ['ear', 'hearing'],
  beach: ['sun.max', 'beach_access'],
  up: ['arrow.up', 'arrow_upward'],
  down: ['arrow.down', 'arrow_downward'],
  trash: ['trash', 'delete'],
  wifiOff: ['wifi.slash', 'wifi_off'],
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color?: string }) {
  const [ios, md] = ICONS[name];
  return <SymbolView name={{ ios, android: md, web: md }} size={size} tintColor={color} />;
}

export function tapFeedback() {
  if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {});
}

// -------------------------------------------------------------------- text

type Variant = 'largeTitle' | 'title' | 'title2' | 'headline' | 'body' | 'callout' | 'subhead' | 'footnote' | 'caption';
type Tone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'link' | 'win' | 'loss' | 'onPrimary';

export function Txt({
  variant = 'body',
  tone = 'primary',
  weight,
  style,
  ...rest
}: TextProps & { variant?: Variant; tone?: Tone; weight?: '400' | '500' | '600' | '700' | '800' }) {
  const c = useColors();
  const color = {
    primary: c.text,
    secondary: c.textSecondary,
    tertiary: c.textTertiary,
    accent: c.accent,
    link: c.primary,
    win: c.win,
    loss: c.loss,
    onPrimary: c.onPrimary,
  }[tone];
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      style={[textStyles[variant], { color }, weight ? { fontWeight: weight } : null, style]}
      {...rest}
    />
  );
}

const textStyles = StyleSheet.create({
  largeTitle: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.5 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.3 },
  title2: { fontSize: 20, lineHeight: 25, fontWeight: '700' },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 21 },
  callout: { fontSize: 15, lineHeight: 20 },
  subhead: { fontSize: 14, lineHeight: 19 },
  footnote: { fontSize: 13, lineHeight: 17 },
  caption: { fontSize: 12, lineHeight: 15 },
});

// ----------------------------------------------------------------- layout

export function Card({ children, style, padded = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }) {
  const c = useColors();
  return (
    <View style={[{ backgroundColor: c.card, borderRadius: radius.lg, padding: padded ? space.lg : 0 }, style]}>
      {children}
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitle}>
      <Txt variant="title2" style={{ flex: 1 }}>
        {title}
      </Txt>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Txt variant="callout" tone="link" weight="600">
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Separator({ inset = space.lg }: { inset?: number }) {
  const c = useColors();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.separator, marginLeft: inset }} />;
}

export function ListGroup({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const items = (Array.isArray(children) ? children.flat() : [children]).filter(Boolean);
  return (
    <Card padded={false} style={[{ overflow: 'hidden' }, style]}>
      {items.map((child, i) => (
        <View key={i}>
          {i > 0 ? <Separator /> : null}
          {child}
        </View>
      ))}
    </Card>
  );
}

export function ListRow({
  title,
  subtitle,
  icon,
  iconColor,
  right,
  onPress,
  chevron = true,
  numberOfLines = 2,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconColor?: string;
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  numberOfLines?: number;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.cardAlt }]}>
      {icon ? (
        <View style={[styles.rowIcon, { backgroundColor: iconColor ? iconColor + '22' : c.primarySoft }]}>
          <Icon name={icon} size={18} color={iconColor ?? c.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="callout" weight="600" numberOfLines={numberOfLines}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="footnote" tone="secondary" numberOfLines={2}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right}
      {onPress && chevron ? <Icon name="chevronRight" size={14} color={c.textTertiary} /> : null}
    </Pressable>
  );
}

export function Pill({
  label,
  color,
  background,
  style,
}: {
  label: string;
  color: string;
  background: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.pill, { backgroundColor: background }, style]}>
      <Text style={[styles.pillText, { color }]} maxFontSizeMultiplier={1.4}>
        {label}
      </Text>
    </View>
  );
}

export function Button({
  label,
  icon,
  onPress,
  kind = 'secondary',
  style,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'plain';
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const bg = kind === 'primary' ? c.primary : kind === 'secondary' ? c.primarySoft : 'transparent';
  const fg = kind === 'primary' ? c.onPrimary : c.primary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: pressed ? 0.75 : 1 }, style]}>
      {icon ? <Icon name={icon} size={16} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }]} numberOfLines={1} maxFontSizeMultiplier={1.4}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const c = useColors();
  return (
    <View style={[styles.segmented, { backgroundColor: c.separator }]} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              if (!active) tapFeedback();
              onChange(o.value);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segment, active && { backgroundColor: c.card, ...shadow(c) }]}>
            <Txt variant="footnote" weight={active ? '700' : '500'} tone={active ? 'primary' : 'secondary'} numberOfLines={1}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chips<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const c = useColors();
  const scroller = useRef<ScrollViewInstance>(null);
  const positions = useRef(new Map<string, number>());
  const selected = String(value);

  // Keep the selected chip visible (e.g. the current round, far to the right).
  useEffect(() => {
    const x = positions.current.get(selected);
    if (x !== undefined) scroller.current?.scrollTo({ x: Math.max(0, x - 24), animated: true });
  }, [selected]);

  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chips}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onLayout={(e) => {
              const x = e.nativeEvent.layout.x;
              positions.current.set(String(o.value), x);
              if (active) scroller.current?.scrollTo({ x: Math.max(0, x - 24), animated: false });
            }}
            onPress={() => {
              if (!active) tapFeedback();
              onChange(o.value);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[
              styles.chip,
              { backgroundColor: active ? c.primary : c.card, borderColor: active ? c.primary : c.separator },
            ]}>
            <Text
              style={[styles.chipText, { color: active ? c.onPrimary : c.text }]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.4}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function shadow(c: Palette): ViewStyle {
  return Platform.select({
    web: { boxShadow: '0 1px 3px rgba(0,0,0,0.12)' } as ViewStyle,
    default: { shadowColor: '#000', shadowOpacity: c.bg === '#0B0F17' ? 0 : 0.1, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  }) as ViewStyle;
}

// ------------------------------------------------------------------ states

export function Loading({ label = 'Chargement…' }: { label?: string }) {
  const c = useColors();
  return (
    <View style={styles.state}>
      <ActivityIndicator color={c.primary} />
      <Txt variant="subhead" tone="secondary">
        {label}
      </Txt>
    </View>
  );
}

export function Empty({
  icon = 'volleyball',
  title,
  message,
  children,
}: {
  icon?: IconName;
  title: string;
  message?: string;
  children?: ReactNode;
}) {
  const c = useColors();
  return (
    <View style={styles.state}>
      <View style={[styles.stateIcon, { backgroundColor: c.primarySoft }]}>
        <Icon name={icon} size={30} color={c.primary} />
      </View>
      <Txt variant="headline" style={{ textAlign: 'center' }}>
        {title}
      </Txt>
      {message ? (
        <Txt variant="subhead" tone="secondary" style={{ textAlign: 'center', maxWidth: 320 }}>
          {message}
        </Txt>
      ) : null}
      {children}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Empty icon="wifiOff" title="Impossible de charger les données" message={message}>
      <Button label="Réessayer" icon="refresh" onPress={onRetry} kind="primary" />
    </Empty>
  );
}

/** "Mis à jour il y a 3 min" plus a hint when the last refresh failed. */
export function UpdatedLine({
  at,
  loading,
  error,
  onRefresh,
}: {
  at?: number;
  loading?: boolean;
  error?: string;
  /** Shown as an "Actualiser" link on the web, where pull-to-refresh does not exist. */
  onRefresh?: () => void;
}) {
  const c = useColors();
  if (!at && !loading) return null;
  return (
    <View style={styles.updated}>
      {loading ? <ActivityIndicator size="small" color={c.textTertiary} /> : null}
      <Txt variant="caption" tone="tertiary" numberOfLines={2} style={{ flexShrink: 1 }}>
        {loading && !at ? 'Chargement…' : updatedLabel(at)}
        {error && at ? ' · hors connexion, dernières données affichées' : ''}
      </Txt>
      {Platform.OS === 'web' && onRefresh && !loading ? (
        <Pressable onPress={onRefresh} accessibilityRole="button" hitSlop={8}>
          <Txt variant="caption" tone="link" weight="600">
            Actualiser
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

// ----------------------------------------------------------------- screens

/** Scrollable screen with pull-to-refresh. `title` adds a large title for tab screens. */
export function Screen({
  children,
  title,
  headerRight,
  refreshing = false,
  onRefresh,
  contentStyle,
}: {
  children: ReactNode;
  title?: string;
  headerRight?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.bg }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshControl={
        onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.textTertiary} /> : undefined
      }
      contentContainerStyle={[
        styles.screen,
        { paddingTop: title ? insets.top + space.md : space.lg, paddingBottom: insets.bottom + 96 },
        contentStyle,
      ]}>
      {title ? (
        <View style={styles.largeTitleRow}>
          <Txt variant="largeTitle" accessibilityRole="header" style={{ flex: 1 }}>
            {title}
          </Txt>
          {headerRight}
        </View>
      ) : null}
      {children}
    </ScrollView>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  color,
  size = 22,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  color?: string;
  size?: number;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 4 })}>
      <Icon name={icon} size={size} color={color ?? c.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: space.lg, gap: space.lg, maxWidth: 720, width: '100%', alignSelf: 'center' },
  largeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: -space.xs },
  sectionTitle: { flexDirection: 'row', alignItems: 'flex-end', marginTop: space.sm, marginBottom: -space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 52 },
  rowIcon: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, alignSelf: 'flex-start' },
  pillText: { fontSize: 12, fontWeight: '700' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: space.lg,
    paddingVertical: 10,
    borderRadius: radius.md,
    minHeight: 40,
  },
  buttonText: { fontSize: 15, fontWeight: '600' },
  segmented: { flexDirection: 'row', borderRadius: 10, padding: 2 },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, borderRadius: 8 },
  chips: { gap: space.sm, paddingRight: space.lg },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  chipText: { fontSize: 14, fontWeight: '600' },
  state: { alignItems: 'center', justifyContent: 'center', gap: space.md, paddingVertical: space.xxl, paddingHorizontal: space.lg },
  stateIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  updated: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -space.sm },
});

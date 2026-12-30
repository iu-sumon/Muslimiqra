import { useState, type ReactElement, type ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View, type RefreshControlProps, type StyleProp, type ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import { IconButton } from './buttons';
import { ChevronLeft, ChevronRight, type LucideIcon } from './icons';

/** Keeps lines readable and cards sensible on tablets and the web. */
export const MAX_WIDTH = 680;
export const TAB_BAR_SPACE = 92;

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  /** Tab roots have no back button and a larger title. */
  root?: boolean;
  right?: ReactNode;
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function AppHeader({ title, subtitle, root, right }: AppHeaderProps) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
      {root ? null : <IconButton icon={ChevronLeft} label={t('common.back')} onPress={goBack} tone="surface" />}
      <View style={styles.headerText}>
        <AppText variant={root ? 'h1' : 'h2'} accessibilityRole="header" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** Pull to refresh for a `ScrollView`. Nothing when there is nothing to refresh. */
export function usePullToRefresh(onRefresh?: () => Promise<unknown>): ReactElement<RefreshControlProps> | undefined {
  const [refreshing, setRefreshing] = useState(false);
  const { colors } = useTheme();
  if (!onRefresh) return undefined;
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void onRefresh().finally(() => setRefreshing(false));
      }}
      tintColor={colors.accentText}
      colors={[colors.accentText]}
      progressBackgroundColor={colors.elevated}
    />
  );
}

interface ScreenProps extends AppHeaderProps {
  children: ReactNode;
  /** Set to false when the content brings its own scrolling list. */
  scroll?: boolean;
  /** Enables pull to refresh. */
  onRefresh?: () => Promise<unknown>;
}

export function Screen({ children, scroll = true, onRefresh, ...header }: ScreenProps) {
  const refreshControl = usePullToRefresh(onRefresh);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = insets.bottom + (header.root ? TAB_BAR_SPACE : spacing.xxl);
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <AppHeader {...header} />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottom }]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.fill}>{children}</View>
      )}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.surface }, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.section}>
      <AppText variant="h2" accessibilityRole="header" style={styles.flex}>
        {title}
      </AppText>
      {action && onAction ? (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={onAction} style={({ pressed }) => pressed && styles.pressed}>
          <AppText variant="label" color="accentText">
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  /** Shown before the chevron, or instead of it when there is no `onPress`. */
  right?: ReactNode;
  value?: string;
  onPress?: () => void;
  last?: boolean;
  selected?: boolean;
  danger?: boolean;
}

export function ListRow({ title, subtitle, icon: Icon, right, value, onPress, last, selected, danger }: ListRowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      {Icon ? (
        <View style={[styles.rowIcon, { backgroundColor: danger ? colors.dangerSoft : colors.accentSoft }]}>
          <Icon size={19} color={danger ? colors.danger : colors.accentText} />
        </View>
      ) : null}
      <View style={styles.flex}>
        <AppText variant="label" color={danger ? 'danger' : selected ? 'accentText' : 'text'}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {value ? (
        <AppText variant="caption" color="textSecondary" style={styles.rowValue} numberOfLines={2} align="right">
          {value}
        </AppText>
      ) : null}
      {right}
      {onPress && !right ? <ChevronRight size={18} color={colors.textSecondary} /> : null}
    </>
  );
  const frame = [styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }];
  if (!onPress) return <View style={frame}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={({ pressed }) => [frame, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
  },
  headerText: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, gap: spacing.lg, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  card: { borderRadius: radius.lg, padding: spacing.lg },
  section: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingVertical: spacing.md },
  rowIcon: { width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  rowValue: { maxWidth: '45%' },
});

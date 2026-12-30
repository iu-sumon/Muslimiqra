import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import { IconButton } from './buttons';
import { Close } from './icons';
import { MAX_WIDTH } from './layout';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

const DISMISS_DISTANCE = 110;

export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const duration = useReducedMotion() ? 0 : 240;
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);
  const offset = useSharedValue(height);

  const unmount = useCallback(() => setMounted(false), []);

  useEffect(() => {
    if (visible) {
      offset.set(withTiming(0, { duration }));
    } else {
      offset.set(
        withTiming(height, { duration }, (finished) => {
          if (finished) scheduleOnRN(unmount);
        }),
      );
    }
  }, [visible, height, duration, offset, unmount]);

  const drag = Gesture.Pan()
    .onUpdate((e) => {
      offset.set(Math.max(0, e.translationY));
    })
    .onEnd((e) => {
      if (e.translationY > DISMISS_DISTANCE || e.velocityY > 900) scheduleOnRN(onClose);
      else offset.set(withTiming(0, { duration: 160 }));
    });

  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, offset.get() / height) }));

  if (!mounted) return null;
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.fill}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, scrim]}>
          <Pressable accessibilityLabel={t('common.close')} style={styles.fill} onPress={onClose} />
        </Animated.View>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.anchor} pointerEvents="box-none">
          <Animated.View
            accessibilityViewIsModal
            style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border, maxHeight: height * 0.85 }, panel]}
          >
            <GestureDetector gesture={drag}>
              <View>
                <View style={[styles.handle, { backgroundColor: colors.track }]} />
                <View style={styles.header}>
                  <AppText variant="h2" accessibilityRole="header" style={styles.title}>
                    {title}
                  </AppText>
                  <IconButton icon={Close} label={t('common.close')} onPress={onClose} />
                </View>
              </View>
            </GestureDetector>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
            >
              {children}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  anchor: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.xl, paddingRight: spacing.md, paddingVertical: spacing.sm },
  title: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, gap: spacing.lg },
});

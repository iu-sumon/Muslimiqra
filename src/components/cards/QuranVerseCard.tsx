import { memo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, IconButton } from '@/components/common';
import { Bookmark, Ellipsis, Pause, Play, Share } from '@/components/common/icons';
import { useIsReciting, useRecitationPlaying } from '@/features/quran/recitation';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { toArabicDigits } from '@/utils/number';

interface QuranVerseCardProps {
  surah: number;
  ayah: number;
  arabic: string;
  transliteration: string | null;
  translation: string | null;
  arabicSize: number;
  translationSize: number;
  bookmarked: boolean;
  sajda: boolean;
  onPlay: (ayah: number) => void;
  onShare: (ayah: number) => void;
  onBookmark: (ayah: number) => void;
  onOpenMenu: (ayah: number) => void;
}

// Anek Bangla has no ā, ḥ or ʿ. The system font draws the whole line, so single letters do not change shape.
const LATIN_FONT = Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, sans-serif' });
const ACTION = 38;

export const QuranVerseCard = memo(function QuranVerseCard(props: QuranVerseCardProps) {
  const { surah, ayah, translationSize } = props;
  const { t, num } = useI18n();
  const { colors } = useTheme();
  const reciting = useIsReciting(surah, ayah);
  const playing = useRecitationPlaying() && reciting;
  const ref = num(`${surah}:${ayah}`);
  // Every other verse sits on a tinted panel, which keeps the place while scrolling.
  const background = reciting ? colors.accentSoft : ayah % 2 ? colors.surface : 'transparent';
  return (
    <View style={[styles.verse, { backgroundColor: background }]}>
      <View style={styles.top}>
        <AppText variant="title" color="accentText">
          {num(ayah)}.
        </AppText>
        <View style={styles.flex}>
          {props.sajda ? (
            <AppText variant="caption" color="accentText">
              {t('quran.sajda')}
            </AppText>
          ) : null}
        </View>
        <IconButton icon={Share} size={ACTION} ink="accent" label={t('quran.shareVerse', { ref })} onPress={() => props.onShare(ayah)} />
        <IconButton icon={playing ? Pause : Play} size={ACTION} ink="accent" label={t(playing ? 'quran.pauseVerse' : 'quran.playVerse', { ref })} onPress={() => props.onPlay(ayah)} />
        <IconButton
          icon={Bookmark}
          size={ACTION}
          ink="accent"
          active={props.bookmarked}
          label={t(props.bookmarked ? 'quran.unbookmarkVerse' : 'quran.bookmarkVerse', { ref })}
          onPress={() => props.onBookmark(ayah)}
        />
        <IconButton icon={Ellipsis} size={ACTION} ink="accent" label={t('quran.options', { ref })} onPress={() => props.onOpenMenu(ayah)} />
      </View>
      <ArabicText size={props.arabicSize}>
        {props.arabic}
        {' \u06DD'}
        {toArabicDigits(ayah)}
      </ArabicText>
      {props.transliteration ? (
        <AppText color="accentText" style={{ fontFamily: LATIN_FONT, fontSize: translationSize, lineHeight: translationSize * 1.6 }}>
          {props.transliteration}
        </AppText>
      ) : null}
      {props.translation ? (
        <AppText color="textSecondary" style={{ fontSize: translationSize, lineHeight: translationSize * 1.8 }}>
          {props.translation}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  verse: { marginHorizontal: spacing.lg, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.lg, gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginRight: -spacing.sm },
});

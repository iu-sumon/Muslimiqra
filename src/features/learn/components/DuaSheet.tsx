import { DuaCard } from '@/components/cards/DuaCard';
import { BottomSheet } from '@/components/common';
import { getByKey } from '@/features/dua/data';
import { useI18n } from '@/i18n';

/** Shows one bundled dua over the current page. */
export function DuaSheet({ duaKey, title, onClose }: { duaKey: string | null; title?: string; onClose: () => void }) {
  const { t } = useI18n();
  const dua = duaKey ? getByKey(duaKey) : null;
  return (
    <BottomSheet visible={dua !== null} onClose={onClose} title={title ?? t('home.dua')}>
      {dua ? <DuaCard dua={dua} /> : null}
    </BottomSheet>
  );
}

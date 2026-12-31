/**
 * The part of the card that loads by itself. If it fails, only this part shows an error, and the rest of the list stays.
 */
import { useEsimCardUsage } from '@hooks/queries/useEsimsQueries';
import { formatDataSize } from '@utils/format';
import { useStableTranslation } from '@utils/memoization';
import React, { memo } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import UsageBar from '../UsageBar';
import { useEsimCard } from './context';
import { EsimCardUsageSkeleton } from './EsimCardUsageSkeleton';

export const EsimCardUsage = memo(function EsimCardUsage() {
  const { esim, isVisible } = useEsimCard();
  const stableT = useStableTranslation();

  // Not visible means no request. When the user scrolls back, the answer is still in the cache.
  const { data: usage, isLoading, refetch } = useEsimCardUsage(esim.iccid, isVisible);

  // The skeleton has the same height as the real content, so the list does not jump when the data arrives.
  if (isLoading || (!usage && !isVisible)) return <EsimCardUsageSkeleton />;

  if (!usage) {
    return (
      <TouchableOpacity onPress={() => refetch()} accessibilityRole="button">
        <Text>{stableT('esim.usage_load_error')}</Text>
        <Text>{stableT('esim.usage_tap_retry')}</Text>
      </TouchableOpacity>
    );
  }

  // An unlimited package has no total. A bar would have nothing to show.
  if (usage.is_unlimited) return <Text>{stableT('global.unlimited')}</Text>;

  return (
    <>
      <Text>
        {formatDataSize(usage.remaining)} {stableT('global.of')} {formatDataSize(usage.total)}
      </Text>
      <UsageBar used={usage.total - usage.remaining} total={usage.total} />
    </>
  );
});

/**
 * The list of the user's eSIMs. The screen knows which cards are visible, and each card loads its own usage.
 * Filters, top-ups and styles are left out here.
 */
import EsimCard from '@components/esims/EsimCard';
import EsimSelectionSheet from '@components/esims/EsimSelectionSheet';
import { ListLayout } from '@components/layout/ListLayout';
import { useEsims } from '@hooks/queries/useEsimsQueries';
import { useAutoDetectCurrentSim } from '@hooks/useAutoDetectCurrentSim';
import type { EsimListItemVM } from '@services/EsimService';
import { useStableTranslation } from '@utils/memoization';
import { NavigationService } from '@utils/navigation';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import type { ViewToken } from 'react-native';

// Half of the card for a tenth of a second. When the user scrolls fast, the cards that only fly by do not send a request.
const VIEWABILITY = { itemVisiblePercentThreshold: 50, minimumViewTime: 100 };

const keyExtractor = (esim: EsimListItemVM) => esim.iccid;

export default function MyEsimsScreen() {
  const stableT = useStableTranslation();
  const [visibleIccids, setVisibleIccids] = useState<Set<string>>(new Set());
  const { data: esims = [], isLoading, error, refetch } = useEsims();
  const { detect, question, answer, dismiss } = useAutoDetectCurrentSim();

  // On every visit and not only the first one. The user can land in another country while the app is still open.
  useFocusEffect(
    useCallback(() => {
      void detect();
    }, [detect])
  );

  // FlatList does not allow this function to change, so it must not depend on anything.
  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    setVisibleIccids(new Set(viewableItems.map(token => (token.item as EsimListItemVM).iccid)));
  }, []);

  const renderEsim = useCallback(
    (esim: EsimListItemVM) => (
      <EsimCard
        esim={esim}
        isVisible={visibleIccids.has(esim.iccid)}
        onPress={() => NavigationService.navigateToEsimDetail(esim.iccid)}
      >
        <EsimCard.Header />
        <EsimCard.Usage />
        <EsimCard.Expiry />
      </EsimCard>
    ),
    [visibleIccids]
  );

  return (
    <>
      <ListLayout
        title={stableT('esim.title')}
        data={esims}
        renderItem={renderEsim}
        keyExtractor={keyExtractor}
        loading={isLoading}
        error={error?.message}
        onRefresh={refetch}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={VIEWABILITY}
      />

      <EsimSelectionSheet
        visible={question !== null}
        esims={question?.candidates ?? []}
        countryCode={question?.countryCode ?? ''}
        onSelect={answer}
        onCancel={dismiss}
      />
    </>
  );
}

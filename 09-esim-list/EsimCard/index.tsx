/**
 * A card made of parts. Each screen puts together the parts it needs, so the card does not collect
 * options such as showUsage, showExpiry and hideHeader.
 */
import React, { memo, useMemo } from 'react';
import { TouchableOpacity } from 'react-native';
import { EsimCardContext, type EsimCardContextValue } from './context';
import { EsimCardExpiry } from './EsimCardExpiry';
import { EsimCardHeader } from './EsimCardHeader';
import { EsimCardUsage } from './EsimCardUsage';

interface EsimCardProps extends EsimCardContextValue {
  children: React.ReactNode;
  onPress?: () => void;
}

const EsimCardRoot = memo(function EsimCardRoot({ esim, isVisible, children, onPress }: EsimCardProps) {
  const value = useMemo(() => ({ esim, isVisible }), [esim, isVisible]);

  return (
    <EsimCardContext.Provider value={value}>
      {/* A screen reader reads this one sentence and not every number on the card separately. */}
      <TouchableOpacity
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${esim.country} eSIM, ${esim.status}`}
      >
        {children}
      </TouchableOpacity>
    </EsimCardContext.Provider>
  );
});

const EsimCard = Object.assign(EsimCardRoot, {
  Header: EsimCardHeader,
  Usage: EsimCardUsage,
  Expiry: EsimCardExpiry,
});

export default EsimCard;

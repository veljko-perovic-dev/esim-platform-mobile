/**
 * How the parts of a card get their eSIM. The screen passes it once, to the card, and not to every part.
 */
import { createContext, useContext } from 'react';
import type { EsimData } from './types';

export interface EsimCardContextValue {
  esim: EsimData;
  isVisible: boolean;
}

export const EsimCardContext = createContext<EsimCardContextValue | null>(null);

export const useEsimCard = () => {
  const context = useContext(EsimCardContext);
  if (!context) throw new Error('EsimCard parts must be used inside EsimCard');
  return context;
};

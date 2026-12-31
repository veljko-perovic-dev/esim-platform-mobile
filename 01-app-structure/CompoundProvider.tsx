/**
 * Puts a list of providers one inside another, so the code does not have to be nested nine levels deep.
 */
import React from 'react';

type Provider = React.ComponentType<{ children: React.ReactNode }>;

interface CompoundProviderProps {
  providers: Provider[];
  children: React.ReactNode;
}

// It starts from the end of the list, so the first provider ends up on the outside.
export const CompoundProvider: React.FC<CompoundProviderProps> = ({ providers, children }) => (
  <>{providers.reduceRight((inner, Provider) => <Provider>{inner}</Provider>, children)}</>
);

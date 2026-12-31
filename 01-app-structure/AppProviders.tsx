/**
 * All shared state of the app, in one list.
 */
import React from 'react';
import { AuthProvider } from '../auth/AuthContext';
import { AuthFlowProvider } from '../auth/AuthFlowContext';
import { LockProvider } from '../auth/LockContext';
import { SecurityProvider } from '../auth/SecurityContext';
import { ModalProvider } from '../ModalService';
import { OrgProvider } from '../OrgContext';
import { PurchaseProvider } from '../PurchaseStore';
import { QueryProvider } from '../query/QueryProvider';
import { ThemeProvider } from '../ThemeContext';
import { CompoundProvider } from './CompoundProvider';

// The order matters. React runs the effects of inner components first, so everyone below AuthProvider
// is already listening when it says for the first time who is logged in.
const appProviders = [
  QueryProvider,
  AuthProvider,
  SecurityProvider,
  LockProvider,
  AuthFlowProvider,
  OrgProvider,
  ThemeProvider,
  PurchaseProvider,
  ModalProvider,
];

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CompoundProvider providers={appProviders}>{children}</CompoundProvider>
);

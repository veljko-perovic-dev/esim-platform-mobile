/**
 * Catches a crash while a screen is being drawn. Without it, one missing field closes the whole app.
 * React has no hook for this, so it has to be a class.
 */
import { ErrorFallback } from '@components/error/ErrorFallback';
import { errorService } from '@services/error/ErrorService';
import { ErrorCategory, ErrorSeverity } from '@services/error/types';
import { NavigationService } from '@utils/navigation';
import { t } from 'i18next';
import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface FeatureErrorBoundaryProps {
  children: ReactNode;
  /** The name of the screen, for the user and for the report. */
  featureName: string;
}

interface FeatureErrorBoundaryState {
  hasError: boolean;
}

export class FeatureErrorBoundary extends Component<FeatureErrorBoundaryProps, FeatureErrorBoundaryState> {
  override state: FeatureErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): FeatureErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    errorService.handleError(error, ErrorCategory.UNKNOWN, ErrorSeverity.HIGH, {
      feature: this.props.featureName,
      componentStack: errorInfo.componentStack,
    });
  }

  private reset = () => this.setState({ hasError: false });

  // If the same data breaks the screen again, "try again" does not help, so there is also a way out.
  private goBack = () => {
    this.reset();
    NavigationService.goBack();
  };

  override render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <ErrorFallback
        title={t('errors.error_boundary.feature_title', { feature: this.props.featureName })}
        message={t('errors.error_boundary.feature_message')}
        primaryAction={{ label: t('errors.error_boundary.try_again'), onPress: this.reset }}
        secondaryAction={{ label: t('errors.error_boundary.go_back'), onPress: this.goBack }}
      />
    );
  }
}

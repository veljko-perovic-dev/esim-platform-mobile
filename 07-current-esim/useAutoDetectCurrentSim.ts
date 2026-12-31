/**
 * Connects the detection with a screen. The screen gets a list of eSIMs only when the user has to choose.
 */
import { saveEsimPreference } from '@services/CurrentSimPreferencesStore';
import { detectCurrentSim, setCurrentSim } from '@services/CurrentSimService';
import { handleError } from '@services/error/errorHelpers';
import { ErrorCategory, ErrorSeverity } from '@services/error/types';
import type { EsimListItemVM } from '@services/EsimService';
import { queryKeys } from '@services/query/QueryKeys';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

interface Question {
  candidates: EsimListItemVM[];
  countryCode: string;
}

export function useAutoDetectCurrentSim() {
  const queryClient = useQueryClient();
  const [question, setQuestion] = useState<Question | null>(null);

  const detect = useCallback(async () => {
    try {
      const result = await detectCurrentSim();

      if (result.type === 'ask-user') setQuestion(result);
      if (result.type === 'selected' && !result.esim.is_current) {
        await queryClient.invalidateQueries({ queryKey: queryKeys.esims.all });
      }
    } catch (error) {
      // The user did not ask for this, so there is no reason to interrupt them because it failed.
      handleError(detect, error, ErrorCategory.BUSINESS_LOGIC, ErrorSeverity.LOW);
    }
  }, [queryClient]);

  const answer = useCallback(
    async (esim: EsimListItemVM) => {
      if (!question) return;
      setQuestion(null);

      try {
        await setCurrentSim(esim, 'manual');
        // Saved for this country only. Next month in another country, the same user can choose another eSIM.
        await saveEsimPreference({
          countryCode: question.countryCode,
          iccid: esim.iccid,
          packageId: esim.package_id ?? '',
          selectedAt: new Date().toISOString(),
        });
        await queryClient.invalidateQueries({ queryKey: queryKeys.esims.all });
      } catch (error) {
        handleError(answer, error, ErrorCategory.BUSINESS_LOGIC, ErrorSeverity.MEDIUM);
      }
    },
    [question, queryClient]
  );

  const dismiss = useCallback(() => setQuestion(null), []);

  return { detect, question, answer, dismiss };
}

/**
 * How screens read eSIMs. Each kind of data changes at its own speed, so each one has its own staleTime.
 */
import { fetchEsimDetail, fetchEsimUsage, fetchMyEsims } from '@services/EsimService';
import { queryKeys } from '@services/query/QueryKeys';
import { useQuery } from '@tanstack/react-query';

/** The list comes without data usage, because usage is slow: the API has to ask the eSIM provider. */
export const useEsims = () =>
  useQuery({
    queryKey: queryKeys.esims.list(),
    queryFn: () => fetchMyEsims(),
    staleTime: 2 * 60 * 1000,
  });

/** Usage for one card. "enabled" stays false until the card is on the screen. */
export const useEsimCardUsage = (iccid: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.esims.usage(iccid),
    queryFn: () => fetchEsimUsage(iccid),
    enabled: !!iccid && enabled,
    // The user is spending data right now, so this number gets old faster than anything else.
    staleTime: 30 * 1000,
    retry: 1,
  });

export const useEsimDetail = (iccid: string) =>
  useQuery({
    queryKey: queryKeys.esims.detail(iccid),
    queryFn: () => fetchEsimDetail(iccid),
    enabled: !!iccid,
    staleTime: 60 * 1000,
  });

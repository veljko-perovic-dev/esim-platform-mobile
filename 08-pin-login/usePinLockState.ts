/**
 * The countdown on the PIN screen while the account is locked.
 */
import { useStableTranslation } from '@utils/memoization';
import { useCallback, useEffect, useState } from 'react';

export function usePinLockState() {
  const stableT = useStableTranslation();
  const [lockedUntil, setLockedUntil] = useState<Date | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const lock = useCallback((until: Date) => {
    setSecondsLeft(getSecondsUntil(until));
    setLockedUntil(until);
  }, []);

  useEffect(() => {
    if (!lockedUntil) return;

    // Counted from the end time, and not by taking one second away on each tick.
    // The timer stops in the background, so the second way would show too much time when the user comes back.
    const interval = setInterval(() => {
      const left = getSecondsUntil(lockedUntil);
      setSecondsLeft(left);
      if (left === 0) setLockedUntil(null);
    }, 1000);

    return () => clearInterval(interval);
  }, [lockedUntil]);

  const time = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`;

  return {
    isLocked: lockedUntil !== null,
    message: lockedUntil ? stableT('auth.pin_locked_countdown', { time }) : null,
    lock,
  };
}

function getSecondsUntil(date: Date): number {
  return Math.max(0, Math.ceil((date.getTime() - Date.now()) / 1000));
}

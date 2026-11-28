import { useEffect, useState } from 'react';
import { getCountdownBreakdown, type CountdownBreakdown } from '@/lib/ist';

export function useCountdown(confirmationDeadlineUtc: string, createdAtUtc?: string): CountdownBreakdown {
  const [breakdown, setBreakdown] = useState<CountdownBreakdown>(() =>
    getCountdownBreakdown(confirmationDeadlineUtc, createdAtUtc)
  );

  useEffect(() => {
    setBreakdown(getCountdownBreakdown(confirmationDeadlineUtc, createdAtUtc));

    const timer = window.setInterval(() => {
      setBreakdown(getCountdownBreakdown(confirmationDeadlineUtc, createdAtUtc));
    }, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setBreakdown(getCountdownBreakdown(confirmationDeadlineUtc, createdAtUtc));
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [confirmationDeadlineUtc, createdAtUtc]);

  return breakdown;
}

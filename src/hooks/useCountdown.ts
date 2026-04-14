import { useEffect, useState } from 'react';

interface CountdownResult {
  minutes: number;
  seconds: number;
  isExpired: boolean;
  totalSeconds: number;
}

export function useCountdown(expiresAt: string): CountdownResult {
  const getTimeLeft = () => Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));

  const [totalSeconds, setTotalSeconds] = useState(getTimeLeft);

  useEffect(() => {
    setTotalSeconds(getTimeLeft());
    const interval = setInterval(() => {
      const left = getTimeLeft();
      setTotalSeconds(left);
      if (left === 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
    isExpired: totalSeconds === 0,
    totalSeconds,
  };
}

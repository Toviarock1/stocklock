import { useEffect } from 'react';
import { useCountdown } from '../hooks/useCountdown';

interface CountdownTimerProps {
  expiresAt: string;
  onExpire: () => void;
}

export function CountdownTimer({ expiresAt, onExpire }: CountdownTimerProps) {
  const { minutes, seconds, isExpired, totalSeconds } = useCountdown(expiresAt);

  useEffect(() => {
    if (isExpired) onExpire();
  }, [isExpired, onExpire]);

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const isUrgent = totalSeconds < 60;

  if (isExpired) {
    return (
      <div className="text-center">
        <span className="text-red-400 font-semibold text-lg">Reservation expired</span>
      </div>
    );
  }

  return (
    <div className={`text-center font-mono text-3xl font-bold ${isUrgent ? 'text-red-400' : 'text-white'}`}>
      {mm}:{ss}
    </div>
  );
}

import { useEffect, useState } from 'react';

/** Number that counts from `from` to `to`, after `delay` ms, slowing down at the end. */
export function useCountUp(from: number, to: number, duration: number, delay = 0): number {
  const [value, setValue] = useState(from);

  useEffect(() => {
    let frame = 0;
    const startAt = Date.now() + delay;

    const tick = () => {
      const progress = Math.min(1, Math.max(0, (Date.now() - startAt) / duration));
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(from + (to - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to, duration, delay]);

  return value;
}

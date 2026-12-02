import { useEffect, useState } from 'react';
import type { TouchControlsMode } from '../types/settings';

/** Decide se os controles de toque aparecem (auto = detecta ponteiro "grosso"). */
export function useShowTouch(mode: TouchControlsMode): boolean {
  const query = '(pointer: coarse)';
  const [coarse, setCoarse] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const fn = () => setCoarse(mq.matches);
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);
  if (mode === 'always') return true;
  if (mode === 'never') return false;
  return coarse;
}

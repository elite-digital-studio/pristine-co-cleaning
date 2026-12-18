import { useEffect, useState } from 'react';
import { edmontonClock } from './booking-store';

// Slots start on whole hours. Refresh across midnight, DST and suspended tabs.
export function useEdmonton() {
  const [clock, setClock] = useState(() => edmontonClock());
  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      setClock(edmontonClock());
      timer = window.setTimeout(sync, 3600000 - (Date.now() % 3600000) + 50);
    }
    sync();
    window.addEventListener('pageshow', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pageshow', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return clock;
}

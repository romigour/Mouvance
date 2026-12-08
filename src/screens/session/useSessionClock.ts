import { useEffect, useRef } from "react";

/** Appelle `onTick` chaque seconde tant que `active` est vrai ; s'arrête sinon et au démontage. */
export function useSessionClock(onTick: () => void, active: boolean): void {
  const tickRef = useRef(onTick);
  useEffect(() => {
    tickRef.current = onTick;
  });
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => tickRef.current(), 1000);
    return () => clearInterval(id);
  }, [active]);
}

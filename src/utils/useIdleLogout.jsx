// utils/useIdleLogout.js
import { useEffect, useRef, useCallback } from 'react';

const DEFAULT_EVENTS = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];

/**
 * Idle timer with pre-warning.
 *
 * @param {object} options
 * @param {number} options.timeout        // total idle time in ms (e.g. 40 * 60 * 1000)
 * @param {number} options.warningDuration // how long before timeout to show warning (e.g. 20 * 1000)
 * @param {function} options.onWarning    // called once when we enter warning window
 * @param {function} options.onTimeout    // called when we actually time out
 */
export default function useIdleLogout({
  timeout,
  warningDuration = 20 * 1000,
  onWarning,
  onTimeout
}) {
  const lastActiveRef = useRef(Date.now());
  const warningShownRef = useRef(false);
  const intervalIdRef = useRef(null);

  const resetIdle = useCallback(() => {
    lastActiveRef.current = Date.now();
    warningShownRef.current = false;
  }, []);

  useEffect(() => {
    const handleActivity = () => {
      resetIdle();
    };

    DEFAULT_EVENTS.forEach((ev) =>
      window.addEventListener(ev, handleActivity, { passive: true })
    );

    intervalIdRef.current = window.setInterval(() => {
      const now = Date.now();
      const idleFor = now - lastActiveRef.current;

      // Enter warning window
      if (!warningShownRef.current && idleFor >= timeout - warningDuration) {
        warningShownRef.current = true;
        onWarning?.();
      }

      // Hard timeout
      if (idleFor >= timeout) {
        onTimeout?.();
      }
    }, 1000);

    return () => {
      DEFAULT_EVENTS.forEach((ev) =>
        window.removeEventListener(ev, handleActivity)
      );
      window.clearInterval(intervalIdRef.current);
    };
  }, [timeout, warningDuration, onWarning, onTimeout, resetIdle]);

  return { resetIdle };
}

import { useCallback, useEffect, useRef } from 'react';

const ACTIVITY_EVENTS = [
  'mousemove',
  'mousedown',
  'keydown',
  'scroll',
  'touchstart',
  'click'
];

export default function useIdleLogout({
  timeout,
  warningDuration,
  onWarning,
  onTimeout,
  enabled = true
}) {
  const warningTimerRef = useRef(null);
  const timeoutTimerRef = useRef(null);
  const lastActivityRef = useRef(Date.now());
  const lastResetRef = useRef(0);

  const clearTimers = useCallback(() => {
    if (warningTimerRef.current) {
      window.clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }

    if (timeoutTimerRef.current) {
      window.clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
  }, []);

  const resetIdle = useCallback(() => {
    clearTimers();

    if (!enabled) return;

    lastActivityRef.current = Date.now();

    const warningAfter = Math.max(0, timeout - warningDuration);

    warningTimerRef.current = window.setTimeout(() => {
      onWarning?.();
    }, warningAfter);

    timeoutTimerRef.current = window.setTimeout(() => {
      onTimeout?.();
    }, timeout);
  }, [clearTimers, enabled, onTimeout, onWarning, timeout, warningDuration]);

  useEffect(() => {
    if (!enabled) {
      clearTimers();
      return undefined;
    }

    resetIdle();

    const handleActivity = () => {
      /**
       * Throttle reset to avoid resetting hundreds of times during mouse movement.
       */
      const now = Date.now();

      if (now - lastResetRef.current < 1000) return;

      lastResetRef.current = now;
      resetIdle();
    };

    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity, {
        passive: true
      });
    });

    return () => {
      ACTIVITY_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });

      clearTimers();
    };
  }, [clearTimers, enabled, resetIdle]);

  return {
    resetIdle,
    lastActivityRef
  };
}
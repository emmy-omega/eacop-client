// useIdleLogout.js
import { useRef, useEffect } from 'react';

function useIdleLogout(onIdle, idleTime = 60000) {
    const timerId = useRef(null);

    const resetTimer = () => {
        if (timerId.current) clearTimeout(timerId.current);
        timerId.current = setTimeout(onIdle, idleTime);
    };

    useEffect(() => {
        const events = ['mousemove', 'keydown', 'click', 'scroll'];
        events.forEach((event) => window.addEventListener(event, resetTimer));

        // Initialize the timer when the hook is mounted
        resetTimer();

        return () => {
            events.forEach((event) => window.removeEventListener(event, resetTimer));
            if (timerId.current) clearTimeout(timerId.current);
        };
    }, []);

    return;
}

export default useIdleLogout;

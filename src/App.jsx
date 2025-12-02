// App.jsx
import React, { useEffect, useState } from 'react';
import { RouterProvider } from 'react-router-dom';

import ThemeCustomization from 'themes';
import useIdleLogout from 'utils/useIdleLogout';
import SessionTimeoutModal from 'utils/SessionTimeoutModal';
import SessionExpiredModal from 'utils/SessionExpiredModal'; // keep for “hard” expiry

import Locales from 'components/Locales';
import RTLLayout from 'components/RTLLayout';
import ScrollTop from 'components/ScrollTop';
import Snackbar from 'components/@extended/Snackbar';
import Notistack from 'components/third-party/Notistack';
import { UserProvider } from 'contexts/UserContext';

import useAuth from 'hooks/useAuth';
import router from 'routes';

import { ensureFreshToken } from './keycloak'; // <-- import from the file you showed

function App() {
  const { logout } = useAuth();

  // 1) Pre-timeout warning modal
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(20);

  // 2) Hard session-expired modal (e.g. when you get a 401)
  const [sessionExpired, setSessionExpired] = useState(false);

  const WARNING_SECONDS = 20;
  const IDLE_TIMEOUT_MS = 40 * 60 * 1000; // 40 minutes

  const { resetIdle } = useIdleLogout({
    timeout: IDLE_TIMEOUT_MS,
    warningDuration: WARNING_SECONDS * 1000,
    onWarning: () => {
      setCountdown(WARNING_SECONDS);
      setShowWarning(true);
    },
    onTimeout: () => {
      // If user ignored the warning for full 20 seconds
      setShowWarning(false);
      setSessionExpired(true);
      logout();
    }
  });

  // Countdown effect for the warning modal
  useEffect(() => {
    if (!showWarning) return;

    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          // Let the useIdleLogout onTimeout handle the actual logout when timeout hits.
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [showWarning]);

  const handleStayLoggedIn = async () => {
    try {
      // This uses the refresh_token behind the scenes
      await ensureFreshToken();

      // Reset idle timer & close modal
      resetIdle();
      setShowWarning(false);
    } catch (err) {
      console.error('Failed to refresh token on StayLoggedIn', err);
      // If refresh fails, treat it as expired
      setShowWarning(false);
      setSessionExpired(true);
      logout();
    }
  };

  const handleLogoutNow = () => {
    setShowWarning(false);
    setSessionExpired(false);
    logout();
  };

  const handleReLogin = () => {
    // Your existing behaviour for the “Session Expired” modal
    setSessionExpired(false);
    logout();
  };

  return (
    <>
      <ThemeCustomization>
        <RTLLayout>
          <Locales>
            <ScrollTop>
              <UserProvider>
                <Notistack>
                  <RouterProvider router={router} />
                  <Snackbar />
                </Notistack>
              </UserProvider>
            </ScrollTop>
          </Locales>
        </RTLLayout>
      </ThemeCustomization>

      {/* Warning before logout – with countdown + refresh */}
      <SessionTimeoutModal
        open={showWarning}
        secondsLeft={countdown}
        onStayLoggedIn={handleStayLoggedIn}
        onLogout={handleLogoutNow}
      />

      {/* Final “you’re logged out” modal – reuse your existing one */}
      {sessionExpired && (
        <SessionExpiredModal open={sessionExpired} onReLogin={handleReLogin} />
      )}
    </>
  );
}

export default App;

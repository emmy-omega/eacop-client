import React, { useEffect, useState } from 'react';
import { RouterProvider } from 'react-router-dom';

import ThemeCustomization from 'themes';
import useIdleLogout from 'utils/useIdleLogout';

import SessionTimeoutModal from 'utils/SessionTimeoutModal';
import SessionExpiredModal from 'utils/SessionExpiredModal';

import Locales from 'components/Locales';
import RTLLayout from 'components/RTLLayout';
import ScrollTop from 'components/ScrollTop';
import Snackbar from 'components/@extended/Snackbar';
import Notistack from 'components/third-party/Notistack';
import { UserProvider } from 'contexts/UserContext';

import useAuth from 'hooks/useAuth';
import router from 'routes';

import { ensureFreshToken } from './keycloak';

function App() {
  const { logout, isLoggedIn } = useAuth();

  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(20);
  const [sessionExpired, setSessionExpired] = useState(false);

  const WARNING_SECONDS = 20;
  const IDLE_TIMEOUT_MS = 40 * 60 * 1000;

  const { resetIdle } = useIdleLogout({
    enabled: isLoggedIn,
    timeout: IDLE_TIMEOUT_MS,
    warningDuration: WARNING_SECONDS * 1000,
    onWarning: () => {
      setCountdown(WARNING_SECONDS);
      setShowWarning(true);
    },
    onTimeout: () => {
      setShowWarning(false);
      setSessionExpired(true);
      logout({ redirect: false });
    }
  });

  useEffect(() => {
    const handleSessionExpired = () => {
      setShowWarning(false);
      setSessionExpired(true);
      logout({ redirect: false });
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);

    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired);
    };
  }, [logout]);

  useEffect(() => {
    if (!showWarning) return undefined;

    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [showWarning]);

  const handleStayLoggedIn = async () => {
    try {
      const ok = await ensureFreshToken();

      if (!ok) {
        throw new Error('No valid token after refresh');
      }

      resetIdle();
      setShowWarning(false);
      setSessionExpired(false);
      setCountdown(WARNING_SECONDS);
    } catch (err) {
      console.error('Failed to refresh token on StayLoggedIn', err);

      setShowWarning(false);
      setSessionExpired(true);
      logout({ redirect: false });
    }
  };

  const handleLogoutNow = () => {
    setShowWarning(false);
    setSessionExpired(false);
    logout({ redirect: true });
  };

  const handleReLogin = () => {
    setSessionExpired(false);
    logout({ redirect: true });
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

      <SessionTimeoutModal
        open={showWarning}
        secondsLeft={countdown}
        onStayLoggedIn={handleStayLoggedIn}
        onLogout={handleLogoutNow}
      />

      {sessionExpired && (
        <SessionExpiredModal
          open={sessionExpired}
          onReLogin={handleReLogin}
        />
      )}
    </>
  );
}

export default App;
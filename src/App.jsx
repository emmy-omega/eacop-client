// src/App.js
import React, { useState } from 'react';
import { RouterProvider } from 'react-router-dom';

import ThemeCustomization from 'themes';
import useIdleLogout from 'utils/useIdleLogout';
import SessionExpiredModal from 'utils/SessionExpiredModal';

import Locales from 'components/Locales';
import RTLLayout from 'components/RTLLayout';
import ScrollTop from 'components/ScrollTop';
import Snackbar from 'components/@extended/Snackbar';
import Notistack from 'components/third-party/Notistack';
import { UserProvider } from 'contexts/UserContext';

import useAuth from 'hooks/useAuth';  // ← switched
import router from 'routes';

function App() {
  const { logout } = useAuth();
  const [sessionExpired, setSessionExpired] = useState(false);

  // Idle logout after 5 hours
  useIdleLogout(() => setSessionExpired(true), 18_000_000);

  const handleReLogin = () => {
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

      {sessionExpired && (
        <SessionExpiredModal open={sessionExpired} onReLogin={handleReLogin} />
      )}
    </>
  );
}

export default App;

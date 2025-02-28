// App.js
import { RouterProvider } from 'react-router-dom';
import React, { useState } from 'react';
import ThemeCustomization from 'themes';
import useIdleLogout from 'utils/useIdleLogout';
import SessionExpiredModal from 'utils/SessionExpiredModal';
import { useAuth0 } from 'contexts/Auth0Context';
import Locales from 'components/Locales';
import RTLLayout from 'components/RTLLayout';
import ScrollTop from 'components/ScrollTop';
import Snackbar from 'components/@extended/Snackbar';
import Notistack from 'components/third-party/Notistack';
import { UserProvider } from 'contexts/UserContext';
import './modules/auction/css/SearchPage.css';
import './modules/auction/css/PlanPage.css';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import router from 'routes';

export default function App() {
  const { logout } = useAuth0();
  const [sessionExpired, setSessionExpired] = useState(false);

  //timer here
  useIdleLogout(() => {
    setSessionExpired(true);
  }, 120000);

  const handleReLogin = () => {
    logout({ returnTo: window.location.origin });
  };

  return (
    <>
      {/* Your existing component tree */}
      <ThemeCustomization>
        <RTLLayout>
          <Locales>
            <ScrollTop>
              <UserProvider>
                <>
                  <Notistack>
                    <RouterProvider router={router} />
                    <Snackbar />
                  </Notistack>
                </>
              </UserProvider>
            </ScrollTop>
          </Locales>
        </RTLLayout>
      </ThemeCustomization>

      {/* Render the modal when the session has expired */}
      {sessionExpired && (
        <SessionExpiredModal open={sessionExpired} onReLogin={handleReLogin} />
      )}
    </>
  );
}

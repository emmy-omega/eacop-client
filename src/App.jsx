import { RouterProvider } from 'react-router-dom';

// project import
import ThemeCustomization from 'themes';

import Locales from 'components/Locales';
import RTLLayout from 'components/RTLLayout';
import ScrollTop from 'components/ScrollTop';
import Snackbar from 'components/@extended/Snackbar';
import Notistack from 'components/third-party/Notistack';
import { Auth0Provider as AuthProvider } from 'contexts/Auth0Context';
import router from 'routes';

import { UserProvider } from 'contexts/UserContext';
import './modules/auction/css/SearchPage.css';
import './modules/auction/css/PlanPage.css';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";


// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

export default function App() {
  return (
    <ThemeCustomization>
      <RTLLayout>
        <Locales>
          <ScrollTop>
            <AuthProvider>
              <UserProvider>
                <>
                  <Notistack>
                    <RouterProvider router={router} />
                    <Snackbar />
                  </Notistack>
                </>
              </UserProvider>
            </AuthProvider>
          </ScrollTop>
        </Locales>
      </RTLLayout>
    </ThemeCustomization>
  );
}

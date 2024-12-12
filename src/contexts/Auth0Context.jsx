import React, { createContext, useEffect, useReducer } from 'react';

// reducer - state management
import { LOGIN } from 'contexts/auth-reducer/actions';
import authReducer from 'contexts/auth-reducer/auth';

// project import
import Loader from 'components/Loader';

import { useKeycloak } from '@react-keycloak/web';

const initialState = {
  isLoggedIn: false,
  isInitialized: false,
  user: null
};

// ==============================|| AUTH0 CONTEXT & PROVIDER ||============================== //

const Auth0Context = createContext(null);

export const Auth0Provider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const { keycloak, initialized } = useKeycloak();

  useEffect(() => {
    const init = async () => {
      const isLoggedIn = keycloak.authenticated;
      if (isLoggedIn) {
        // Refresh the token if it's about to expire
        await keycloak.updateToken(30); // Refresh if the token expires in the next 30 seconds

        // Load use profile after ensuring the token is valid
        const user = await keycloak.loadUserProfile();

        // Retrieve user roles from keycloak
        const roles = keycloak.tokenParsed.realm_access?.roles || [];

        dispatch({
          type: LOGIN,
          payload: {
            isLoggedIn: true,
            isInitialized: initialized,
            user: {
              id: user?.id,
              email: user?.email,
              username: user?.username,
              roles: roles
            }
          }
        });
      }
    };
    init();
  }, [keycloak, initialized]);

  if (!state.isInitialized) {
    return <Loader />;
  }

  return <Auth0Context.Provider value={{ state, dispatch }}>{children}</Auth0Context.Provider>;
};

export default Auth0Context;

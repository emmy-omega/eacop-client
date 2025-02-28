// Auth0Context.jsx
import React, { createContext, useContext, useEffect, useReducer } from 'react';
import keycloak from 'keycloak';
import Loader from 'components/Loader';
import { LOGIN } from 'contexts/auth-reducer/actions';
import authReducer from 'contexts/auth-reducer/auth';

const initialState = {
  isLoggedIn: false,
  isInitialized: false,
  user: null
};

const Auth0Context = createContext(null);

export const Auth0Provider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const init = async () => {
      try {
        const authenticated = await keycloak.init({
          onLoad: 'login-required',
          checkLoginIframe: false
        });
        if (authenticated) {
          keycloak.onTokenExpired = async () => {
            await keycloak.updateToken(30); // Refresh token if expiring in next 30 seconds
          };

          const user = await keycloak.loadUserProfile();
          const roles = keycloak.tokenParsed.realm_access?.roles || [];
          dispatch({
            type: LOGIN,
            payload: {
              isLoggedIn: true,
              isInitialized: true,
              user: {
                id: user?.id,
                email: user?.email,
                username: user?.username,
                firstName: user?.firstName,
                lastName: user?.lastName,
                roles: roles
              }
            }
          });
        }
      } catch (error) {
        console.error('Keycloak initialization failed', error);
      }
    };
    init();
  }, []);

  if (!state.isInitialized) {
    return <Loader />;
  }

  // Optional: Add logout functionality
  const logout = (options) => {
    keycloak.logout(options);
  };

  return <Auth0Context.Provider value={{ state, dispatch, logout }}>{children}</Auth0Context.Provider>;
};

// Custom hook for accessing the Auth0 context
export const useAuth0 = () => useContext(Auth0Context);

export default Auth0Context;

// src/contexts/AuthProvider.jsx
import React, { createContext, useContext, useEffect, useReducer } from 'react';
import keycloak, { initKeycloak } from 'keycloak';
import Loader from 'components/Loader';
import authReducer, {
  LOGIN,
  LOGOUT,
  INITIALIZED
} from 'contexts/auth-reducer/auth';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, {
    isLoggedIn: false,
    isInitialized: false,
    user: null
  });

  useEffect(() => {
    (async () => {
      try {
        const authenticated = await initKeycloak();
        if (authenticated) {
          const profile = await keycloak.loadUserProfile();
          dispatch({
            type: LOGIN,
            payload: {
              user: {
                id: profile.id,
                username: profile.username,
                email: profile.email,
                firstName: profile.firstName,
                lastName: profile.lastName,
                roles: keycloak.tokenParsed?.realm_access?.roles || []
              }
            }
          });
        }
      } catch (error) {
        console.error('Keycloak init failed', error);
      } finally {
        dispatch({ type: INITIALIZED });
      }
    })();
  }, []);

  const login = () => keycloak.login({ redirectUri: `${window.location.origin}/dashboard` });
  const logout = () => {
    keycloak.logout({ redirectUri: `${window.location.origin}/login` });
    dispatch({ type: LOGOUT });
  };

  if (!state.isInitialized) return <Loader />;

  // <-- include dispatch here!
  return (
    <AuthContext.Provider value={{ ...state, login, logout, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}

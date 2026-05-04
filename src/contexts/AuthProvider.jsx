import React, { createContext, useContext, useEffect, useReducer } from 'react';
import keycloak, {
  initKeycloak,
  getLoginRedirectUri,
  getLogoutRedirectUri
} from 'keycloak';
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
    let mounted = true;

    (async () => {
      try {
        const authenticated = await initKeycloak();

        if (!mounted) return;

        if (authenticated) {
          const parsed = keycloak.tokenParsed || {};

          // Dispatch login immediately from token
          dispatch({
            type: LOGIN,
            payload: {
              user: {
                id: parsed.sub || '',
                username: parsed.preferred_username || '',
                email: parsed.email || '',
                firstName: parsed.given_name || '',
                lastName: parsed.family_name || '',
                roles: parsed?.realm_access?.roles || []
              }
            }
          });

          // Try to enhance from profile, but do NOT fail login if profile call fails
          try {
            const profile = await keycloak.loadUserProfile();

            if (!mounted) return;

            dispatch({
              type: LOGIN,
              payload: {
                user: {
                  id: profile.id || parsed.sub || '',
                  username: profile.username || parsed.preferred_username || '',
                  email: profile.email || parsed.email || '',
                  firstName: profile.firstName || parsed.given_name || '',
                  lastName: profile.lastName || parsed.family_name || '',
                  roles: parsed?.realm_access?.roles || []
                }
              }
            });
          } catch (profileError) {
            console.warn('Keycloak profile load failed, continuing with token data', profileError);
          }
        }
      } catch (error) {
        console.error('Keycloak init failed', error);
      } finally {
        if (mounted) {
          dispatch({ type: INITIALIZED });
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const login = () => keycloak.login({ redirectUri: getLoginRedirectUri() });

  const logout = () => {
    dispatch({ type: LOGOUT });
    keycloak.logout({ redirectUri: getLogoutRedirectUri() });
  };

  if (!state.isInitialized) return <Loader />;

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
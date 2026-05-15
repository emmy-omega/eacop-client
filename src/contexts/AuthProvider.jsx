import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer
} from 'react';

import keycloak, {
  clearKeycloakSession,
  clearRefreshTimer,
  clearStoredTokens,
  getLoginRedirectUri,
  getLogoutRedirectUri,
  getStoredUserFromToken,
  initKeycloak,
  writeStoredTokens
} from 'keycloak';

import Loader from 'components/Loader';

import authReducer, {
  INITIALIZED,
  LOGIN,
  LOGOUT
} from 'contexts/auth-reducer/auth';

export const AuthContext = createContext(null);

const initialAuthState = {
  isLoggedIn: false,
  isInitialized: false,
  user: null
};

function userFromToken(profile = null) {
  const parsed = keycloak.tokenParsed || {};

  return {
    id: profile?.id || parsed.sub || '',
    username: profile?.username || parsed.preferred_username || '',
    email: profile?.email || parsed.email || '',
    firstName: profile?.firstName || parsed.given_name || '',
    lastName: profile?.lastName || parsed.family_name || '',
    roles: parsed?.realm_access?.roles || []
  };
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);

  useEffect(() => {
    let mounted = true;

    async function bootstrapAuth() {
      /**
       * Immediate restoration from stored access token.
       * This is the key part that prevents ProtectedRoute from seeing a blank user
       * during browser refresh.
       */
      const storedUser = getStoredUserFromToken();

      if (storedUser && mounted) {
        dispatch({
          type: LOGIN,
          payload: {
            user: storedUser
          }
        });
      }

      try {
        const authenticated = await initKeycloak();

        if (!mounted) return;

        if (!authenticated) {
          dispatch({ type: INITIALIZED });
          return;
        }

        writeStoredTokens();

        dispatch({
          type: LOGIN,
          payload: {
            user: userFromToken()
          }
        });

        try {
          const profile = await keycloak.loadUserProfile();

          if (!mounted) return;

          dispatch({
            type: LOGIN,
            payload: {
              user: userFromToken(profile)
            }
          });
        } catch (profileError) {
          console.warn(
            '[AuthProvider] Keycloak profile load failed, continuing with token data',
            profileError
          );
        }
      } catch (error) {
        console.error('[AuthProvider] auth bootstrap failed', error);

        clearKeycloakSession();
      } finally {
        if (mounted) {
          dispatch({ type: INITIALIZED });
        }
      }
    }

    bootstrapAuth();

    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(() => {
    return keycloak.login({
      redirectUri: getLoginRedirectUri()
    });
  }, []);

  const logout = useCallback((options = {}) => {
    const { redirect = true } = options;

    dispatch({ type: LOGOUT });

    clearRefreshTimer();
    clearStoredTokens();

    if (!redirect) {
      try {
        keycloak.clearToken();
      } catch {
        // ignore
      }

      return Promise.resolve();
    }

    return keycloak.logout({
      redirectUri: getLogoutRedirectUri()
    });
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      login,
      logout,
      dispatch
    }),
    [state, login, logout]
  );

  if (!state.isInitialized) {
    return <Loader />;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used within <AuthProvider>');
  }

  return ctx;
}
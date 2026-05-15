import Keycloak from 'keycloak-js';

const V = (value) => String(value || '').trim();

const url = V(import.meta.env.VITE_KC_URL);
const realm = V(import.meta.env.VITE_KC_REALM);
const clientId = V(import.meta.env.VITE_KC_CLIENT);
const BASE_URL = import.meta.env.BASE_URL || '/';

const keycloak = new Keycloak({ url, realm, clientId });

export const STORAGE_KEY = 'eacop_kc_tokens';

const MIN_VALIDITY = 120;
const SAFETY_MARGIN_SECONDS = 15;
const INITIAL_TTL_FALLBACK_SECONDS = 300;

let initPromise = null;
let refreshTimer = null;
let eventsBound = false;
let readyResolved = false;
let resolveReady = () => {};

export const keycloakReady = new Promise((resolve) => {
  resolveReady = resolve;
});

function resolveKeycloakReady() {
  if (!readyResolved) {
    readyResolved = true;
    resolveReady();
  }
}

function getStorage() {
  return window.sessionStorage;
}

function buildAppUrl(path = '') {
  const cleanBase = String(BASE_URL || '/').replace(/\/+$/, '');
  const cleanPath = String(path || '').replace(/^\/+/, '');
  const joined = cleanPath ? `${cleanBase}/${cleanPath}` : cleanBase || '/';

  return new URL(joined, window.location.origin).toString();
}

function decodeJwt(token) {
  try {
    const [, payload] = String(token || '').split('.');
    if (!payload) return null;

    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );

    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isTokenValid(token, minValiditySeconds = 0) {
  const parsed = decodeJwt(token);

  if (!parsed?.exp) return false;

  const now = Math.floor(Date.now() / 1000);
  return parsed.exp - now > minValiditySeconds;
}

export function readStoredTokens() {
  try {
    const raw = getStorage().getItem(STORAGE_KEY);
    if (!raw) return null;

    const stored = JSON.parse(raw);

    if (!stored?.token || !stored?.refreshToken) {
      clearStoredTokens();
      return null;
    }

    /**
     * Important:
     * Do not reject the stored session merely because the refresh token
     * cannot be decoded manually. Let Keycloak/server validate refresh token.
     */
    return stored;
  } catch {
    clearStoredTokens();
    return null;
  }
}

export function clearStoredTokens() {
  try {
    getStorage().removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function writeStoredTokens() {
  try {
    if (!keycloak.token || !keycloak.refreshToken) return;

    getStorage().setItem(
      STORAGE_KEY,
      JSON.stringify({
        token: keycloak.token,
        refreshToken: keycloak.refreshToken,
        idToken: keycloak.idToken || null,
        timeSkew: typeof keycloak.timeSkew === 'number' ? keycloak.timeSkew : 0,
        savedAt: Date.now()
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function clearRefreshTimer() {
  if (refreshTimer) {
    window.clearTimeout(refreshTimer);
    refreshTimer = null;
  }
}

function restoreKeycloakFromStoredTokens(stored) {
  if (!stored?.token || !stored?.refreshToken) return false;

  const tokenParsed = decodeJwt(stored.token);
  const refreshTokenParsed = decodeJwt(stored.refreshToken);
  const idTokenParsed = decodeJwt(stored.idToken);

  keycloak.token = stored.token;
  keycloak.refreshToken = stored.refreshToken;
  keycloak.idToken = stored.idToken || undefined;
  keycloak.tokenParsed = tokenParsed || undefined;
  keycloak.refreshTokenParsed = refreshTokenParsed || undefined;
  keycloak.idTokenParsed = idTokenParsed || undefined;
  keycloak.timeSkew = typeof stored.timeSkew === 'number' ? stored.timeSkew : 0;
  keycloak.authenticated = isTokenValid(stored.token, 0);

  return Boolean(keycloak.token && keycloak.refreshToken);
}

export function getStoredUserFromToken() {
  const stored = readStoredTokens();
  const parsed = decodeJwt(stored?.token);

  if (!stored?.token || !parsed || !isTokenValid(stored.token, 0)) {
    return null;
  }

  return {
    id: parsed.sub || '',
    username: parsed.preferred_username || '',
    email: parsed.email || '',
    firstName: parsed.given_name || '',
    lastName: parsed.family_name || '',
    roles: parsed?.realm_access?.roles || []
  };
}

export function hasUsableStoredAccessToken(minValiditySeconds = 0) {
  const stored = readStoredTokens();
  return Boolean(stored?.token && isTokenValid(stored.token, minValiditySeconds));
}

export function getToken() {
  return keycloak.token || readStoredTokens()?.token || null;
}

export function getRefreshToken() {
  return keycloak.refreshToken || readStoredTokens()?.refreshToken || null;
}

function bindKeycloakEvents() {
  if (eventsBound) return;

  eventsBound = true;

  keycloak.onAuthSuccess = () => {
    writeStoredTokens();
  };

  keycloak.onAuthRefreshSuccess = () => {
    writeStoredTokens();
  };

  keycloak.onTokenExpired = () => {
    ensureFreshToken(30);
  };

  keycloak.onAuthRefreshError = () => {
    clearRefreshTimer();
    clearStoredTokens();
  };

  keycloak.onAuthLogout = () => {
    clearRefreshTimer();
    clearStoredTokens();
  };
}

function getTokenExpirySeconds() {
  const parsed = keycloak.tokenParsed || decodeJwt(keycloak.token);

  if (!parsed?.exp) {
    return Math.floor(Date.now() / 1000) + INITIAL_TTL_FALLBACK_SECONDS;
  }

  return parsed.exp;
}

function scheduleRefresh() {
  clearRefreshTimer();

  if (!keycloak.token) return;

  const scheduleNext = () => {
    const now = Math.floor(Date.now() / 1000);
    const exp = getTokenExpirySeconds();

    const secondsUntilRefresh = Math.max(
      10,
      exp - now - (MIN_VALIDITY + SAFETY_MARGIN_SECONDS)
    );

    refreshTimer = window.setTimeout(async () => {
      const ok = await ensureFreshToken(MIN_VALIDITY);

      if (ok) {
        scheduleNext();
      }
    }, secondsUntilRefresh * 1000);
  };

  scheduleNext();
}

export async function ensureFreshToken(minValiditySeconds = MIN_VALIDITY) {
  await keycloakReady;

  const stored = readStoredTokens();

  if (!keycloak.token && stored?.token && stored?.refreshToken) {
    restoreKeycloakFromStoredTokens(stored);
  }

  if (!keycloak.token) {
    return false;
  }

  try {
    await keycloak.updateToken(minValiditySeconds);
    writeStoredTokens();
    return Boolean(keycloak.token);
  } catch (error) {
    /**
     * Critical:
     * If the access token is still valid, do not log out just because refresh failed.
     */
    if (isTokenValid(keycloak.token, 5)) {
      writeStoredTokens();
      return true;
    }

    console.error('[Keycloak] token refresh failed and access token is no longer valid', error);

    clearRefreshTimer();
    clearStoredTokens();

    return false;
  }
}

export async function initKeycloak() {
  if (initPromise) return initPromise;

  bindKeycloakEvents();

  initPromise = (async () => {
    const stored = readStoredTokens();

    /**
     * Restore immediately so route guards and Axios can see a token while
     * Keycloak initialization completes.
     */
    if (stored?.token && stored?.refreshToken) {
      restoreKeycloakFromStoredTokens(stored);
    }

    try {
      const authenticated = await keycloak.init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        checkLoginIframe: false,
        silentCheckSsoRedirectUri: buildAppUrl('silent-check-sso.html'),

        token: stored?.token,
        refreshToken: stored?.refreshToken,
        idToken: stored?.idToken,
        timeSkew: typeof stored?.timeSkew === 'number' ? stored.timeSkew : undefined
      });

      /**
       * If Keycloak says authenticated, validate/refresh normally.
       */
      if (authenticated) {
        const fresh = await ensureFreshToken(30);

        if (fresh) {
          writeStoredTokens();
          scheduleRefresh();
          return true;
        }
      }

      /**
       * Fallback:
       * If check-sso failed but our stored access token is still valid,
       * keep the user logged in. This prevents refresh logout when SSO iframe
       * or check-sso is unreliable.
       */
      if (stored?.token && isTokenValid(stored.token, 5)) {
        restoreKeycloakFromStoredTokens(stored);
        writeStoredTokens();
        scheduleRefresh();
        return true;
      }

      clearRefreshTimer();
      clearStoredTokens();
      return false;
    } catch (error) {
      /**
       * Fallback for browser refresh:
       * If Keycloak init throws but the access token is still valid,
       * preserve the user session instead of forcing logout.
       */
      if (stored?.token && isTokenValid(stored.token, 5)) {
        console.warn('[Keycloak] init failed, using valid stored access token fallback', error);

        restoreKeycloakFromStoredTokens(stored);
        writeStoredTokens();
        scheduleRefresh();

        return true;
      }

      console.error('[Keycloak] init failed and no valid stored token exists', error);

      clearRefreshTimer();
      clearStoredTokens();

      return false;
    } finally {
      resolveKeycloakReady();
    }
  })();

  return initPromise;
}

export function clearKeycloakSession() {
  clearRefreshTimer();
  clearStoredTokens();

  try {
    keycloak.clearToken();
  } catch {
    // ignore
  }
}

export const getLoginRedirectUri = () => window.location.href;

export const getLogoutRedirectUri = () => buildAppUrl('login');

export default keycloak;
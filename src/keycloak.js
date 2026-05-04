import Keycloak from 'keycloak-js';

const V = (x) => String(x || '').trim();

const url = V(import.meta.env.VITE_KC_URL);
const realm = V(import.meta.env.VITE_KC_REALM);
const clientId = V(import.meta.env.VITE_KC_CLIENT);
const BASE_URL = import.meta.env.BASE_URL || '/';

const keycloak = new Keycloak({ url, realm, clientId });

const MIN_VALIDITY = 120;
const INITIAL_TTL_FALLBACK = 300;
const SAFETY_MARGIN = 15;
const STORAGE_KEY = 'eacop_kc_tokens';

let resolveReady = () => {};
let refreshTimer = null;
let eventsBound = false;

export const keycloakReady = new Promise((resolve) => {
  resolveReady = resolve;
});

const buildAppUrl = (path = '') =>
  new URL(`${BASE_URL}${path}`.replace(/\/{2,}/g, '/'), window.location.origin).toString();

const readStoredTokens = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const clearStoredTokens = () => {
  sessionStorage.removeItem(STORAGE_KEY);
};

const writeStoredTokens = () => {
  if (!keycloak.token || !keycloak.refreshToken) {
    clearStoredTokens();
    return;
  }

  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      token: keycloak.token,
      refreshToken: keycloak.refreshToken,
      idToken: keycloak.idToken || null,
      timeSkew: typeof keycloak.timeSkew === 'number' ? keycloak.timeSkew : 0
    })
  );
};

const bindKeycloakEvents = () => {
  if (eventsBound) return;
  eventsBound = true;

  keycloak.onAuthSuccess = () => {
    writeStoredTokens();
  };

  keycloak.onAuthRefreshSuccess = () => {
    writeStoredTokens();
  };

  keycloak.onAuthLogout = () => {
    clearStoredTokens();
  };

  keycloak.onAuthError = () => {
    clearStoredTokens();
  };

  keycloak.onAuthRefreshError = () => {
    clearStoredTokens();
  };
};

export const getToken = () => keycloak.token || readStoredTokens()?.token || null;

export async function ensureFreshToken(min = MIN_VALIDITY) {
  await keycloakReady;

  if (!keycloak.token) return false;

  try {
    await keycloak.updateToken(min);
    writeStoredTokens();
    return !!keycloak.token;
  } catch (err) {
    console.error('ensureFreshToken: failed to refresh token', err);
    clearStoredTokens();
    return false;
  }
}

async function refreshOnce(min = MIN_VALIDITY) {
  try {
    if (!keycloak.token) return false;
    await keycloak.updateToken(min);
    writeStoredTokens();
    return true;
  } catch (err) {
    console.error('scheduleRefresh: failed to refresh token', err);
    clearStoredTokens();
    return false;
  }
}

function scheduleRefresh() {
  if (refreshTimer) {
    clearTimeout(refreshTimer);
  }

  const tick = async () => {
    const ok = await refreshOnce(MIN_VALIDITY);

    if (!keycloak.token || !ok) {
      console.warn('Token missing or refresh failed; stopping refresh loop');
      return;
    }

    const now = Math.floor(Date.now() / 1000);
    const exp = keycloak.tokenParsed?.exp ?? now + INITIAL_TTL_FALLBACK;

    const secondsUntilRefresh = Math.max(
      5,
      exp - now - (MIN_VALIDITY + SAFETY_MARGIN)
    );

    refreshTimer = setTimeout(tick, secondsUntilRefresh * 1000);
  };

  refreshTimer = setTimeout(tick, 5000);
}

export async function initKeycloak() {
  bindKeycloakEvents();

  const stored = readStoredTokens();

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

    if (authenticated) {
      writeStoredTokens();
      scheduleRefresh();
    } else {
      clearStoredTokens();
    }

    return authenticated;
  } finally {
    resolveReady();
  }
}

export const getLoginRedirectUri = () => window.location.href;
export const getLogoutRedirectUri = () => buildAppUrl('login');

export default keycloak;
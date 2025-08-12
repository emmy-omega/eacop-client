// keycloak.js
import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url:      import.meta.env.VITE_KC_URL,
  realm:    import.meta.env.VITE_KC_REALM,
  clientId: import.meta.env.VITE_KC_CLIENT
});

const MIN_VALIDITY = 180;

export const getToken = () => keycloak.token || null;

export const isTokenFresh = (buffer = 180) =>
  !!keycloak.tokenParsed &&
  (keycloak.tokenParsed.exp * 1000 - Date.now()) / 1000 > buffer;

export async function initKeycloak() {
  const res = await keycloak.init({
    onLoad: 'check-sso',
    pkceMethod: 'S256',
    checkLoginIframe: false,
    tokenMinValidity: MIN_VALIDITY,
    enableLogging: true
  });

  // DEV-ONLY: log and expose quick copy helpers
  if (import.meta.env.DEV) {
    const t = keycloak.token;
    // Print the full token once on init
    // (avoid doing this in prod; it's sensitive!)
    // eslint-disable-next-line no-console
    console.info('[Keycloak][DEV] Access token:', t);
    // Also store on window for quick access in the console
    // e.g. `copy(window.kcToken)` to copy it
    window.kcToken = t;
    window.kcIdToken = keycloak.idToken;

    // Optional: keep window.kcToken updated after refresh
    keycloak.onAuthRefreshSuccess = () => {
      window.kcToken = keycloak.token;
      window.kcIdToken = keycloak.idToken;
      console.info('[Keycloak][DEV] Token refreshed:', keycloak.token);
    };
  }

  return res;
}

export async function copyTokenToClipboard() {
  const t = getToken();
  if (t) {
    await navigator.clipboard.writeText(t);
    if (import.meta.env.DEV) console.info('[Keycloak][DEV] Token copied to clipboard');
  } else {
    console.warn('[Keycloak] No token available to copy');
  }
}

export default keycloak;

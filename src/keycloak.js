// keycloak.js
import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url:      import.meta.env.VITE_KC_URL,
  realm:    import.meta.env.VITE_KC_REALM,
  clientId: import.meta.env.VITE_KC_CLIENT
});

const MIN_VALIDITY = 70;            // seconds token must still be valid after refresh

export const getToken = () => keycloak.token || null;

/** True if JWT still has > `buffer` seconds of life left */
export const isTokenFresh = (buffer = 30) =>
  !!keycloak.tokenParsed &&
  (keycloak.tokenParsed.exp * 1000 - Date.now()) / 1000 > buffer;

/** Call once at app start‑up */
export function initKeycloak() {
  return keycloak.init({
    onLoad: 'check-sso',            // keeps user logged–in after page‑refresh
    pkceMethod: 'S256',
    checkLoginIframe: false,        // we refresh only on API calls
    tokenMinValidity: MIN_VALIDITY,
    enableLogging: true
  });
}

export default keycloak;

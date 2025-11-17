// src/keycloak.js
import Keycloak from 'keycloak-js';

// Small helper to avoid undefined / null
const V = (x) => String(x || '').trim();

// Pull config from Vite env
const url      = V(import.meta.env.VITE_KC_URL);
const realm    = V(import.meta.env.VITE_KC_REALM);
const clientId = V(import.meta.env.VITE_KC_CLIENT);

// Main Keycloak instance
const keycloak = new Keycloak({ url, realm, clientId });

// We’ll refresh the token whenever it has < 120 seconds of validity left
const MIN_VALIDITY = 120; // 2 minutes
const INITIAL_TTL_FALLBACK = 300; // 5 minutes if exp is missing

let resolveReady;

// Promise used by other code to wait for Keycloak init
export const keycloakReady = new Promise((resolve) => {
  resolveReady = resolve;
});

// Convenience getter – use in axios / fetch wrappers
export const getToken = () => keycloak.token || null;

// One-off “make sure token is fresh before a call”
export async function ensureFreshToken(min = MIN_VALIDITY) {
  await keycloakReady;
  if (!keycloak.token) return;

  try {
    await keycloak.updateToken(min);
  } catch (err) {
    console.error('ensureFreshToken: failed to refresh token', err);
    // Don’t clear token here, we just log and continue.
    // If the session is really dead, the next API call will 401 and you can handle it.
  }
}

// Internal helper: run a single refresh attempt
async function refreshOnce(min = MIN_VALIDITY) {
  try {
    if (!keycloak.token) return false;
    await keycloak.updateToken(min);
    return true;
  } catch (err) {
    console.error('scheduleRefresh: failed to refresh token', err);
    return false;
  }
}

// Background refresh loop – keeps token alive while the Keycloak session is valid
function scheduleRefresh() {
  const tick = async () => {
    const ok = await refreshOnce(MIN_VALIDITY);

    // If we don’t have a token or refresh fails consistently, stop the loop
    if (!keycloak.token || !ok) {
      console.warn('Token missing or refresh failed; stopping refresh loop');
      return;
    }

    const now = Math.floor(Date.now() / 1000);
    const exp = keycloak.tokenParsed?.exp ?? now + INITIAL_TTL_FALLBACK;

    // When to refresh next:
    // exp - now = seconds until expiry
    // we subtract MIN_VALIDITY (2 min) and add a 15s safety window
    const secondsUntilRefresh = Math.max(
      5,
      exp - now - MIN_VALIDITY + 15
    );

    setTimeout(tick, secondsUntilRefresh * 1000);
  };

  // First check 5 seconds after init
  setTimeout(tick, 5000);
}

// Call this once from your auth bootstrap (AuthProvider)
export async function initKeycloak() {
  try {
    const authenticated = await keycloak.init({
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      checkLoginIframe: false,
      silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`
    });

    return authenticated;
  } finally {
    scheduleRefresh();
    if (resolveReady) resolveReady();
  }
}

export default keycloak;

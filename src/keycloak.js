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
const SAFETY_MARGIN = 15; // seconds before MIN_VALIDITY to refresh again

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
  if (!keycloak.token) return false;

  try {
    const refreshed = await keycloak.updateToken(min);
    return refreshed; // true if refreshed, false if still valid
  } catch (err) {
    console.error('ensureFreshToken: failed to refresh token', err);
    return false;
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
    // We refresh when there are about MIN_VALIDITY + SAFETY_MARGIN seconds left
    const secondsUntilRefresh = Math.max(
      5,
      exp - now - (MIN_VALIDITY + SAFETY_MARGIN)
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

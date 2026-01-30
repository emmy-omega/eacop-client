
import Keycloak from 'keycloak-js';


const V = (x) => String(x || '').trim();
const url      = V(import.meta.env.VITE_KC_URL);
const realm    = V(import.meta.env.VITE_KC_REALM);
const clientId = V(import.meta.env.VITE_KC_CLIENT);
const keycloak = new Keycloak({ url, realm, clientId });


const MIN_VALIDITY = 120; 
const INITIAL_TTL_FALLBACK = 300; 
const SAFETY_MARGIN = 15; 

let resolveReady;

export const keycloakReady = new Promise((resolve) => {
  resolveReady = resolve;
});

export const getToken = () => keycloak.token || null;


export async function ensureFreshToken(min = MIN_VALIDITY) {
  await keycloakReady;
  if (!keycloak.token) return false;

  try {
    const refreshed = await keycloak.updateToken(min);
    return refreshed; 
  } catch (err) {
    console.error('ensureFreshToken: failed to refresh token', err);
    return false;
  }
}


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


function scheduleRefresh() {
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

    setTimeout(tick, secondsUntilRefresh * 1000);
  };

 
  setTimeout(tick, 5000);
}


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

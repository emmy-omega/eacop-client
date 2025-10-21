import Keycloak from 'keycloak-js';

const url      = String(import.meta.env.VITE_KC_URL || '').trim();
const realm    = String(import.meta.env.VITE_KC_REALM || '').trim();
const clientId = String(import.meta.env.VITE_KC_CLIENT || '').trim();

const keycloak = new Keycloak({ url, realm, clientId });

const MIN_VALIDITY = 70; // seconds
let resolveReady;
export const keycloakReady = new Promise((res) => (resolveReady = res));

export const getToken = () => keycloak.token || null;

export async function ensureFreshToken(min = MIN_VALIDITY) {
  // wait until init ran
  await keycloakReady;
  if (!keycloak.token) return;
  try {
    await keycloak.updateToken(min);
  } catch {
    keycloak.clearToken();
  }
}

function scheduleRefresh() {
  const tick = async () => {
    try {
      await keycloak.updateToken(MIN_VALIDITY);
    } catch {
      keycloak.clearToken();
    } finally {
      const now = Math.floor(Date.now() / 1000);
      const exp = keycloak.tokenParsed?.exp ?? now + 300;
      const ms = Math.max(5000, (exp - now - MIN_VALIDITY + 15) * 1000);
      setTimeout(tick, ms);
    }
  };
  setTimeout(tick, 5000);
}

export async function initKeycloak() {
  try {
    await keycloak.init({
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      checkLoginIframe: false,
      silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`
    });
  } finally {
    scheduleRefresh();
    resolveReady(); // allow axios to proceed
  }
}

export default keycloak;

import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: import.meta.env.VITE_KC_URL,
  realm: import.meta.env.VITE_KC_REALM,
  clientId: import.meta.env.VITE_KC_CLIENT
});
export const getToken = () => keycloak.token;

export const initKeycloak = () =>
  keycloak.init({
    onLoad: 'check-sso',
    checkLoginIframe: false,
    enableLogging: true,
    pkceMethod: 'S256',
    tokenMinValidity: 30000
  });
export default keycloak;

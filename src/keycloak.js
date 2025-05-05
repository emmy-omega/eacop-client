import Keycloak from 'keycloak-js';

// const keycloak = new Keycloak({
//   url: 'http://localhost:9080',
//   realm: 'eacop',
//   clientId: 'eacop_admin'
// });

// const keycloak = new Keycloak({
//   url: ' https://testauth.ura.go.ug/auth/',
//   realm: 'eacop',
//   clientId: 'eacop'
// });

const keycloak = new Keycloak({
  url: import.meta.env.VITE_KC_URL,
  realm: import.meta.env.VITE_KC_REALM,
  clientId: import.meta.env.VITE_KC_CLIENT
});
export const getToken = () => keycloak.token;

export const initKeycloak = () =>
  keycloak.init({
    onLoad: 'login-required',
    checkLoginIframe: false
  });
export default keycloak;

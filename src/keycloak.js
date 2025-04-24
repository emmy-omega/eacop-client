import Keycloak from 'keycloak-js';

// const keycloak = new Keycloak({
//   url: 'http://localhost:9080',
//   realm: 'eacop',
//   clientId: 'eacop_admin'
// });

const keycloak = new Keycloak({
  url: ' https://testauth.ura.go.ug/auth/',
  realm: 'eacop',
  clientId: 'eacop'
});

export default keycloak;

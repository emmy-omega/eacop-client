import Keycloak from 'keycloak-js';

// Keycloak configuration
const keycloak = new Keycloak({
  url: ' https://testauth.ura.go.ug/auth/',
  realm: 'pdu-auction',
  clientId: 'auction'
});

// const keycloak = new Keycloak({
//   url: 'http://localhost:9080',
//   realm: 'pdu',
//   clientId: 'auction'
// });

export default keycloak;

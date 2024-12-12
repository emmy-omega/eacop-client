import Keycloak from 'keycloak-js';

// Keycloak configuration
const keycloak = new Keycloak({
  url: 'http://localhost:9080',
  realm: 'my-realm',
  clientId: 'pdu-auction'
});

export default keycloak;

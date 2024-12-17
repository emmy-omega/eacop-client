import Keycloak from 'keycloak-js';

// Keycloak configuration
const keycloak = new Keycloak({
  url: 'http://10.1.70.219:8099/',
  realm: 'pdu-auction',
  clientId: 'auction'
});

export default keycloak;

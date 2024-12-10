import Keycloak from 'keycloak-js';

// Keycloak configuration
const keycloak = new Keycloak({
  url: 'http://localhost:8080/auth', // Keycloak base URL
  realm: 'my-realm', // Replace with your realm name
  clientId: 'pdu-auction' // Replace with your client ID
});

export default keycloak;

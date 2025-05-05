import axios from 'axios';
import { API_URL } from 'api/apiConstants';

/* ---------------------------------------------------------------
 *  Keycloak single-ton we already initialise in keycloak.js
 * ------------------------------------------------------------- */
import keycloak, { getToken } from 'keycloak'; //  <-- same path you used when calling initKeycloak()

/* ---------------------------------------------------------------
 *  Axios instance ─ central place to:
 *    • add the Bearer token to every call
 *    • silently refresh it 30 s before expiry
 *    • log / normalise errors
 * ------------------------------------------------------------- */
const axiosInstance = axios.create({
  baseURL: API_URL, // http://localhost:8181/api  (example)
  timeout: 20_000,
  headers: {
    'Content-Type': 'application/json'
  }
});

/* ---------- REQUEST INTERCEPTOR -------------------------------- */
axiosInstance.interceptors.request.use(
  async (cfg) => {
    /* 1. keep the session alive – refresh if expiring in < 30 s */
    if (keycloak.token && keycloak.isTokenExpired(30)) {
      try {
        await keycloak.updateToken(30);
      } catch (e) {
        console.warn('[KC] silent refresh failed – redirecting to login');
        keycloak.login();
        return cfg; // request will retry after login
      }
    }

    /* 2. inject the Bearer */
    const token = getToken();
    if (token) cfg.headers.Authorization = `Bearer ${token}`;

    return cfg;
  },
  (err) => Promise.reject(err)
);

/* ---------- RESPONSE INTERCEPTOR (optional) -------------------- */
axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('[API] error', err?.response?.status, err?.response?.data || err.message);
    return Promise.reject(err);
  }
);

export default axiosInstance;

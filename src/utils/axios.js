import axios from 'axios';
import keycloak, { getToken } from 'keycloak';
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '/api',

  timeout: 30000000
});
axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      if (keycloak.isTokenExpired(30)) {
        console.log('[Keycloak] token expired → refreshing…');
        await (refreshingPromise ||= keycloak.updateToken(70))
        .catch(() => keycloak.login()) 
        .finally(() => (refreshingPromise = null));
        console.log('[Keycloak] token refreshed');
      }
    } catch (err) {
      console.error('[Keycloak] failed to refresh token', err);
    }

    const token = getToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
      console.log(`[axios] → ${config.method.toUpperCase()} ${config.url}`, 'Authorization:', `Bearer ${token}`);
    }
    return config;
  },
  (error) => {
    console.error('[axios] request error', error);
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    console.log(`[axios] ← ${response.status} ${response.config.url}`, 'Response data:', response.data);
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;
    console.error(`[axios] ← ERROR ${status} ${url}`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default axiosInstance;

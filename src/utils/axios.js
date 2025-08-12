
import axios from 'axios';
import keycloak, { getToken } from 'keycloak';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

let refreshingPromise = null;
const maskToken = (t) => (t ? `${t.slice(0, 10)}…${t.slice(-6)}` : '');

const SAFETY_SECONDS = 180; 

axiosInstance.interceptors.request.use(
  async (config) => {
    config.headers = config.headers ?? {};

    try {
      if (typeof keycloak?.isTokenExpired === 'function' && keycloak.isTokenExpired(SAFETY_SECONDS)) {
        console.log('[Keycloak] token expiring → refreshing…');

        if (!refreshingPromise) {
          refreshingPromise = keycloak
            .updateToken(SAFETY_SECONDS) 
            .catch((err) => {
              console.error('[Keycloak] updateToken failed', err);
              if (typeof keycloak?.login === 'function') keycloak.login();
              throw err;
            })
            .finally(() => {
              refreshingPromise = null;
            });
        }
        await refreshingPromise;
        console.log('[Keycloak] token refreshed');
      }
    } catch (err) {
      console.error('[Keycloak] failed to refresh token', err);
    }

    const token = (typeof getToken === 'function' ? getToken() : keycloak?.token) || null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      const method = (config.method || 'GET').toUpperCase();
      const path = `${config.baseURL || ''}${config.url || ''}`;
      console.debug(`[axios] → ${method} ${path} auth=${maskToken(token)}`);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error;
    if (response?.status === 401 && config && !config.__isRetryRequest) {
      try {
        if (!refreshingPromise) {
          refreshingPromise = keycloak
            .updateToken(SAFETY_SECONDS)
            .finally(() => { refreshingPromise = null; });
        }
        await refreshingPromise;

        const retryCfg = { ...config, __isRetryRequest: true };
        const token = (typeof getToken === 'function' ? getToken() : keycloak?.token) || null;
        if (token) {
          retryCfg.headers = { ...(retryCfg.headers || {}), Authorization: `Bearer ${token}` };
        }
        return axiosInstance(retryCfg);
      } catch {
        if (typeof keycloak?.login === 'function') keycloak.login();
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

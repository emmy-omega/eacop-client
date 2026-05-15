import axios from 'axios';

import {
  ensureFreshToken,
  getToken,
  keycloakReady
} from 'keycloak';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

const SAFETY_SECONDS = 180;

let refreshingPromise = null;

const isDev =
  typeof import.meta !== 'undefined'
    ? Boolean(import.meta.env?.DEV)
    : false;

const maskToken = (token) => {
  if (!token) return '';
  return `${token.slice(0, 10)}…${token.slice(-6)}`;
};

function notifySessionExpired() {
  window.dispatchEvent(
    new CustomEvent('auth:session-expired', {
      detail: {
        reason: 'TOKEN_REFRESH_FAILED'
      }
    })
  );
}

async function refreshTokenOnce(minValidity = SAFETY_SECONDS) {
  if (!refreshingPromise) {
    refreshingPromise = ensureFreshToken(minValidity)
      .then((ok) => {
        if (!ok) {
          throw new Error('Token refresh failed');
        }

        return true;
      })
      .finally(() => {
        refreshingPromise = null;
      });
  }

  return refreshingPromise;
}

axiosInstance.interceptors.request.use(
  async (config) => {
    config.headers = config.headers ?? {};

    await keycloakReady;

    try {
      const token = getToken();

      if (token) {
        await refreshTokenOnce(SAFETY_SECONDS);
      }
    } catch (error) {
      /**
       * Do not login here.
       * Let the request continue with the currently valid token if available.
       */
      console.warn('[Axios] token refresh before request failed', error);
    }

    const token = getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;

      if (isDev) {
        const method = String(config.method || 'GET').toUpperCase();
        const path = `${config.baseURL || ''}${config.url || ''}`;
        console.debug(`[axios] → ${method} ${path} auth=${maskToken(token)}`);
      }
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
        await refreshTokenOnce(30);

        const token = getToken();

        const retryConfig = {
          ...config,
          __isRetryRequest: true,
          headers: {
            ...(config.headers || {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        };

        return axiosInstance(retryConfig);
      } catch (refreshError) {
        console.error('[Axios] token refresh after 401 failed', refreshError);

        notifySessionExpired();

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
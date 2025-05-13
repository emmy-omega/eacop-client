import axios from 'axios';
import keycloak from 'keycloak';
import { getToken } from 'keycloak';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '/api'
});

apiClient.interceptors.request.use(
  async (config) => {
    try {
      if (keycloak.isTokenExpired()) {
        console.log('[Keycloak] token expired, attempting refresh…');
        await keycloak.updateToken(60);
      }
    } catch (err) {
      console.error('[Keycloak] token refresh failed', err);
    }

    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`, 'Bearer', token);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.status} ${response.config.url}`, response.data);
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;
    console.error(`[API Error] ${status} ${url}`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default apiClient;

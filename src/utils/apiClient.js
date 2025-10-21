import axios from 'axios';
import { keycloakReady, ensureFreshToken, getToken } from '@/keycloak';

const BASE = (import.meta.env.VITE_APP_API_URL || '/api').replace(/\/+$/, '');
export const api = axios.create({
  baseURL: `${BASE}/`,
  timeout: 30000
});

api.interceptors.request.use(async (config) => {
  await keycloakReady;            // wait for KC init
  await ensureFreshToken(70);     // refresh if needed

  const token = getToken();
  if (token) {
    config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` };
  }
  return config;
});

export default api;

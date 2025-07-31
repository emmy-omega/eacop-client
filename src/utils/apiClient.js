import axios from 'axios';
import keycloak, { getToken } from '@/keycloak';

const api = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '/api',
  timeout: 30000
});


let refreshingPromise = null;

api.interceptors.request.use(async (config) => {
 
  try {
    if (keycloak.isTokenExpired(30)) {
      console.log('[KC] token expiring → refreshing…');

      refreshingPromise ||= keycloak.updateToken(70); 
      await refreshingPromise;
    }
  } catch (err) {
    console.error('[KC] token refresh failed', err);
   
    keycloak.login();                    
    throw err;                           
  } finally {
    refreshingPromise = null;            
  

 
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;

  return config;
});

export default api;

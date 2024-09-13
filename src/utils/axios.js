import axios from 'axios';
import RoutePaths from 'routes/RoutePaths';

const axiosServices = axios.create({ baseURL: import.meta.env.VITE_APP_API_URL || 'http://localhost:3010/' });

// ==============================|| AXIOS - FOR MOCK SERVICES ||============================== //

axiosServices.interceptors.request.use(
  async (config) => {
    const accessToken = localStorage.getItem('serviceToken');
    const pathIsNotLogin = config.url !== RoutePaths.login;

    if (accessToken && pathIsNotLogin) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosServices.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log(' Error ', error);
    if (error?.response?.status === 401 && !window.location.href.includes('/login')) {
      window.localStorage.removeItem('user'); // Remove 'user' item from localStorage
      window.localStorage.removeItem('serviceToken'); // Remove 'serviceToken' item from localStorage
      window.location.pathname = '/login'; // Redirect to login
    }
    // if (error?.code === 'ERR_NETWORK' && !window.location.href.includes('/login') && !window.location.href.includes('/get-ad-details')) {
    //   window.localStorage.removeItem('user'); // Remove 'user' item from localStorage
    //   window.localStorage.removeItem('serviceToken'); // Remove 'serviceToken' item from localStorage
    //   window.location.pathname = '/login'; // Redirect to login
    // }

    return Promise.reject((error.response && error.response.data) || 'Wrong Services');
  }
);

export default axiosServices;

export const fetcher = async (args) => {
  const [url, config] = Array.isArray(args) ? args : [args];

  const res = await axiosServices.get(url, { ...config });

  return res.data;
};

export const fetcherPost = async (args) => {
  const [url, config] = Array.isArray(args) ? args : [args];

  const res = await axiosServices.post(url, { ...config });

  return res.data;
};

import axios from 'axios';
import { TIN_URL } from 'api/apiConstants';

const axiosInstance2 = axios.create({
  baseURL: TIN_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default axiosInstance2;

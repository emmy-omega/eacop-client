import RoutePaths from 'routes/RoutePaths';
import axios from 'axios';

const BaseUrl = import.meta.env.VITE_APP_API_URL;

const fetchAdUserData = async (not_used, username) => {
  const response = await axios.get(BaseUrl + '/' + RoutePaths.searchAdUser + username);

  return response;
};

const createProfile = async (data) => {
  const response = await axios.post(BaseUrl + '/' + RoutePaths.createProfile, data);

  return response;
};

const IntegrityRiskProfileApis = {
  fetchAdUserData,
  createProfile
};

export default IntegrityRiskProfileApis;

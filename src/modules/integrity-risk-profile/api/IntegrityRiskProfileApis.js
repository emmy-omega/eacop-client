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

//service submit created risk profile
const createIntegrityRisk = async (formData) => {
  try {
    const response = await axios.post(BaseUrl + '/' + RoutePaths.createIntegrityRisk, formData, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });

    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

//service sends the created integrity risks
const updateRiskProfile = async (data) => {
  try {
    const response = await axios.post(BaseUrl + '/' + RoutePaths.updateRiskProfile, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error submitting the integrity risks:', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const fetchUserProfile = async (username) => {
  try {
    const data = {
      submittedBy: username
    };

    const response = await axios.post(BaseUrl + '/' + RoutePaths.fetchUserProfile, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error fetching user profile :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getIdentifiedRisksList = async (id) => {
  try {
    const data = {
      integrityRiskProfileId: id,
      isDeleted: false
    };

    const response = await axios.post(BaseUrl + '/' + RoutePaths.identifiedRisksList, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error fetching getIdentifiedRisksList :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};
const fetchMenuItems = async (data) => {
  try {
    const response = await axios.post(BaseUrl + '/' + RoutePaths.fetchMenuItemList, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching getIdentifiedRisksList :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const updateIntegrityRisk = async (data) => {
  try {
    const response = await axios.post(BaseUrl + '/' + RoutePaths.updateIntegrityRisk, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching getIdentifiedRisksList :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const updateUserRiskProfile = async (data) => {
  try {
    const response = await axios.post(BaseUrl + '/' + RoutePaths.updateUserRiskProfile, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching getIdentifiedRisksList :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getTeamRisksList = async (submittedTo) => {
  try {
    const data = {
      submittedTo: submittedTo,
      isDeleted: false
    };

    const response = await axios.post(BaseUrl + '/' + RoutePaths.teamRiskList, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error fetching team integrity risks :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

//service delets a saved integrity risks
const deleteIntegrityRisk = async (id) => {
  const data = {
    integrityRiskId: id,
    isDeleted: true
  };
  try {
    const response = await axios.post(BaseUrl + '/' + RoutePaths.deleteIntegrityRisk, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error submitting the integrity risks:', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getIntegrityRiskProfile = async (id) => {
  try {
    // Construct the URL with the query parameter for riskProfileId
    const url = `${BaseUrl}/${RoutePaths.getIntegrityRiskProfile}?riskProfileId=${id}`;

    // Send the GET request with the constructed URL
    const response = await axios.post(url, {
      headers: {
        // Add any required headers if necessary
      }
    });

    // Return the response from the server
    return response.data;
  } catch (error) {
    console.error('Error getting integrity risk profile:', error);
    throw error; // Rethrow the error to handle it elsewhere
  }
};
const IntegrityRiskProfileApis = {
  fetchAdUserData,
  createProfile,
  createIntegrityRisk,
  fetchUserProfile,
  updateRiskProfile,
  getIdentifiedRisksList,
  getTeamRisksList,
  fetchMenuItems,
  deleteIntegrityRisk,
  getIntegrityRiskProfile,
  updateIntegrityRisk,
  updateUserRiskProfile
};
export default IntegrityRiskProfileApis;

import RoutePaths from 'routes/RoutePaths';
import axios from 'axios';
import axiosServices from 'utils/axios';

const BaseUrl = import.meta.env.VITE_APP_API_URL;

const fetchAdUserData = async (username, signal) => {
  const response = await axiosServices.get(BaseUrl + '/' + RoutePaths.searchAdUser + username, signal);

  return response;
};

const createProfile = async (data) => {
  const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.createProfile, data);

  return response;
};

//service submit created risk profile
const createIntegrityRisk = async (formData) => {
  try {
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.createIntegrityRisk, formData);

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
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.updateRiskProfile, data, {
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

const checkIfTokenIsOkay = async (token, username) => {
  try {
    const data = {
      submittedBy: username
    };

    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.fetchUserProfile, data, {
      headers: {
        Authorization: 'Bearer ' + token
      }
    });
    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error fetching user profile :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const fetchUserProfile = async (signal, username) => {
  try {
    const data = {
      submittedBy: username
    };

    // Pass the signal along with the request data
    const response = await axiosServices.post(
      BaseUrl + '/' + RoutePaths.fetchUserProfile,
      data,
      { signal } // Add signal here to allow aborting the request
    );

    // Return the response data from the server
    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log('Request canceled', error.message);
    } else {
      console.error('Error fetching user profile:', error);
      throw error; // Rethrow the error so it can be handled
    }
  }
};

const getIdentifiedRisksList = async (id) => {
  try {
    const data = {
      integrityRiskProfileId: id,
      isDeleted: false
    };

    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.identifiedRisksList, data, {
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
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.fetchMenuItemList, data, {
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
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.updateIntegrityRisk, data, {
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
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.updateUserRiskProfile, data, {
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

    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.teamRiskList, data, {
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
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.deleteIntegrityRisk, data, {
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
    const response = await axiosServices.post(url);

    // Return the response from the server
    return response.data;
  } catch (error) {
    console.error('Error getting integrity risk profile:', error);
    throw error; // Rethrow the error to handle it elsewhere
  }
};

const getIntegrityRiskReportData = async (departmentId) => { //divisionId, sectionId, staffRankId
  try {
    const data = {
      departmentId: departmentId,
      isSubmitted: true,
      isDeleted: false
    };

    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.getIntegrityRiskReport, data, {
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

const createIntegrityRiskDeadLine = async (data) => {
  try {
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.createIntegrityRiskDeadLine, data, {
      headers: {
        // 'Content-Type': 'application/json'
      }
    });
    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error creating Integrity Risk Deadline :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getAllSubmissionDeadlines = async (data) => {
  try {
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.getAllDeadlines, data, {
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

const updateIntegrityRiskSubmissionDeadline = async (data) => {
  try {
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.updateIntegrityRiskSubmissionDeadline, data, {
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

const getStaffTotals = async () => {
  try {
    const response = await axiosServices.post(BaseUrl + '/' + RoutePaths.getStaffTotals, {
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
  checkIfTokenIsOkay,
  updateUserRiskProfile,
  getIntegrityRiskReportData,
  createIntegrityRiskDeadLine,
  getAllSubmissionDeadlines,
  updateIntegrityRiskSubmissionDeadline,
  getStaffTotals
};
export default IntegrityRiskProfileApis;

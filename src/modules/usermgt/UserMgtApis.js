import RoutePaths from 'routes/RoutePaths';
// import axios from 'axios';
import axiosServices from 'utils/axios';

const BaseUrl = import.meta.env.VITE_APP_API_URL;

//service submit created risk profile
const createUser = async (formData) => {
  try {
    const response = await axiosServices.post(BaseUrl + RoutePaths.createUser, formData);

    // Return response from the server
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const updateUser = async (data) => {
  try {
    const response = await axiosServices.post(BaseUrl + RoutePaths.updateUser, data);
    return response.data;
  } catch (error) {
    console.error('Error fetching getIdentifiedRisksList :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getUsersList = async (data, signal) => {
  try {
    const response = await axiosServices.post(BaseUrl + RoutePaths.getUsersList, data, {
      headers: {
        // 'Content-Type': 'application/json'
      },
      signal
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users list :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getRolesList = async (data, signal) => {
  try {
    const response = await axiosServices.get(BaseUrl + RoutePaths.getRolesList, data, {
      headers: {
        // 'Content-Type': 'application/json'
      },
      signal
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users list :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getRoleClaims = async (data, signal) => {
  try {
    const response = await axiosServices.post(BaseUrl + RoutePaths.getRoleClaims, data, {
      headers: {
        // 'Content-Type': 'application/json'
      },
      signal: signal
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users list :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getAllRoleClaims = async (data, signal) => {
  try {
    const response = await axiosServices.get(BaseUrl + RoutePaths.allRoleClaims, data, {
      signal: signal
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users list :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const addRoleClaims = async (data, signal) => {
  try {
    const response = await axiosServices.post(BaseUrl + RoutePaths.addRoleClaims, data, {
      headers: {
        // 'Content-Type': 'application/json'
      },
      signal: signal
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users list :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const getUserDetails = async (username, signal) => {
  try {
    const response = await axiosServices.get(BaseUrl + RoutePaths.getUserByName + username, {
      headers: {
        // 'Content-Type': 'application/json'
      },
      signal
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users list :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

const deleteRole = async (data) => {
  try {
    const response = await axiosServices.post(BaseUrl + RoutePaths.getUserByName, data);
    return response.data;
  } catch (error) {
    console.error('Error fetching users list :', error);
    throw error; // Rethrow the error so it can be handled in the form
  }
};

//service delets a saved integrity risks
const deleteUser = async (id) => {
  const data = {
    UserId: id,
    isDeleted: true
  };
  try {
    const response = await axiosServices.post(BaseUrl + RoutePaths.deleteUser, data, {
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

const UserMgtApis = {
  createUser,
  deleteUser,
  updateUser,
  getUsersList,
  getRolesList,
  getUserDetails,
  getRoleClaims,
  addRoleClaims,
  getAllRoleClaims,
  deleteRole
};
export default UserMgtApis;

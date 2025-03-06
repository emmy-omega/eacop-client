import axiosInstance from 'utils/axios';

const fetchAllUsers = async (username) => {
  try {
    const response = await axiosInstance.get('/v1.0/users?q=' + username);
    return response.data;
  } catch (error) {
    console.error('Error fetching user list:', error);
    throw error;
  }
};

const assignRole = async (data, signal) => {
  try {
    const { roleName, userName } = data;
    const params = {
      roleName: roleName,
      userName: userName
    };

    const response = await axiosInstance.put('/v1.0/users/assign-role', params, { signal });

    return response.data;
  } catch (error) {
    console.error('Error assigning role:', error);
    throw error;
  }
};

const removeRole = async (data, signal) => {
  try {
    const { roleName, userName } = data;
    const params = {
      roleName: roleName,
      userName: userName
    };

    const response = await axiosInstance.put('/v1.0/users/remove-role', params, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error removing role:', error);
    throw error;
  }
};

const fetchAvailableRoles = async (data, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/users/available-roles', data, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error fetching roles list:', error);
    throw error;
  }
};

const updateUserRoles = async (formData) => {
  try {
    const response = await axiosInstance.put('/v1.0/users/update-roles', formData);
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
    throw error;
  }
};

const fetchAvailableGroups = async (data, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/users/available-groups', data, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error fetching user group list:', error);
    throw error;
  }
};

const fetchGroupsByUsername = async (username, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/users/groups/' + username, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error fetching user group list:', error);
    throw error;
  }
};
const updateUserGroups = async (formData) => {
  try {
    const response = await axiosInstance.put('/v1.0/users/update-groups', formData);
    return response.data;
  } catch (error) {
    console.error('Error updating user Groups:', error);
    throw error;
  }
};
const removeUserFromAGroup = async (data, signal) => {
  try {
    const { groupName, userName } = data;
    const params = {
      groupName: groupName,
      userName: userName
    };

    const response = await axiosInstance.put('/v1.0/users/remove-role', params, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error removing role:', error);
    throw error;
  }
};

const fetchGroupedUsers = async (data, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/users/grouped', data, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error fetching user list:', error);
    throw error;
  }
};
const enableUser = async (username, signal) => {
  try {
    const response = await axiosInstance.put('/v1.0/users/enable-user?username=' + username, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('User Activation Failed', error);
    throw error;
  }
};
const disableUser = async (username, signal) => {
  try {
    const response = await axiosInstance.put('/v1.0/users/disable-user?username=' + username, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('User Deactivation Failed', error);
    throw error;
  }
};

const AuctionUserMgtApis = {
  fetchAllUsers,
  assignRole,
  removeRole,
  fetchAvailableRoles,
  updateUserRoles,
  fetchAvailableGroups,
  fetchGroupsByUsername,
  updateUserGroups,
  removeUserFromAGroup,
  fetchGroupedUsers,
  enableUser,
  disableUser
};

export default AuctionUserMgtApis;

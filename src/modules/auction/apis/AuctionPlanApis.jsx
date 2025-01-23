import axiosInstance from 'utils/axios';

const createAuctionPlan = async (formData) => {
  try {
    const response = await axiosInstance.post('/v1.0/auction/plan/register', formData);
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
    throw error;
  }
};

const getAllAuctionPlans = async (data, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/auction/plan/all', data, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error fetching auction plan list:', error);
    throw error;
  }
};

const updateAuctionPlan = async (data, signal) => {
  try {
    const response = await axiosInstance.put('/v1.0/auction/plan/modify', data, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error updating auction plan:', error);
    throw error;
  }
};

const searchERPAsset = async (query, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/assets/search-erp/' + query, null, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error searching asset. ', error);
    throw error;
  }
};

const submitAssets = async (data) => {
  try {
    const response = await axiosInstance.post('/v1.0/assets/register', data);
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
    throw error;
  }
};

const getAllAssets = async (data, signal) => {
  try {
    const response = await axiosInstance.get(
      '/v1.0/assets',
      {
        params: data
      },
      { signal: signal }
    );

    // Log the response for debugging
    console.log('Response received:', JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('Error fetching auction plan list:', error);
    throw error;
  }
};



const getAvailableAssetsForLotting = async (data, signal) => {
  try {
    const response = await axiosInstance.get(
      '/v1.0/assets/search-available',
      {
        params: data
      },
      { signal: signal }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching auction plan list:', error);
    throw error;
  }
};

const createAuctionLot = async (data, planId) => {
  try {
    const response = await axiosInstance.post('/v1.0/auction/lots/register/' + planId, data);
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
    throw error;
  }
};

const getRunningPlan = async () => {
  try {
    const response = await axiosInstance.get('/v1.0/auction/plan/running-plan');
    return response.data;
  } catch (error) {
    console.error('Error getting plan:', error);
    throw error;
  }
};

const getAssetImage = async (imageId) => {
  try {
    const response = await axiosInstance.get('/v1/attachment/image', {
      params: {
        instanceId: imageId
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error getting plan:', error);
    throw error;
  }
};

const getPastAuctionPlans = async (data) => {
  try {
    const response = await axiosInstance.get('v1.0/auction/plan/past-auctions', {
      params: data
    });
    return response.data;
  } catch (error) {
    console.error('Error getting plan:', error);
    throw error;
  }
};

const approveAssetForLotting = async (data) => {
  try {
    const response = await axiosInstance.put('v1.0/assets/approve-for-lotting', data);
    return response.data;
  } catch (error) {
    console.error('Error getting plan:', error);
    throw error;
  }
};

const uploadAttachment = async (formData) => {
  try {
    const response = await axiosInstance.post('/v1.0/attachment/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading attachment:', error);
    throw error;
  }
};

const downloadAttachment = async (attachmentId) => {
  try {
    const response = await axiosInstance.get('/v1.0/attachment/download', {
      params: { attachmentId },
      responseType: 'blob',
    });
    return response;
  } catch (error) {
    console.error('Error downloading attachment:', error);
    throw error;
  }
};
const revertAssetForLotting = async (data) => {
  try {
    const response = await axiosInstance.put('/v1.0/assets/revert-for-lotting', data);
    return response.data;
  } catch (error) {
    console.error('Error reverting asset for lotting:', error);
    throw error;
  }
};

const AuctionPlanApis = {
  createAuctionPlan,
  getAllAuctionPlans,
  updateAuctionPlan,
  searchERPAsset,
  submitAssets,
  getAllAssets,
  getAvailableAssetsForLotting,
  createAuctionLot,
  getRunningPlan,
  getAssetImage,
  getPastAuctionPlans,
  approveAssetForLotting,
  uploadAttachment,
  downloadAttachment,
  revertAssetForLotting
};
export default AuctionPlanApis;

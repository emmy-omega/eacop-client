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
const AuctionPlanApis = {
  createAuctionPlan,
  getAllAuctionPlans,
  updateAuctionPlan
};
export default AuctionPlanApis;

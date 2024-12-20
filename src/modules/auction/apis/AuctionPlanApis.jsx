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
const AuctionPlanApis = {
  createAuctionPlan
};
export default AuctionPlanApis;

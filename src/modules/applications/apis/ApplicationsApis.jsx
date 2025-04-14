import axiosInstance from 'utils/axios';

const createApplication = async (formData) => {
    try {
        const response = await axiosInstance.post('/applications', formData);
        return response.data;
    } catch (error) {
        console.error('Error submitting the form:', error);
        throw error;
    }
};

const getAllApplications = async (data, signal) => {
    try {
        const response = await axiosInstance.get('/v1.0/auction/plan/all', data, { signal: signal });
        return response.data;
    } catch (error) {
        console.error('Error fetching auction plan list:', error);
        throw error;
    }
};







const ApplicationsApis = {
    createApplication,
    getAllApplications


};
export default ApplicationsApis;

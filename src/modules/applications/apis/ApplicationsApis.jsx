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

const getAllApplications = async (params = {}, signal) => {
    try {

        if (params.page == null) {
            params.page = 0;
        }
        if (params.size == null) {
            params.size = 20;
        }


        const response = await axiosInstance.get('/applications/all/all', {
            params,
            signal
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching all applications:', error);
        throw error;
    }
};


const getAllApplicationsbyRefNo = async (referenceNo, signal) => {
    try {

        const response = await axiosInstance.get('/applications/all', {
            params: {
                page: 1,
                size: 50
            },
            signal
        });


        const resultObject = response.data;
        const allApplications = resultObject.data;

        if (!Array.isArray(allApplications)) {

            return [];
        }


        const filteredApps = allApplications.filter(
            (app) => app.referenceNo === referenceNo
        );
        return filteredApps;
    } catch (error) {
        console.error('Error fetching applications by reference number:', error);
        throw error;
    }
};

const ApplicationsApis = {
    createApplication,
    getAllApplications,
    getAllApplicationsbyRefNo
};

export default ApplicationsApis;

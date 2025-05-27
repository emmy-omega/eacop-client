

import axiosInstance from 'utils/axios';


export const createApplication = async (formData, signal) => {
    console.log('[createApplication] payload →', formData);
    try {
        const response = await axiosInstance.post(
            '/applications',
            formData,
            { signal }
        );
        console.log('[createApplication] response →', response.data);
        return response.data;
    } catch (error) {
        console.error('[createApplication] Error submitting the form:', error);
        throw error;
    }
};


export const getAllApplications = async (params = {}, signal) => {

    const p = { ...params };
    if (p.page == null) p.page = 0;
    if (p.size == null) p.size = 20;

    console.log('[getAllApplications] params →', p);
    try {
        const response = await axiosInstance.get(
            '/applications/all',
            { params: p, signal }
        );
        console.log('[getAllApplications] response →', response.data);
        return response.data;
    } catch (error) {
        console.error('[getAllApplications] Error fetching all applications:', error);
        throw error;
    }
};


export const getAllApplicationsbyRefNo = async (referenceNo, signal) => {
    console.log('[getAllApplicationsbyRefNo] referenceNo →', referenceNo);
    try {
        const response = await axiosInstance.get(
            '/applications/all',
            {
                params: { page: 1, size: 50 },
                signal
            }
        );
        console.log('[getAllApplicationsbyRefNo] full response →', response.data);

        const allApplications = Array.isArray(response.data?.data)
            ? response.data.data
            : [];

        const filtered = allApplications.filter(
            (app) => app.referenceNo?.toString() === referenceNo?.toString()
        );
        console.log(
            `[getAllApplicationsbyRefNo] filtered count → ${filtered.length}`
        );

        return filtered;
    } catch (error) {
        console.error(
            '[getAllApplicationsbyRefNo] Error fetching applications by reference number:',
            error
        );
        throw error;
    }
};

export const getEfrisCodeDesc = async (code, signal) => {
    console.log('[getEfrisCodeDesc] fetching category for code →', code);
    try {
        const url = `/utility/category/${encodeURIComponent(code)}`;
        console.log('[getEfrisCodeDesc] GET', url);

        const response = await axiosInstance.get(url, { signal });
        console.log('[getEfrisCodeDesc] response.data →', response.data);
        return response.data.data;
    } catch (error) {
        console.error('[getEfrisCodeDesc] Error fetching category details:', error);
        throw error;
    }
};

export const createDraftApplication = async (draftData, signal) => {
    console.log('[createDraftApplication] payload →', draftData);
    try {
        const response = await axiosInstance.post(
            '/applications/draft',
            draftData,
            { signal }
        );
        console.log('[createDraftApplication] response →', response.data);
        return response.data;
    } catch (error) {
        console.error('[createDraftApplication] Error saving draft application:', error);
        throw error;
    }
};
export const getApplicationDrafts = async (
    { page = 0, size = 20, sort = [] } = {},
    signal
) => {
    // build params
    const params = { page, size };
    if (Array.isArray(sort) && sort.length) {
        params.sort = sort;
    }

    console.log('[getApplicationDrafts] params →', params);
    try {
        const response = await axiosInstance.get(
            '/applications/drafts',
            {
                params,
                signal,
            }
        );
        console.log('[getApplicationDrafts] response →', response.data);
        return response.data;
    } catch (error) {
        console.error('[getApplicationDrafts] Error fetching drafts:', error);
        throw error;
    }
};


const ApplicationsApis = {
    createApplication,
    getAllApplications,
    getAllApplicationsbyRefNo,
    getEfrisCodeDesc,
    createDraftApplication,
    getApplicationDrafts,
};

export default ApplicationsApis;

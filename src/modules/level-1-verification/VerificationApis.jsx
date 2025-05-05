
import axiosInstance from 'utils/axios';


export const getAllApplications = async (params = {}, signal) => {
    /* default window the backend is happy with */
    const size = params.size ?? 50;
    let page = params.page ?? 0;

    const out = [];

    // keep pulling pages until the server sends back an empty “data” array
    /* eslint-disable no-await-in-loop */
    for (; ;) {
        console.log(`[getAllApplications] requesting page ${page}`);
        const res = await axiosInstance.get('/applications/all', {
            params: { ...params, page, size },
            signal
        });

        const chunk = Array.isArray(res.data?.data) ? res.data.data : [];
        console.log(
            `[getAllApplications] page ${page} received → ${chunk.length} rows`
        );
        out.push(...chunk);

        if (chunk.length < size) break; // last page reached
        page += 1;
    }
    console.log(`[getAllApplications] done → total rows ${out.length}`);
    return out;
};


export const getApplicationByRef = async (referenceNo, signal) => {
    const list = await getAllApplications({}, signal);

    const item = list.find(
        (a) => a.referenceNo?.toString() === referenceNo?.toString()
    );

    if (!item) throw new Error('Application not found');
    return item;
};


export const approveApplication = (referenceNo, rows, signal) =>
    axiosInstance.post(`/applications/${referenceNo}/approve`, rows, { signal });

export const rejectApplication = (referenceNo, reason, rows, signal) =>
    axiosInstance.post(
        `/applications/${referenceNo}/reject`,
        { reason, rows },
        { signal }
    );

export const getTasksByAssignee = async (assignee, signal) => {

    console.log('[API] fetching tasks for', assignee);
    const res = await axiosInstance.get(`/tasks/assigned/${assignee}`, { signal });
    return Array.isArray(res.data?.data) ? res.data.data : [];
};


export const getApplicationByTask = async (taskId, signal) => {
    const res = await axiosInstance.get(`/applications/task/${taskId}`, {
        signal,
    });

    return res.data;
};
export const verifyContractor = async (payload, signal) => {

    return axiosInstance.put(
        '/process/verify_contractor',
        payload,
        { signal }
    );
};

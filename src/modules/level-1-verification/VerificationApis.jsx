
import axiosInstance from 'utils/axios';

export const getAllApplications = async (params = {}, signal) => {
    const size = params.size ?? 50;
    let page = params.page ?? 0;
    const out = [];

    console.log('[getAllApplications] start fetching all pages');
    for (; ;) {
        console.log(`[getAllApplications] requesting page ${page}, size ${size}`);
        const res = await axiosInstance.get('/applications/all', {
            params: { ...params, page, size },
            signal,
        });
        console.log(`[getAllApplications] response page ${page}`, res.data);

        const chunk = Array.isArray(res.data?.data) ? res.data.data : [];
        console.log(`[getAllApplications] page ${page} received → ${chunk.length} rows`);
        out.push(...chunk);

        if (chunk.length < size) {
            console.log('[getAllApplications] last page reached');
            break;
        }
        page += 1;
    }

    console.log(`[getAllApplications] done → total rows ${out.length}`);
    return out;
};

export const getApplicationByRef = async (referenceNo, signal) => {
    console.log(`[getApplicationByRef] fetching application with ref ${referenceNo}`);
    const list = await getAllApplications({}, signal);
    const item = list.find(
        (a) => a.referenceNo?.toString() === referenceNo?.toString()
    );

    if (!item) {
        console.error(`[getApplicationByRef] application ${referenceNo} not found`);
        throw new Error('Application not found');
    }

    console.log('[getApplicationByRef] found application', item);
    return item;
};


export const approveApplication = async (referenceNo, rows, signal) => {
    console.log(`[approveApplication] approving application ${referenceNo}`, rows);
    const res = await axiosInstance.post(
        `/applications/${referenceNo}/approve`,
        rows,
        { signal }
    );
    console.log('[approveApplication] response', res.data);
    return res.data;
};


export const rejectApplication = async (referenceNo, reason, rows, signal) => {
    console.log(
        `[rejectApplication] rejecting application ${referenceNo}`,
        { reason, rows }
    );
    const res = await axiosInstance.post(
        `/applications/${referenceNo}/reject`,
        { reason, rows },
        { signal }
    );
    console.log('[rejectApplication] response', res.data);
    return res.data;
};


  

  export const getAssignmentsForAssignee = async (assignee, signal) => {
    const list = await getApplicationsForProcessing(signal);
    return (Array.isArray(list) ? list : []).filter(
      (t) => String(t.assignee) === String(assignee)
    );
  };
  
export const getApplicationsForProcessing = async (signal) => {
    console.log('[getApplicationsForProcessing] fetching processing queue');
    const res = await axiosInstance.get('/process/applications', { signal });
    console.log('[getApplicationsForProcessing] response', res.data);


    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
};

export const getAllTasks = async (signal) => {
    console.log('[getAllTasks] fetching all tasks');
    const res = await axiosInstance.get('/tasks', { signal });
    console.log('[getAllTasks] response', res.data);

    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
};

export const getTasksByAssignee = async (assignee, signal) => {
    console.log(`[getTasksByAssignee] fetching tasks for assignee ${assignee}`);
    const res = await axiosInstance.get(`/tasks/assigned/${assignee}`, { signal });
    console.log('[getTasksByAssignee] response', res.data);
    return Array.isArray(res.data?.data) ? res.data.data : [];
};


export const getApplicationByTask = async (taskId, signal) => {
    console.log(`[getApplicationByTask] fetching application for task ${taskId}`);
    const res = await axiosInstance.get(`/applications/task/${taskId}`, { signal });
    console.log('[getApplicationByTask] response', res.data);
    return res.data;
};
export const confirmApplication = async (payload, signal) => {
    console.log('[confirmApplication] calling /process/confirm_application', payload);

    if (!payload?.taskId) {
        throw new Error('confirmApplication → "taskId" is required');
    }
    if (typeof payload.confirmed !== 'boolean') {
        throw new Error('confirmApplication → "confirmed" must be true|false');
    }
    if (typeof payload.remarks !== 'string') {
        throw new Error('confirmApplication → "remarks" must be a string');
    }

    const res = await axiosInstance.put(
        '/process/confirm_application',
        payload,
        { signal }
    );

    console.log('[confirmApplication] response', res.data);
    return res.data;
};
export const verifyContractorFinal = async (payload, signal) => {
    // normalize payload and enforce types
    const verified =
      typeof payload.verified === 'boolean'
        ? payload.verified
        : !!payload.verified; // backward-compat with old callers
  
    if (typeof verified !== 'boolean') {
      throw new Error('"verified" must be true|false');
    }
  
    const body = {
      taskId: String(payload.taskId ?? ''),
      remarks: payload.remarks ?? '',
      verified, // <-- what backend expects
    };
  
    return axiosInstance.put('/applications/verify_contractor', body, { signal });
  };


export const verifyContractor2 = async (payload, signal) => {
    console.log('[verifyContractor] verifying contractor', payload);
    const res = await axiosInstance.put(
        '/process/verify_contractor',
        payload,
        { signal }
    );
    console.log('[verifyContractor] response', res.data);
    return res.data;
};
export const verifyContractor = async (payload, signal) => {
    console.log('[verifyContractor]', payload);
  
    if (!payload.taskId) throw new Error('taskId required');
    if (typeof payload.verified !== 'boolean')
      throw new Error('verified must be true|false');
    if (typeof payload.remarks !== 'string')
      throw new Error('remarks must be a string');
  
    return axiosInstance.put(
      '/process/verify_contractor',
      payload,
      { signal }
    );
  };
  
export const getApplicationTasks = async (signal) => {
    console.log('[getApplicationTasks] GET /process/applications');

    const res = await axiosInstance.get(
        '/process/applications',
        { signal }
    );

    console.log('[getApplicationTasks] response', res.data);
    return res.data;
};


export const getProcessingQueueAll = async (
    { status, clientTin, supplierTin, page = 0, size = 20, sort = [] } = {},
    signal
) => {
    // Build params object
    const params = { page, size };
    if (clientTin) params.clientTin = clientTin;
    if (supplierTin) params.supplierTin = supplierTin;
    // Only include `status` if it's a real filter (not 'open')
    if (status && status.toLowerCase() !== 'open') {
        params.status = status;
    }
    if (sort.length) params.sort = sort;

    console.log('[getProcessingQueueAll] calling', '/process/applications/all', 'with params', params);

    const res = await axiosInstance.get('/process/applications/all', {
        params,
        signal
    });

    console.log('[getProcessingQueueAll] response', res.data);
    return res.data?.data ?? res.data;
};
export const getApplicationTasks2 = async (params = {}, signal) => {
    const { page, size, owner, search, sort } = params;
    const query = {};
    if (Number.isInteger(page)) query.page = page;
    if (Number.isInteger(size)) query.size = size;
    if (owner) query.owner = owner;          // only include if provided
    if (search) query.search = search;       // e.g., free-text server filter if supported
    if (Array.isArray(sort) && sort.length) query.sort = sort;
  
    console.log('[getApplicationTasksLite] GET /applications/tasks', query);
    const res = await axiosInstance.get('/applications/tasks', { params: query, signal });
  
    // Server may return {status,message,data:[...]} OR just [ ... ]
    const raw = res.data?.data ?? res.data;
    const out = Array.isArray(raw) ? raw : [];
    console.log(`[getApplicationTasksLite] received ${out.length} tasks`);
    return out;
  };


import axiosInstance from 'utils/axios';
const DEFAULT_PAGE = 0;
const DEFAULT_SIZE = 30;     // what you suggested
const MAX_PAGE_SIZE = 100;  
const normalizeListEnvelope = (payload) => {
  if (!payload) return [];

  // payload could be either:
  // 1) axios full response body -> payload
  // 2) axios interceptor already unwrapped -> payload
  // We'll just look for arrays in common places.

  // direct array
  if (Array.isArray(payload)) return payload;

  // unwrap one level if needed
  const root = payload?.data ?? payload;

  // ✅ YOUR CASE: { data: { records: [...] } }
  if (Array.isArray(root?.records)) return root.records;

  // other common patterns
  if (Array.isArray(root)) return root;
  if (Array.isArray(root?.data)) return root.data;
  if (Array.isArray(root?.content)) return root.content;

  // deeper fallbacks (in case of nested envelopes)
  if (Array.isArray(root?.data?.records)) return root.data.records;
  if (Array.isArray(root?.data?.content)) return root.data.content;

  return [];
};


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
export const getMyApplications = async (params = {}, signal) => {
  const p = {
    page: DEFAULT_PAGE,
    size: DEFAULT_SIZE,
    ...params,
  };

  p.page = Number.isFinite(+p.page) && +p.page >= 0 ? +p.page : DEFAULT_PAGE;
  p.size = Number.isFinite(+p.size) && +p.size > 0 ? +p.size : DEFAULT_SIZE;
  if (p.size > MAX_PAGE_SIZE) p.size = MAX_PAGE_SIZE;

  const config = { params: p };
  if (signal) config.signal = signal;

  const res = await axiosInstance.get('/applications', config);

  // ✅ support both axios modes
  const raw = res?.data ?? res;

  console.log('[getMyApplications] raw →', raw);

  const list = normalizeListEnvelope(raw);

  console.log('[getMyApplications] extracted list length →', list.length);

  return list;
};



export const getMyApplicationsLevelOne = async (signal) => {
    console.log('[ApplicationsApis.getMyApplications] fetching my applications...');
    try {
        const response = await axiosInstance.get('/applications', { signal });
        console.log('[ApplicationsApis.getMyApplications] response →', response.data);
        // API returns { status, message, data: [ ... ] }. We want the array under "data".
        return response.data.data;
    } catch (error) {
        console.error('[ApplicationsApis.getMyApplications] Error:', error);
        throw error;
    }
};

export const getAllApplicationsbyRefNo = async (referenceNo, signal) => {
    console.log('[getAllApplicationsbyRefNo] referenceNo →', referenceNo);
    try {
        const response = await axiosInstance.get(
            '/applications/all',
            {
                params: { page: 0, size: 50 },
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
export const getHSCodeDesc = async (code, signal) => {
  const searchCode = String(code ?? '').trim();
  if (!searchCode) return null;

  const url = '/utility/searchHsCode';
  const DEBUG = typeof import.meta !== 'undefined' && import.meta.env?.DEV;
  const start = (typeof performance !== 'undefined' ? performance.now() : Date.now());

  try {
    const res = await axiosInstance.get(url, {
      params: { searchCode },   // -> ?searchCode=080270
      signal
    });

    const ms = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start).toFixed(1);

    // normalize to expected shape
    const payload = res?.data?.data ?? res?.data ?? null;

    if (DEBUG && typeof window !== 'undefined') {
      console.groupCollapsed(
        `[HSCode] GET ${url}?searchCode=${encodeURIComponent(searchCode)} • ${res.status} • ${ms}ms`
      );
      console.log('request.params:', { searchCode });
      console.log('response.status:', res.status);
      console.log('response.headers:', res.headers);
      console.log('response.data (raw):', res.data);
      console.log('payload (normalized):', payload);
      if (Array.isArray(payload)) {
        console.table(
          payload.map(x => ({
            code: x?.commodityCode ?? x?.efrisCode ?? x?.code ?? '',
            category: x?.commodityCategoryName ?? '',
            description: x?.commodityDescription ?? x?.description ?? ''
          }))
        );
      }
      console.groupEnd();
    }

    return payload;
  } catch (error) {
    const ms = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start).toFixed(1);

    if (DEBUG) {
      if (error?.response) {
        console.groupCollapsed(
          `[HSCode] GET ${url}?searchCode=${encodeURIComponent(searchCode)} • ERROR ${error.response.status} • ${ms}ms`
        );
        console.log('request.params:', { searchCode });
        console.log('error.status:', error.response.status);
        console.log('error.headers:', error.response.headers);
        console.log('error.data:', error.response.data);
        console.groupEnd();
      } else {
        console.groupCollapsed(
          `[HSCode] GET ${url}?searchCode=${encodeURIComponent(searchCode)} • NETWORK/ABORT • ${ms}ms`
        );
        console.log(error);
        console.groupEnd();
      }
    }

    throw error;
  }
};



export const getMeasureUnits = async (signal) => {
  console.log('[getMeasureUnits] fetching measure units...');
  try {
    const url = `/utility/measure_units`;
    console.log('[getMeasureUnits] GET', url);

    const response = await axiosInstance.get(url, { signal });
    console.log('[getMeasureUnits] response.data →', response.data);
    return response.data.data; // [{ typeCode, value, description }, ...]
  } catch (error) {
    console.error('[getMeasureUnits] Error fetching measure units:', error);
    throw error;
  }
};

export const createDraftApplication = async (formData, signal) => {
    console.log('[createDraftApplication] payload →', formData);
    try {
      const { data } = await axiosInstance.post('/applications/draft', formData, { signal });
      console.log('[createDraftApplication] response →', data);
      return data;
    } catch (error) {
      console.error('[createDraftApplication] Error saving draft:', error);
      throw error;
    }
  };
  export const getApplicationDrafts = async (optsOrId = {}, signal) => {
    if (typeof optsOrId === 'number' || typeof optsOrId === 'string') {
      const id = optsOrId;
      console.log('[getApplicationDrafts] fetch single →', id);
      try {
        const { data } = await axiosInstance.get(`/applications/draft/${id}`, { signal });
        console.log('[getApplicationDrafts] single response →', data);
        return data;
      } catch (error) {
        console.error('[getApplicationDrafts] Error fetching draft:', error);
        throw error;
      }
    }
  
    const { page = 0, size = 20, sort = [] } = optsOrId ?? {};
    const params = { page, size };
    if (Array.isArray(sort) && sort.length) params.sort = sort;
  
    console.log('[getApplicationDrafts] params →', params);
    try {
      const { data } = await axiosInstance.get('/applications/drafts', { params, signal });
      console.log('[getApplicationDrafts] list response →', data);
      return data;
    } catch (error) {
      console.error('[getApplicationDrafts] Error fetching drafts:', error);
      throw error;
    }
  };
export const updateDraftApplication = async (instanceId, formData, signal) => {
    console.log('[updateDraftApplication] id →', instanceId, 'payload →', formData);
    try {
      const { data } = await axiosInstance.put(`/applications/draft/${instanceId}`, formData, { signal });
      console.log('[updateDraftApplication] response →', data);
      return data;
    } catch (error) {
      console.error('[updateDraftApplication] Error updating draft:', error);
      throw error;
    }
  };
  export const deleteDraftApplication = async (instanceId, signal) => {
    console.log('[deleteDraftApplication] id →', instanceId);
    try {
      const { data } = await axiosInstance.delete(`/applications/draft/${instanceId}`, { signal });
      console.log('[deleteDraftApplication] response →', data);
      return data;
    } catch (error) {
      console.error('[deleteDraftApplication] Error deleting draft:', error);
      throw error;
    }
  };

export const getMyApplications2 = async (params = {}, signal) => {
  return getMyApplications(params, signal);
};
 // src/modules/applications/apis/ApplicationsApis.js
export const getApplicationByReference = async (referenceNo, signal) => {
  try {
    const { data } = await axiosInstance.get('/applications/reference', {
      params: { referenceNo },
      signal
    });
    return data; // should match the sample shape you shared
  } catch (e) {
    console.error('[getApplicationByReference] error', e);
    throw e;
  }
};
export const fetchApplicationByReference = async (referenceNo) => {
  if (!referenceNo) throw new Error('referenceNo is required');
  try {
    const { data: envelope } = await axiosInstance.get(
      `/applications/ref/${encodeURIComponent(referenceNo)}`
    );

    // API returns envelope?.data containing the application object
    return envelope?.data ?? null;
  } catch (err) {
    if (err?.response?.status === 404) return null; // no application found
    throw err; // bubble up other errors
  }
};

   
const ApplicationsApis = {
    createApplication,
    getAllApplications,
    getAllApplicationsbyRefNo,
    getEfrisCodeDesc,getHSCodeDesc ,
    createDraftApplication,
    getApplicationDrafts,
    updateDraftApplication,
    deleteDraftApplication,
    getMyApplications,
    getMyApplicationsLevelOne,
    getMyApplications2,
    getApplicationByReference,
    fetchApplicationByReference,
};

export default ApplicationsApis;

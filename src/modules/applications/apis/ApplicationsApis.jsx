// src/modules/applications/apis/ApplicationsApis.js
import axiosInstance from 'utils/axios';

const DEFAULT_PAGE = 0;
const DEFAULT_SIZE = 30;
const DEFAULT_DRAFT_SIZE = 20;
const MAX_PAGE_SIZE = 100;
const DEFAULT_ALL_APPLICATIONS_SIZE = 20;
const DEFAULT_REFERENCE_LOOKUP_SIZE = 50;

const IS_DEV =
  typeof import.meta !== 'undefined' && Boolean(import.meta?.env?.DEV);

const now = () =>
  typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();

const elapsedMs = (startTime) => `${(now() - startTime).toFixed(1)}ms`;

const isNil = (value) => value === null || value === undefined;

const hasValue = (value) => !isNil(value) && String(value).trim() !== '';

const toSafePage = (value, fallback = DEFAULT_PAGE) => {
  const page = Number(value);
  return Number.isInteger(page) && page >= 0 ? page : fallback;
};

const toSafeSize = (value, fallback = DEFAULT_SIZE) => {
  const size = Number(value);

  if (!Number.isInteger(size) || size <= 0) {
    return fallback;
  }

  return Math.min(size, MAX_PAGE_SIZE);
};

const normalizeSort = (sort) => {
  if (!sort) return undefined;

  if (Array.isArray(sort)) {
    const values = sort.filter(hasValue).map((item) => String(item).trim());
    if (values.length === 0) return undefined;
    return values.length === 1 ? values[0] : values;
  }

  if (typeof sort === 'string' && sort.trim()) {
    return sort.trim();
  }

  return undefined;
};

const compactObject = (source = {}) =>
  Object.entries(source).reduce((acc, [key, value]) => {
    if (isNil(value)) return acc;
    if (typeof value === 'string' && value.trim() === '') return acc;
    if (Array.isArray(value) && value.length === 0) return acc;

    acc[key] = value;
    return acc;
  }, {});

const BACKEND_MANAGED_PAYLOAD_KEYS = new Set([
  'createdOn',
  'createdAt',
  'createdBy',
  'lastUpdatedOn',
  'lastUpdatedAt',
  'lastModifiedOn',
  'lastModifiedAt',
  'updatedOn',
  'updatedAt',
  'updatedBy'
]);

const isPlainObject = (value) => {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    !(typeof File !== 'undefined' && value instanceof File) &&
    !(typeof Blob !== 'undefined' && value instanceof Blob)
  );
};

export const stripBackendManagedFields = (value) => {
  if (Array.isArray(value)) {
    return value.map(stripBackendManagedFields);
  }

  if (!isPlainObject(value)) {
    return value;
  }

  return Object.entries(value).reduce((acc, [key, currentValue]) => {
    if (BACKEND_MANAGED_PAYLOAD_KEYS.has(key)) {
      return acc;
    }

    acc[key] = stripBackendManagedFields(currentValue);
    return acc;
  }, {});
};

const serializeParams = (params = {}) => {
  const pairs = [];

  Object.entries(params).forEach(([key, value]) => {
    if (isNil(value)) return;

    const append = (item) => {
      if (isNil(item)) return;
      if (typeof item === 'string' && item.trim() === '') return;
      pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(item)}`);
    };

    if (Array.isArray(value)) {
      value.forEach(append);
      return;
    }

    append(value);
  });

  return pairs.join('&');
};

const buildPagedParams = (
  params = {},
  {
    defaultPage = DEFAULT_PAGE,
    defaultSize = DEFAULT_SIZE,
    includeSort = true
  } = {}
) => {
  const normalized = {
    ...params,
    page: toSafePage(params.page, defaultPage),
    size: toSafeSize(params.size, defaultSize)
  };

  if (includeSort) {
    const sort = normalizeSort(params.sort);
    if (sort?.length) {
      normalized.sort = sort;
    } else {
      delete normalized.sort;
    }
  }

  return compactObject(normalized);
};

const getResponseBody = (response) => response?.data ?? response;

export const normalizeListEnvelope = (payload) => {
  if (!payload) return [];

  if (Array.isArray(payload)) return payload;

  const candidates = [
    payload?.records,
    payload?.content,
    payload?.items,
    payload?.results,
    payload?.data,
    payload?.data?.records,
    payload?.data?.content,
    payload?.data?.items,
    payload?.data?.results,
    payload?.data?.data,
    payload?.data?.data?.records,
    payload?.data?.data?.content,
    payload?.data?.data?.items,
    payload?.data?.data?.results,
    payload?.payload,
    payload?.payload?.records,
    payload?.payload?.content,
    payload?.payload?.items,
    payload?.payload?.results
  ];

  const list = candidates.find(Array.isArray);
  return Array.isArray(list) ? list : [];
};

const normalizeDataEnvelope = (payload) => {
  if (!payload) return payload;

  if (Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return payload.data;
  }

  return payload;
};

const isAbortError = (error) =>
  error?.name === 'CanceledError' ||
  error?.name === 'AbortError' ||
  error?.code === 'ERR_CANCELED' ||
  error?.message === 'canceled';

const decorateError = (error, context) => {
  if (!error || typeof error !== 'object') {
    return error;
  }

  error.appContext = {
    ...context,
    status: error?.response?.status,
    url: error?.config?.url,
    method: error?.config?.method,
    isAbort: isAbortError(error)
  };

  return error;
};

const devLogSuccess = ({ label, method, url, params, data, response, body, startedAt }) => {
  if (!IS_DEV || typeof console === 'undefined') return;

  const status = response?.status ?? 'OK';
  const title = `[ApplicationsApis] ${label || method.toUpperCase()} ${url} • ${status} • ${elapsedMs(startedAt)}`;

  if (typeof console.groupCollapsed === 'function') {
    console.groupCollapsed(title);
    if (params) console.log('params:', params);
    if (!isNil(data)) console.log('payload:', data);
    console.log('response:', response);
    console.log('body:', body);
    console.groupEnd();
    return;
  }

  console.log(title, { params, payload: data, response, body });
};

const devLogError = ({ label, method, url, params, data, error, startedAt }) => {
  if (!IS_DEV || typeof console === 'undefined') return;

  const status = error?.response?.status ?? (isAbortError(error) ? 'ABORTED' : 'ERROR');
  const title = `[ApplicationsApis] ${label || method.toUpperCase()} ${url} • ${status} • ${elapsedMs(startedAt)}`;

  if (typeof console.groupCollapsed === 'function') {
    console.groupCollapsed(title);
    if (params) console.log('params:', params);
    if (!isNil(data)) console.log('payload:', data);
    console.log('error:', error);
    console.log('error.response:', error?.response);
    console.groupEnd();
    return;
  }

  console.error(title, { params, payload: data, error });
};

const request = async ({
  method = 'get',
  url,
  params,
  data,
  signal,
  label,
  responseType
}) => {
  const startedAt = now();
  const normalizedMethod = method.toLowerCase();
  const config = {
    method: normalizedMethod,
    url
  };

  const cleanParams = params ? compactObject(params) : undefined;

  if (cleanParams && Object.keys(cleanParams).length) {
    config.params = cleanParams;
    config.paramsSerializer = { serialize: serializeParams };
  }

  if (!isNil(data)) {
    config.data = ['post', 'put', 'patch'].includes(normalizedMethod)
      ? stripBackendManagedFields(data)
      : data;
  }

  if (signal) {
    config.signal = signal;
  }

  if (responseType) {
    config.responseType = responseType;
  }

  try {
    const response = await axiosInstance.request(config);
    const body = getResponseBody(response);

    devLogSuccess({
      label,
      method: normalizedMethod,
      url,
      params: cleanParams,
      data,
      response,
      body,
      startedAt
    });

    return body;
  } catch (error) {
    devLogError({
      label,
      method: normalizedMethod,
      url,
      params: cleanParams,
      data,
      error,
      startedAt
    });

    throw decorateError(error, {
      label,
      method: normalizedMethod,
      url,
      params: cleanParams
    });
  }
};

const ensureRequired = (value, fieldName) => {
  if (!hasValue(value)) {
    throw new Error(`${fieldName} is required`);
  }

  return String(value).trim();
};

export const createApplication = async (formData, signal) => {
  return request({
    method: 'post',
    url: '/applications',
    data: formData,
    signal,
    label: 'createApplication'
  });
};

export const getAllApplications = async (params = {}, signal) => {
  const requestParams = buildPagedParams(params, {
    defaultPage: DEFAULT_PAGE,
    defaultSize: DEFAULT_ALL_APPLICATIONS_SIZE
  });

  return request({
    method: 'get',
    url: '/applications/all',
    params: requestParams,
    signal,
    label: 'getAllApplications'
  });
};

export const getMyApplications = async (params = {}, signal) => {
  const requestParams = buildPagedParams(params, {
    defaultPage: DEFAULT_PAGE,
    defaultSize: DEFAULT_SIZE
  });

  const body = await request({
    method: 'get',
    url: '/applications',
    params: requestParams,
    signal,
    label: 'getMyApplications'
  });

  return normalizeListEnvelope(body);
};

export const getMyApplicationsLevelOne = async (signal) => {
  const body = await request({
    method: 'get',
    url: '/applications',
    signal,
    label: 'getMyApplicationsLevelOne'
  });

  return normalizeListEnvelope(body);
};

export const getAllApplicationsbyRefNo = async (referenceNo, signal) => {
  const targetReference = ensureRequired(referenceNo, 'referenceNo');

  const body = await request({
    method: 'get',
    url: '/applications/all',
    params: {
      page: DEFAULT_PAGE,
      size: DEFAULT_REFERENCE_LOOKUP_SIZE
    },
    signal,
    label: 'getAllApplicationsbyRefNo'
  });

  const applications = normalizeListEnvelope(body);

  return applications.filter((application) => {
    const candidate =
      application?.referenceNo ??
      application?.referenceNumber ??
      application?.applicationReferenceNo ??
      application?.applicationReferenceNumber;

    return String(candidate ?? '').trim() === targetReference;
  });
};

export const getEfrisCodeDesc = async (code, signal) => {
  const categoryCode = ensureRequired(code, 'code');

  const body = await request({
    method: 'get',
    url: `/utility/category/${encodeURIComponent(categoryCode)}`,
    signal,
    label: 'getEfrisCodeDesc'
  });

  return normalizeDataEnvelope(body);
};

export const getHSCodeDesc = async (code, signal) => {
  const searchCode = String(code ?? '').trim();

  if (!searchCode) {
    return null;
  }

  const body = await request({
    method: 'get',
    url: '/utility/searchHsCode',
    params: { searchCode },
    signal,
    label: 'getHSCodeDesc'
  });

  return normalizeDataEnvelope(body);
};

export const getMeasureUnits = async (signal) => {
  const body = await request({
    method: 'get',
    url: '/utility/measure_units',
    signal,
    label: 'getMeasureUnits'
  });

  return normalizeListEnvelope(body);
};

export const createDraftApplication = async (formData, signal) => {
  return request({
    method: 'post',
    url: '/applications/draft',
    data: formData,
    signal,
    label: 'createDraftApplication'
  });
};

export const getApplicationDrafts = async (optsOrId = {}, signal) => {
  if (typeof optsOrId === 'number' || typeof optsOrId === 'string') {
    const id = ensureRequired(optsOrId, 'draft id');

    return request({
      method: 'get',
      url: `/applications/draft/${encodeURIComponent(id)}`,
      signal,
      label: 'getApplicationDrafts.single'
    });
  }

  const requestParams = buildPagedParams(optsOrId ?? {}, {
    defaultPage: DEFAULT_PAGE,
    defaultSize: DEFAULT_DRAFT_SIZE
  });

  return request({
    method: 'get',
    url: '/applications/drafts',
    params: requestParams,
    signal,
    label: 'getApplicationDrafts.list'
  });
};

export const updateDraftApplication = async (instanceId, formData, signal) => {
  const id = ensureRequired(instanceId, 'draft instanceId');

  return request({
    method: 'put',
    url: `/applications/draft/${encodeURIComponent(id)}`,
    data: formData,
    signal,
    label: 'updateDraftApplication'
  });
};

export const deleteDraftApplication = async (instanceId, signal) => {
  const id = ensureRequired(instanceId, 'draft instanceId');

  return request({
    method: 'delete',
    url: `/applications/draft/${encodeURIComponent(id)}`,
    signal,
    label: 'deleteDraftApplication'
  });
};

export const getMyApplications2 = async (params = {}, signal) => {
  return getMyApplications(params, signal);
};

export const getApplicationByReference = async (referenceNo, signal) => {
  const ref = ensureRequired(referenceNo, 'referenceNo');

  return request({
    method: 'get',
    url: '/applications/reference',
    params: { referenceNo: ref },
    signal,
    label: 'getApplicationByReference'
  });
};

export const fetchApplicationByReference = async (referenceNo, signal) => {
  const ref = ensureRequired(referenceNo, 'referenceNo');

  try {
    const body = await request({
      method: 'get',
      url: `/applications/ref/${encodeURIComponent(ref)}`,
      signal,
      label: 'fetchApplicationByReference'
    });

    return normalizeDataEnvelope(body) ?? null;
  } catch (error) {
    if (error?.response?.status === 404) {
      return null;
    }

    throw error;
  }
};

const ApplicationsApis = {
  createApplication,
  getAllApplications,
  getAllApplicationsbyRefNo,
  getEfrisCodeDesc,
  getHSCodeDesc,
  getMeasureUnits,
  createDraftApplication,
  getApplicationDrafts,
  updateDraftApplication,
  deleteDraftApplication,
  getMyApplications,
  getMyApplicationsLevelOne,
  getMyApplications2,
  getApplicationByReference,
  fetchApplicationByReference,
  normalizeListEnvelope,
  stripBackendManagedFields
};

export default ApplicationsApis;

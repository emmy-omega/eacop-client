import axiosInstance from 'utils/axios';

/**
 * Enterprise-grade EACOP / application processing API service.
 *
 * Goals:
 * - Maintain existing exported function names.
 * - Avoid unnecessary full-table loading where server-side lookup is possible.
 * - Keep AbortController signal support.
 * - Normalize envelope responses safely.
 * - Prevent infinite pagination loops.
 * - Keep production logs quiet.
 * - Validate critical workflow payloads before API calls.
 * - Preserve existing return-shape expectations as much as possible.
 */

const DEFAULT_PAGE_SIZE = 50;
const DEFAULT_QUEUE_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 200;
const MAX_FETCH_ALL_PAGES = 500;

const IS_DEV =
  typeof import.meta !== 'undefined'
    ? Boolean(import.meta.env?.DEV)
    : typeof process !== 'undefined'
      ? process.env.NODE_ENV !== 'production'
      : false;

const inflightGetRequests = new Map();

const logger = {
  debug: (...args) => {
    if (IS_DEV) console.debug(...args);
  },
  info: (...args) => {
    if (IS_DEV) console.info(...args);
  },
  warn: (...args) => {
    if (IS_DEV) console.warn(...args);
  },
  error: (...args) => {
    if (IS_DEV) console.error(...args);
  },
  groupCollapsed: (label) => {
    if (IS_DEV && console.groupCollapsed) console.groupCollapsed(label);
  },
  groupEnd: () => {
    if (IS_DEV && console.groupEnd) console.groupEnd();
  },
};

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const hasValue = (value) =>
  value !== undefined &&
  value !== null &&
  !(typeof value === 'string' && value.trim() === '');

const compactParams = (params = {}) => {
  const out = {};

  Object.entries(params || {}).forEach(([key, value]) => {
    if (!hasValue(value)) return;

    if (Array.isArray(value)) {
      if (value.length) out[key] = value;
      return;
    }

    out[key] = typeof value === 'string' ? value.trim() : value;
  });

  return out;
};

const stableStringify = (value) => {
  if (!isPlainObject(value)) return JSON.stringify(value);

  return JSON.stringify(
    Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = value[key];
        return acc;
      }, {})
  );
};

const buildUrlKey = (url, params) => `${url}?${stableStringify(compactParams(params))}`;

const unwrapData = (responseOrData) => {
  const data = responseOrData?.data ?? responseOrData;

  if (data?.data !== undefined) return data.data;
  if (data?.body !== undefined) return data.body;
  if (data?.result !== undefined) return data.result;

  return data;
};

const unwrapEnvelope = (responseOrData) => responseOrData?.data ?? responseOrData;

const extractArray = (responseOrData) => {
  const raw = unwrapData(responseOrData);

  if (Array.isArray(raw)) return raw;

  if (Array.isArray(raw?.content)) return raw.content;
  if (Array.isArray(raw?.items)) return raw.items;
  if (Array.isArray(raw?.records)) return raw.records;
  if (Array.isArray(raw?.rows)) return raw.rows;
  if (Array.isArray(raw?.applications)) return raw.applications;
  if (Array.isArray(raw?.tasks)) return raw.tasks;

  return [];
};

const extractPageItems = (responseOrData) => extractArray(responseOrData);

const toPositiveInteger = (value, fallback) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 ? number : fallback;
};

const clampSize = (value, fallback = DEFAULT_PAGE_SIZE) => {
  const size = toPositiveInteger(value, fallback);
  if (size < 1) return fallback;
  return Math.min(size, MAX_PAGE_SIZE);
};

const normalizeSort = (sort) => {
  if (!Array.isArray(sort)) return undefined;
  return sort.filter(Boolean);
};

const normalizeString = (value) => String(value ?? '').trim();

const assertRequired = (value, fieldName, context) => {
  if (!hasValue(value)) {
    throw new Error(`${context} → "${fieldName}" is required`);
  }

  return value;
};

const assertString = (value, fieldName, context, { allowEmpty = true } = {}) => {
  if (typeof value !== 'string') {
    throw new Error(`${context} → "${fieldName}" must be a string`);
  }

  if (!allowEmpty && value.trim() === '') {
    throw new Error(`${context} → "${fieldName}" is required`);
  }

  return value;
};

const normalizeBoolean = (value, fieldName, context) => {
  if (typeof value === 'boolean') return value;

  if (typeof value === 'string') {
    const clean = value.trim().toLowerCase();
    if (clean === 'true') return true;
    if (clean === 'false') return false;
  }

  throw new Error(`${context} → "${fieldName}" must be true|false`);
};

const normalizeRows = (rows, context) => {
  if (Array.isArray(rows)) return rows;

  if (rows && typeof rows === 'object') {
    return [rows];
  }

  throw new Error(`${context} → "rows" must be an array or row object`);
};

const getServerMessage = (error) => {
  const data = error?.response?.data;

  return (
    data?.header?.message ||
    data?.message ||
    data?.error ||
    data?.detail ||
    data?.title ||
    error?.message
  );
};

const isAbortError = (error) =>
  error?.name === 'CanceledError' ||
  error?.code === 'ERR_CANCELED' ||
  error?.message === 'canceled' ||
  error?.message === 'Request aborted';

const isNotFoundOrMethodUnavailable = (error) => {
  const status = error?.response?.status;
  return status === 404 || status === 405;
};

const normalizeApiError = (error, fallbackMessage) => {
  if (isAbortError(error)) {
    throw error;
  }

  const status = error?.response?.status;
  const message = getServerMessage(error) || fallbackMessage || 'Request failed';

  const normalized = new Error(message);
  normalized.status = status;
  normalized.data = error?.response?.data;
  normalized.originalError = error;

  throw normalized;
};

const getData = async (
  url,
  {
    params,
    signal,
    dedupe = true,
    label = url,
  } = {}
) => {
  const cleanParams = compactParams(params);
  const key = buildUrlKey(url, cleanParams);
  const canDedupe = dedupe && !signal;

  if (canDedupe && inflightGetRequests.has(key)) {
    logger.debug(`[api] deduped GET ${label}`, cleanParams);
    return inflightGetRequests.get(key);
  }

  const request = axiosInstance
    .get(url, {
      params: cleanParams,
      signal,
    })
    .then((res) => res.data)
    .catch((error) => normalizeApiError(error, `Failed to fetch ${label}`))
    .finally(() => {
      if (canDedupe) inflightGetRequests.delete(key);
    });

  if (canDedupe) inflightGetRequests.set(key, request);

  return request;
};

const postData = async (url, body, { signal, label = url } = {}) => {
  try {
    const res = await axiosInstance.post(url, body, { signal });
    return res.data;
  } catch (error) {
    normalizeApiError(error, `Failed to submit ${label}`);
  }
};

const putData = async (url, body, { signal, label = url, returnAxiosResponse = false } = {}) => {
  try {
    const res = await axiosInstance.put(url, body, { signal });
    return returnAxiosResponse ? res : res.data;
  } catch (error) {
    normalizeApiError(error, `Failed to update ${label}`);
  }
};

const findByReferenceNo = (items, referenceNo) => {
  const target = normalizeString(referenceNo);

  return (Array.isArray(items) ? items : []).find(
    (item) => normalizeString(item?.referenceNo) === target
  );
};

const buildPaginationParams = ({
  page = 0,
  size = DEFAULT_PAGE_SIZE,
  sort,
  ...rest
} = {}) => {
  const params = {
    ...rest,
    page: toPositiveInteger(page, 0),
    size: clampSize(size, DEFAULT_PAGE_SIZE),
  };

  const normalizedSort = normalizeSort(sort);
  if (normalizedSort?.length) params.sort = normalizedSort;

  return compactParams(params);
};

const buildQueueParams = ({
  status,
  clientTin,
  supplierTin,
  page = 0,
  size = DEFAULT_QUEUE_PAGE_SIZE,
  sort = [],
  search,
  owner,
  assignee,
  ...rest
} = {}) => {
  const params = {
    ...rest,
    page: toPositiveInteger(page, 0),
    size: clampSize(size, DEFAULT_QUEUE_PAGE_SIZE),
  };

  if (clientTin) params.clientTin = normalizeString(clientTin);
  if (supplierTin) params.supplierTin = normalizeString(supplierTin);
  if (search) params.search = normalizeString(search);
  if (owner) params.owner = normalizeString(owner);
  if (assignee) params.assignee = normalizeString(assignee);

  /**
   * Existing behavior preserved:
   * status=open is treated as the default open queue and not sent.
   */
  if (status && normalizeString(status).toLowerCase() !== 'open') {
    params.status = normalizeString(status);
  }

  const normalizedSort = normalizeSort(sort);
  if (normalizedSort?.length) params.sort = normalizedSort;

  return compactParams(params);
};

const buildTaskQueryParams = ({
  page,
  size,
  owner,
  search,
  sort,
  status,
  assignee,
  ...rest
} = {}) => {
  const query = { ...rest };

  if (Number.isInteger(Number(page))) query.page = Number(page);
  if (Number.isInteger(Number(size))) query.size = clampSize(size, DEFAULT_QUEUE_PAGE_SIZE);
  if (owner) query.owner = normalizeString(owner);
  if (search) query.search = normalizeString(search);
  if (status) query.status = normalizeString(status);
  if (assignee) query.assignee = normalizeString(assignee);

  const normalizedSort = normalizeSort(sort);
  if (normalizedSort?.length) query.sort = normalizedSort;

  return compactParams(query);
};

const buildConfirmPayload = (payload = {}) => {
  const context = 'confirmApplication';

  assertRequired(payload.taskId, 'taskId', context);

  return {
    ...payload,
    taskId: normalizeString(payload.taskId),
    confirmed: normalizeBoolean(payload.confirmed, 'confirmed', context),
    remarks: assertString(payload.remarks, 'remarks', context),
  };
};

const buildVerifyContractorPayload = (payload = {}) => {
  const context = 'verifyContractor';

  assertRequired(payload.taskId, 'taskId', context);

  return {
    ...payload,
    taskId: normalizeString(payload.taskId),
    verified: normalizeBoolean(payload.verified, 'verified', context),
    remarks:
      typeof payload.remarks === 'string'
        ? payload.remarks
        : normalizeString(payload.remarks),
  };
};

/**
 * Fetch all application pages.
 *
 * Existing behavior preserved:
 * - Returns a flat array.
 * - Starts from params.page or 0.
 * - Uses params.size or 50.
 *
 * Enhancement:
 * - Prevents infinite loops.
 * - Supports content/items/records envelope styles.
 * - Removes internal-only maxPages from the API query.
 */
export const getAllApplications = async (params = {}, signal) => {
  const {
    maxPages = MAX_FETCH_ALL_PAGES,
    ...restParams
  } = params || {};

  const size = clampSize(restParams.size ?? DEFAULT_PAGE_SIZE, DEFAULT_PAGE_SIZE);
  let page = toPositiveInteger(restParams.page, 0);

  const out = [];
  let pagesFetched = 0;

  logger.groupCollapsed('[getAllApplications] fetch paged applications');

  try {
    while (pagesFetched < maxPages) {
      const query = buildPaginationParams({
        ...restParams,
        page,
        size,
      });

      logger.debug('[getAllApplications] requesting page', query);

      const data = await getData('/applications/all', {
        params: query,
        signal,
        label: 'applications',
        dedupe: false,
      });

      const chunk = extractPageItems(data);
      out.push(...chunk);

      logger.debug(`[getAllApplications] page ${page} rows`, chunk.length);

      if (chunk.length < size) break;

      page += 1;
      pagesFetched += 1;
    }

    if (pagesFetched >= maxPages) {
      logger.warn(
        `[getAllApplications] stopped after ${maxPages} pages to prevent unbounded fetching`
      );
    }

    logger.debug('[getAllApplications] total rows', out.length);
    return out;
  } finally {
    logger.groupEnd();
  }
};

/**
 * Optimized reference lookup.
 *
 * Strategy:
 * 1. Try direct resource lookup: /applications/{referenceNo}
 * 2. Try server-side filtered list: /applications/all?referenceNo=...
 * 3. Fallback to existing full-list scan for compatibility.
 */
export const getApplicationByRef = async (referenceNo, signal) => {
  const context = 'getApplicationByRef';
  const ref = normalizeString(assertRequired(referenceNo, 'referenceNo', context));
  const encodedRef = encodeURIComponent(ref);

  logger.groupCollapsed(`[getApplicationByRef] ${ref}`);

  try {
    /**
     * Some environments expose direct lookup.
     * Fallback is used only when endpoint is unavailable.
     */
    try {
      const direct = await getData(`/applications/${encodedRef}`, {
        signal,
        label: `application ${ref}`,
        dedupe: false,
      });

      const directBody = unwrapData(direct);

      if (Array.isArray(directBody)) {
        const matched = findByReferenceNo(directBody, ref);
        if (matched) return matched;
      }

      if (
        directBody &&
        typeof directBody === 'object' &&
        normalizeString(directBody.referenceNo) === ref
      ) {
        return directBody;
      }
    } catch (error) {
      if (!isNotFoundOrMethodUnavailable(error)) throw error;
      logger.debug('[getApplicationByRef] direct lookup unavailable, falling back');
    }

    /**
     * Try filtered list call.
     * If backend ignores the filter, exact match check protects correctness.
     */
    try {
      const filtered = await getData('/applications/all', {
        params: {
          referenceNo: ref,
          page: 0,
          size: 5,
        },
        signal,
        label: `application search ${ref}`,
        dedupe: false,
      });

      const match = findByReferenceNo(extractArray(filtered), ref);
      if (match) return match;
    } catch (error) {
      if (!isNotFoundOrMethodUnavailable(error)) throw error;
      logger.debug('[getApplicationByRef] filtered lookup unavailable, falling back');
    }

    /**
     * Compatibility fallback matching the old implementation.
     */
    const list = await getAllApplications({}, signal);
    const item = findByReferenceNo(list, ref);

    if (!item) {
      const notFound = new Error(`Application ${ref} not found`);
      notFound.status = 404;
      throw notFound;
    }

    return item;
  } finally {
    logger.groupEnd();
  }
};

export const approveApplication = async (referenceNo, rows, signal) => {
  const context = 'approveApplication';
  const ref = normalizeString(assertRequired(referenceNo, 'referenceNo', context));
  const body = normalizeRows(rows, context);

  logger.debug('[approveApplication] approving', { referenceNo: ref, rows: body.length });

  return postData(`/applications/${encodeURIComponent(ref)}/approve`, body, {
    signal,
    label: `approve application ${ref}`,
  });
};

export const rejectApplication = async (referenceNo, reason, rows, signal) => {
  const context = 'rejectApplication';
  const ref = normalizeString(assertRequired(referenceNo, 'referenceNo', context));
  const cleanReason = assertString(reason, 'reason', context, { allowEmpty: false });
  const cleanRows = normalizeRows(rows, context);

  logger.debug('[rejectApplication] rejecting', {
    referenceNo: ref,
    reason: cleanReason,
    rows: cleanRows.length,
  });

  return postData(
    `/applications/${encodeURIComponent(ref)}/reject`,
    {
      reason: cleanReason.trim(),
      rows: cleanRows,
    },
    {
      signal,
      label: `reject application ${ref}`,
    }
  );
};

/**
 * Existing fallback behavior:
 * - Load processing queue.
 * - Filter client-side by assignee.
 *
 * Enhancement:
 * - First tries server-side assignee filter on processing endpoint.
 */
export const getAssignmentsForAssignee = async (assignee, signal) => {
  const context = 'getAssignmentsForAssignee';
  const cleanAssignee = normalizeString(assertRequired(assignee, 'assignee', context));

  try {
    const filtered = await getData('/process/applications', {
      params: { assignee: cleanAssignee },
      signal,
      label: `assignments for ${cleanAssignee}`,
      dedupe: false,
    });

    const serverItems = extractArray(filtered);
    const exactServerItems = serverItems.filter(
      (task) => normalizeString(task?.assignee) === cleanAssignee
    );

    if (exactServerItems.length) return exactServerItems;
  } catch (error) {
    if (!isNotFoundOrMethodUnavailable(error)) throw error;
    logger.debug('[getAssignmentsForAssignee] server-side filter unavailable, falling back');
  }

  const list = await getApplicationsForProcessing(signal);

  return (Array.isArray(list) ? list : []).filter(
    (task) => normalizeString(task?.assignee) === cleanAssignee
  );
};

export const getApplicationsForProcessing = async (signal) => {
  const data = await getData('/process/applications', {
    signal,
    label: 'processing applications',
    dedupe: false,
  });

  return extractArray(data);
};

export const getAllTasks = async (signal) => {
  const data = await getData('/tasks', {
    signal,
    label: 'tasks',
    dedupe: false,
  });

  return extractArray(data);
};

export const getTasksByAssignee = async (assignee, signal) => {
  const context = 'getTasksByAssignee';
  const cleanAssignee = normalizeString(assertRequired(assignee, 'assignee', context));

  const data = await getData(`/tasks/assigned/${encodeURIComponent(cleanAssignee)}`, {
    signal,
    label: `tasks assigned to ${cleanAssignee}`,
    dedupe: false,
  });

  return extractArray(data);
};

export const getApplicationByTask = async (taskId, signal) => {
  const context = 'getApplicationByTask';
  const cleanTaskId = normalizeString(assertRequired(taskId, 'taskId', context));

  const data = await getData(`/applications/task/${encodeURIComponent(cleanTaskId)}`, {
    signal,
    label: `application by task ${cleanTaskId}`,
    dedupe: false,
  });

  /**
   * Existing behavior preserved:
   * old function returned res.data, not only res.data.data.
   */
  return unwrapEnvelope(data);
};

export const confirmApplication = async (payload, signal) => {
  const body = buildConfirmPayload(payload);

  logger.debug('[confirmApplication] payload', {
    taskId: body.taskId,
    confirmed: body.confirmed,
    hasRemarks: Boolean(body.remarks),
  });

  return putData('/process/confirm_application', body, {
    signal,
    label: 'confirm application',
  });
};

/**
 * Existing function preserved.
 *
 * Note:
 * Existing implementation returned the full Axios response.
 * This keeps that behavior to avoid breaking screens that read response.data.
 */
export const verifyContractorFinal = async (payload, signal) => {
  const body = buildVerifyContractorPayload(payload);

  return putData('/applications/verify_contractor', body, {
    signal,
    label: 'verify contractor final',
    returnAxiosResponse: true,
  });
};

export const verifyContractor2 = async (payload, signal) => {
  const body = buildVerifyContractorPayload(payload);

  return putData('/process/verify_contractor', body, {
    signal,
    label: 'verify contractor',
  });
};

/**
 * Existing function preserved.
 *
 * Note:
 * Existing implementation returned the full Axios response.
 * This keeps that behavior to avoid breaking current consumers.
 */
export const verifyContractor = async (payload, signal) => {
  const body = buildVerifyContractorPayload(payload);

  return putData('/process/verify_contractor', body, {
    signal,
    label: 'verify contractor',
    returnAxiosResponse: true,
  });
};

export const getApplicationTasks = async (signal) => {
  const data = await getData('/process/applications', {
    signal,
    label: 'application tasks',
    dedupe: false,
  });

  /**
   * Existing behavior preserved:
   * old function returned res.data directly.
   */
  return unwrapEnvelope(data);
};

export const getProcessingQueueAll = async (
  {
    status,
    clientTin,
    supplierTin,
    page = 0,
    size = DEFAULT_QUEUE_PAGE_SIZE,
    sort = [],
    search,
    owner,
    assignee,
    ...rest
  } = {},
  signal
) => {
  const params = buildQueueParams({
    status,
    clientTin,
    supplierTin,
    page,
    size,
    sort,
    search,
    owner,
    assignee,
    ...rest,
  });

  logger.debug('[getProcessingQueueAll] params', params);

  const data = await getData('/process/applications/all', {
    params,
    signal,
    label: 'processing queue',
    dedupe: false,
  });

  /**
   * Existing behavior preserved:
   * old function returned res.data?.data ?? res.data.
   */
  return unwrapData(data);
};

export const getApplicationTasks2 = async (params = {}, signal) => {
  const query = buildTaskQueryParams(params);

  logger.debug('[getApplicationTasks2] params', query);

  const data = await getData('/applications/tasks', {
    params: query,
    signal,
    label: 'application tasks lite',
    dedupe: false,
  });

  return extractArray(data);
};

/**
 * Optional utility for screens that need a consistent paginated shape.
 * This does not affect existing exports above.
 */
export const normalizePageResponse = (responseOrData) => {
  const raw = unwrapData(responseOrData);

  if (Array.isArray(raw)) {
    return {
      items: raw,
      page: 0,
      size: raw.length,
      totalElements: raw.length,
      totalPages: 1,
      last: true,
    };
  }

  return {
    items: extractArray(raw),
    page: Number(raw?.number ?? raw?.page ?? raw?.pageNumber ?? 0),
    size: Number(raw?.size ?? raw?.pageSize ?? extractArray(raw).length),
    totalElements: Number(raw?.totalElements ?? raw?.total ?? extractArray(raw).length),
    totalPages: Number(raw?.totalPages ?? 1),
    last: Boolean(raw?.last ?? false),
  };
};
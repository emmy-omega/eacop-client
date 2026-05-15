// src/modules/applications/drafts/applicationDraftUtils.js

export const APPLICATION_DRAFT_META_STORAGE_KEY = 'eacop.applicationDraftMeta.v1';

export const APPLICATION_STEPS = Object.freeze([
  { index: 0, key: 'purpose', label: 'Application Purpose' },
  { index: 1, key: 'supplier', label: 'Supplier Details' },
  { index: 2, key: 'client', label: 'Applicant / Client' },
  { index: 3, key: 'contract', label: 'Contract Details' },
  { index: 4, key: 'transactions', label: 'Transaction Details' },
  { index: 5, key: 'attachments', label: 'Attachments' },
  { index: 6, key: 'preview', label: 'Preview & Submit' }
]);

const DB_MANAGED_KEYS = new Set([
  'createdOn',
  'createdAt',
  'createdBy',
  'lastUpdatedOn',
  'lastUpdatedAt',
  'lastModifiedOn',
  'lastModifiedAt',
  'updatedBy',
  'approvedOn',
  'submittedOn',
  'reviewedOn',
  'applicationStatus',
  'currentStatus',
  'reviews',
  'tasks',
  'auditTrail',
  'workflowTaskId',
  'taskId',
  'taskName',
  'taskOwner',
  'taskDescription'
]);

const ROOT_ID_KEYS = new Set([
  'id',
  'instanceId',
  'internalId',
  'draftId',
  'applicationId'
]);

const DRAFT_ONLY_KEYS = new Set([
  '__draft',
  '__draftMeta',
  '__clientDraftMeta',
  'draftMeta',
  'draftStage',
  'draftStep',
  'lastSavedStep'
]);

export const isPlainObject = (value) => {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof File) && !(value instanceof Blob);
};

export const safeString = (value) => String(value ?? '').trim();

export const cloneSerializable = (value) => {
  if (value === null || value === undefined) return value;
  if (value instanceof File || value instanceof Blob) return value;

  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // Fall through to JSON clone.
    }
  }

  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
};



const isMeaningfulScalar = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim() !== '';
  return true;
};

export const compactApplicationDraftBody = (value) => {
  if (Array.isArray(value)) {
    const compactedItems = value
      .map((item) => compactApplicationDraftBody(item))
      .filter((item) => {
        if (item === null || item === undefined) return false;
        if (typeof item === 'string') return item.trim() !== '';
        if (Array.isArray(item)) return item.length > 0;
        if (isPlainObject(item)) return Object.keys(item).length > 0;
        return true;
      });

    return compactedItems;
  }

  if (!isPlainObject(value)) {
    return value;
  }

  return Object.entries(value).reduce((acc, [key, currentValue]) => {
    const compacted = compactApplicationDraftBody(currentValue);

    if (!isMeaningfulScalar(compacted)) return acc;
    if (Array.isArray(compacted) && compacted.length === 0) return acc;
    if (isPlainObject(compacted) && Object.keys(compacted).length === 0) return acc;

    acc[key] = compacted;
    return acc;
  }, {});
};

export const deepOmitKeys = (value, keysToOmit, { omitRootIds = false, isRoot = true } = {}) => {
  if (Array.isArray(value)) {
    return value.map((item) => deepOmitKeys(item, keysToOmit, { omitRootIds: false, isRoot: false }));
  }

  if (!isPlainObject(value)) {
    return value;
  }

  return Object.entries(value).reduce((acc, [key, currentValue]) => {
    const omitBecauseDbManaged = keysToOmit.has(key);
    const omitBecauseRootId = isRoot && omitRootIds && ROOT_ID_KEYS.has(key);
    const omitBecauseDraftOnly = DRAFT_ONLY_KEYS.has(key);

    if (omitBecauseDbManaged || omitBecauseRootId || omitBecauseDraftOnly) {
      return acc;
    }

    acc[key] = deepOmitKeys(currentValue, keysToOmit, {
      omitRootIds: false,
      isRoot: false
    });
    return acc;
  }, {});
};

export const sanitizeApplicationBody = (
  formData,
  { forFinalSubmit = false, compact = false, status } = {}
) => {
  const cloned = cloneSerializable(formData || {});

  const cleaned = deepOmitKeys(cloned, DB_MANAGED_KEYS, {
    omitRootIds: forFinalSubmit,
    isRoot: true
  });

  const body = compact ? compactApplicationDraftBody(cleaned) : cleaned;

  if (status) {
    body.status = status;
  }

  return body || {};
};

export const buildDraftPayload = (formData) => {
  // The draft endpoint uses the same business request object, but saving can happen before
  // every section is complete. Compacting removes empty default fields that commonly trigger
  // 400 validation errors on Java DTOs, while preserving all user-entered values.
  return sanitizeApplicationBody(formData, {
    forFinalSubmit: false,
    compact: true,
    status: 'DRAFTED'
  });
};

export const buildFinalSubmitPayload = (formData) => {
  return sanitizeApplicationBody(formData, { forFinalSubmit: true, compact: false });
};

export const unwrapEnvelope = (payload) => {
  if (!payload) return payload;

  const candidates = [
    payload?.data?.application,
    payload?.application,
    payload?.data?.data?.application,
    payload?.data?.data,
    payload?.data,
    payload?.payload?.application,
    payload?.payload,
    payload
  ];

  return candidates.find((candidate) => candidate && typeof candidate === 'object') ?? payload;
};

export const normalizeDraftList = (payload) => {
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
    payload?.payload,
    payload?.payload?.records,
    payload?.payload?.content
  ];

  return candidates.find(Array.isArray) || [];
};

export const extractDraftId = (payload) => {
  const body = unwrapEnvelope(payload);
  const candidates = [
    body?.instanceId,
    body?.draftId,
    body?.id,
    body?.applicationId,
    payload?.instanceId,
    payload?.draftId,
    payload?.id,
    payload?.data?.instanceId,
    payload?.data?.draftId,
    payload?.data?.id,
    payload?.data?.data?.instanceId,
    payload?.data?.data?.draftId,
    payload?.data?.data?.id
  ];

  const found = candidates.find((value) => value !== null && value !== undefined && String(value).trim() !== '');
  return found === undefined ? '' : String(found);
};

export const getDraftDisplayName = (draft) => {
  const body = unwrapEnvelope(draft) || {};
  return (
    safeString(body?.referenceNo) ||
    safeString(body?.transactionDetails?.referenceNo) ||
    safeString(body?.supplierDetails?.legalName) ||
    safeString(body?.supplierDetails?.tradingName) ||
    safeString(body?.applicationPurpose)
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/^\w/, (char) => char.toUpperCase()) ||
    'Untitled draft'
  );
};

export const getDraftUpdatedAt = (draft) => {
  const body = unwrapEnvelope(draft) || {};
  return (
    body?.lastUpdatedOn ||
    body?.lastUpdatedAt ||
    body?.updatedOn ||
    body?.updatedAt ||
    body?.createdOn ||
    body?.createdAt ||
    ''
  );
};

export const hasAnyApplicationData = (formData) => {
  const body = formData || {};

  return Boolean(
    safeString(body.applicationPurpose) ||
      safeString(body?.supplierDetails?.tin) ||
      safeString(body?.supplierDetails?.legalName) ||
      safeString(body?.clientDetails?.clientTIN) ||
      safeString(body?.clientDetails?.clientLegalName) ||
      safeString(body?.contractDetails?.contractCategory) ||
      safeString(body?.contractDetails?.number) ||
      safeString(body?.transactionDetails?.referenceNo) ||
      safeString(body?.transactionDetails?.description) ||
      (Array.isArray(body?.transactionDetails?.transactionItems) && body.transactionDetails.transactionItems.length > 0) ||
      (Array.isArray(body?.attachments) && body.attachments.length > 0)
  );
};

const hasSupplierMinimum = (body) => {
  const supplier = body?.supplierDetails || {};
  return Boolean(
    safeString(supplier.applicantLevel) ||
      safeString(supplier.tin) ||
      safeString(supplier.legalName) ||
      safeString(supplier.countryOfIncorporation) ||
      safeString(supplier.mobileNumber) ||
      safeString(supplier.workLocation)
  );
};

const hasClientMinimum = (body) => {
  const client = body?.clientDetails || {};
  return Boolean(
    safeString(client.clientTIN) ||
      safeString(client.clientLegalName) ||
      safeString(client.clientEmailAddress) ||
      safeString(client.phoneNumber)
  );
};

const hasContractMinimum = (body) => {
  const contract = body?.contractDetails || {};
  return Boolean(
    safeString(contract.contractCategory) ||
      safeString(contract.number) ||
      safeString(contract.purchaseOrderNumber) ||
      safeString(contract.description) ||
      safeString(contract.startDate) ||
      safeString(contract.endDate) ||
      safeString(contract.value)
  );
};

const hasTransactionMinimum = (body) => {
  const tx = body?.transactionDetails || {};
  return Boolean(
    safeString(tx.referenceNo) ||
      safeString(tx.originalCertificateNumber) ||
      safeString(tx.transactionStartDate) ||
      safeString(tx.transactionEndDate) ||
      safeString(tx.description) ||
      (Array.isArray(tx.transactionItems) && tx.transactionItems.length > 0)
  );
};

export const deriveResumeStep = (formData) => {
  const body = unwrapEnvelope(formData) || {};

  if (!safeString(body.applicationPurpose)) return 0;
  if (!hasSupplierMinimum(body)) return 1;
  if (!hasClientMinimum(body)) return 2;
  if (!hasContractMinimum(body)) return 3;
  if (!hasTransactionMinimum(body)) return 4;
  if (!Array.isArray(body.attachments) || body.attachments.length === 0) return 5;
  return 6;
};

export const normalizeDraftForForm = (payload) => {
  const draftBody = unwrapEnvelope(payload) || {};
  return sanitizeApplicationBody(draftBody, { forFinalSubmit: false });
};

const readMetaStore = () => {
  if (typeof localStorage === 'undefined') return {};

  try {
    const raw = localStorage.getItem(APPLICATION_DRAFT_META_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const writeMetaStore = (store) => {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(APPLICATION_DRAFT_META_STORAGE_KEY, JSON.stringify(store || {}));
};

export const getDraftMeta = (draftId) => {
  if (!draftId) return null;
  const store = readMetaStore();
  return store[String(draftId)] || null;
};

export const saveDraftMeta = (draftId, meta = {}) => {
  if (!draftId) return;

  const store = readMetaStore();
  store[String(draftId)] = {
    ...(store[String(draftId)] || {}),
    ...meta,
    draftId: String(draftId),
    lastSavedAt: meta.lastSavedAt || new Date().toISOString()
  };
  writeMetaStore(store);
};

export const removeDraftMeta = (draftId) => {
  if (!draftId) return;

  const store = readMetaStore();
  delete store[String(draftId)];
  writeMetaStore(store);
};

export const resolveResumeStep = (draft, explicitMeta) => {
  const id = extractDraftId(draft);
  const meta = explicitMeta || getDraftMeta(id);
  const metaStep = Number(meta?.currentStep);

  if (Number.isInteger(metaStep) && metaStep >= 0 && metaStep < APPLICATION_STEPS.length) {
    return metaStep;
  }

  return deriveResumeStep(draft);
};

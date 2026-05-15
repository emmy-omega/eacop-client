// src/modules/applications/drafts/useApplicationDraftManager.js
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import {
  APPLICATION_STEPS,
  buildDraftPayload,
  buildFinalSubmitPayload,
  extractDraftId,
  getDraftDisplayName,
  hasAnyApplicationData,
  normalizeDraftForForm,
  removeDraftMeta,
  resolveResumeStep,
  saveDraftMeta
} from './applicationDraftUtils';

const DEFAULT_AUTOSAVE_INTERVAL_MS = 90_000;

const isAbortError = (error) => {
  return (
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    error?.appContext?.isAbort
  );
};

const extractApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  if (typeof data === 'string' && data.trim()) return data;

  const direct = data?.message || data?.error || data?.detail || error?.message;

  const validationMessages = [];
  const candidates = [data?.errors, data?.fieldErrors, data?.violations, data?.data?.errors];

  candidates.forEach((candidate) => {
    if (Array.isArray(candidate)) {
      candidate.forEach((item) => {
        if (typeof item === 'string') validationMessages.push(item);
        else if (item?.message) validationMessages.push(`${item.field || item.path || 'Field'}: ${item.message}`);
      });
    } else if (candidate && typeof candidate === 'object') {
      Object.entries(candidate).forEach(([field, value]) => {
        if (Array.isArray(value)) validationMessages.push(`${field}: ${value.join(', ')}`);
        else if (value) validationMessages.push(`${field}: ${value}`);
      });
    }
  });

  return validationMessages.length
    ? validationMessages.join(' · ')
    : direct || fallback;
};

const toStepLabel = (step) => {
  return APPLICATION_STEPS.find((item) => item.index === Number(step))?.label || 'Application';
};

export default function useApplicationDraftManager({
  formData,
  setFormData,
  currentStep = 0,
  setCurrentStep,
  initialDraftId = '',
  enableAutosave = false,
  autosaveAfterFirstManualSave = true,
  autosaveIntervalMs = DEFAULT_AUTOSAVE_INTERVAL_MS,
  onSaved,
  onLoaded,
  onDeleted,
  onError
} = {}) {
  const [draftId, setDraftId] = useState(initialDraftId ? String(initialDraftId) : '');
  const [saving, setSaving] = useState(false);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [lastError, setLastError] = useState('');

  const saveAbortRef = useRef(null);
  const loadAbortRef = useRef(null);
  const mountedRef = useRef(true);
  const formDataRef = useRef(formData);
  const stepRef = useRef(currentStep);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      saveAbortRef.current?.abort();
      loadAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    formDataRef.current = formData;
    setDirty(true);
  }, [formData]);

  useEffect(() => {
    stepRef.current = currentStep;
  }, [currentStep]);

  const canSave = useMemo(() => hasAnyApplicationData(formData), [formData]);

  const saveDraft = useCallback(
    async ({ reason = 'manual', silent = false } = {}) => {
      const activeFormData = formDataRef.current || {};

      if (!hasAnyApplicationData(activeFormData)) {
        const message = 'There is no application information to save yet.';
        setLastError(message);
        if (!silent) onError?.(message);
        return null;
      }

      saveAbortRef.current?.abort();
      const controller = new AbortController();
      saveAbortRef.current = controller;

      setSaving(true);
      setLastError('');

      try {
        const payload = buildDraftPayload(activeFormData);

        if (typeof import.meta !== 'undefined' && import.meta?.env?.DEV && typeof console !== 'undefined') {
          console.groupCollapsed(`[Draft] ${draftId ? 'PUT' : 'POST'} application draft payload`);
          console.log(payload);
          console.groupEnd();
        }

        const response = draftId
          ? await ApplicationsApis.updateDraftApplication(draftId, payload, controller.signal)
          : await ApplicationsApis.createDraftApplication(payload, controller.signal);

        const nextDraftId = extractDraftId(response) || draftId;
        const savedAt = new Date().toISOString();

        if (nextDraftId) {
          setDraftId(nextDraftId);
          saveDraftMeta(nextDraftId, {
            currentStep: stepRef.current,
            currentStepLabel: toStepLabel(stepRef.current),
            applicationPurpose: payload?.applicationPurpose || '',
            supplierName:
              payload?.supplierDetails?.legalName ||
              payload?.supplierDetails?.tradingName ||
              payload?.clientDetails?.clientLegalName ||
              '',
            displayName: getDraftDisplayName(payload),
            reason,
            lastSavedAt: savedAt
          });
        }

        if (!mountedRef.current || controller.signal.aborted) return response;

        setLastSavedAt(savedAt);
        setDirty(false);
        onSaved?.({ response, draftId: nextDraftId, savedAt, reason });
        return response;
      } catch (error) {
        if (isAbortError(error)) return null;

        const message = extractApiErrorMessage(error, 'Could not save draft. Please try again.');

        setLastError(message);
        if (!silent) onError?.(message, error);
        return null;
      } finally {
        if (mountedRef.current && !controller.signal.aborted) {
          setSaving(false);
        }
      }
    },
    [draftId, onError, onSaved]
  );

  const loadDraft = useCallback(
    async (idOrDraft) => {
      const incomingId = typeof idOrDraft === 'object' ? extractDraftId(idOrDraft) : String(idOrDraft || '');

      if (!incomingId && !idOrDraft) {
        const message = 'Draft id is required.';
        setLastError(message);
        onError?.(message);
        return null;
      }

      loadAbortRef.current?.abort();
      const controller = new AbortController();
      loadAbortRef.current = controller;

      setLoadingDraft(true);
      setLastError('');

      try {
        const response = typeof idOrDraft === 'object'
          ? idOrDraft
          : await ApplicationsApis.getApplicationDrafts(incomingId, controller.signal);

        const normalized = normalizeDraftForForm(response);
        const resolvedDraftId = extractDraftId(response) || incomingId;
        const resumeStep = resolveResumeStep(response);

        setFormData?.(normalized);
        setCurrentStep?.(resumeStep);
        setDraftId(resolvedDraftId);
        setDirty(false);
        setLastSavedAt(null);

        onLoaded?.({ draftId: resolvedDraftId, formData: normalized, currentStep: resumeStep, response });
        return normalized;
      } catch (error) {
        if (isAbortError(error)) return null;

        const message = extractApiErrorMessage(error, 'Could not load draft. Please try again.');

        setLastError(message);
        onError?.(message, error);
        return null;
      } finally {
        if (mountedRef.current && !controller.signal.aborted) {
          setLoadingDraft(false);
        }
      }
    },
    [onError, onLoaded, setCurrentStep, setFormData]
  );

  const deleteDraft = useCallback(
    async (id = draftId) => {
      const targetId = String(id || '').trim();
      if (!targetId) return false;

      const controller = new AbortController();
      setDeleting(true);
      setLastError('');

      try {
        await ApplicationsApis.deleteDraftApplication(targetId, controller.signal);
        removeDraftMeta(targetId);

        if (targetId === draftId) {
          setDraftId('');
          setDirty(true);
        }

        onDeleted?.({ draftId: targetId });
        return true;
      } catch (error) {
        if (isAbortError(error)) return false;

        const message = extractApiErrorMessage(error, 'Could not delete draft. Please try again.');
        setLastError(message);
        onError?.(message, error);
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [draftId, onDeleted, onError]
  );

  const buildSubmitPayload = useCallback(() => {
    return buildFinalSubmitPayload(formDataRef.current || {});
  }, []);

  const resetDraftSession = useCallback(() => {
    setDraftId('');
    setDirty(false);
    setLastSavedAt(null);
    setLastError('');
  }, []);

  useEffect(() => {
    const autosaveEnabled = enableAutosave || (autosaveAfterFirstManualSave && Boolean(draftId));
    if (!autosaveEnabled || !dirty || saving || !canSave) return undefined;

    const timer = window.setTimeout(() => {
      saveDraft({ reason: 'autosave', silent: true });
    }, autosaveIntervalMs);

    return () => window.clearTimeout(timer);
  }, [autosaveAfterFirstManualSave, autosaveIntervalMs, canSave, dirty, draftId, enableAutosave, saveDraft, saving]);

  return {
    draftId,
    saving,
    loadingDraft,
    deleting,
    dirty,
    canSave,
    lastSavedAt,
    lastError,
    saveDraft,
    loadDraft,
    deleteDraft,
    buildSubmitPayload,
    resetDraftSession,
    setDraftId
  };
}

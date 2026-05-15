// src/modules/applications/pages/DraftApplicationsTable.jsx

import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useTheme
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  DeleteOutline as DeleteOutlineIcon,
  Edit as EditIcon,
  InsertDriveFileRounded as InsertDriveFileRoundedIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  WarningAmberRounded as WarningAmberRoundedIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const DEFAULT_PAGE_SIZE = 10;
const SERVER_PAGE_SIZE = 100;

const DRAFT_STATUS = 'DRAFTED';

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
});

const isDev =
  typeof import.meta !== 'undefined'
    ? Boolean(import.meta.env?.DEV)
    : false;

function releaseFocus() {
  if (typeof document === 'undefined') return;

  const active = document.activeElement;
  if (active && typeof active.blur === 'function') {
    active.blur();
  }
}

function normalizeText(value) {
  return String(value ?? '').trim();
}

function normalizeStatus(value) {
  if (value == null) return '';

  if (typeof value === 'object') {
    return String(value.name ?? value.code ?? value.value ?? value.status ?? '')
      .trim()
      .toUpperCase();
  }

  return String(value).trim().toUpperCase();
}

/**
 * Handles both shapes:
 * 1. Direct application object:
 *    { status: 'DRAFTED', applicationPurpose: '...' }
 *
 * 2. Wrapped object:
 *    { id: '...', application: { status: 'DRAFTED', applicationPurpose: '...' } }
 */
function unwrapApplicationRow(row) {
  if (!row) return null;

  const inner =
    row.application ||
    row.app ||
    row.record ||
    row.data?.application ||
    row.data ||
    row;

  if (!inner || typeof inner !== 'object') return row;

  return {
    ...inner,

    /**
     * Keep wrapper values as fallbacks because sometimes the identifier is on the wrapper,
     * while the application details are inside row.application.
     */
    __raw: row,
    __wrapperId: row.id || row.instanceId || row.taskId || row.applicationId || '',
    __wrapperDraftId: row.draftId || row.applicationId || row.instanceId || row.id || '',
    __wrapperCreatedOn: row.createdOn || row.createdAt || row.dateCreated || '',
    __wrapperUpdatedOn: row.lastUpdatedOn || row.updatedOn || row.updatedAt || row.modifiedOn || ''
  };
}

function normalizeApplicationsList(payload) {
  if (Array.isArray(payload)) return payload.map(unwrapApplicationRow).filter(Boolean);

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
    payload?.payload?.content,
    payload?.payload?.items
  ];

  const list = candidates.find(Array.isArray);
  return Array.isArray(list) ? list.map(unwrapApplicationRow).filter(Boolean) : [];
}

function normalizeSingleApplication(payload) {
  if (!payload) return null;

  const candidate =
    payload?.application ||
    payload?.draft ||
    payload?.data?.application ||
    payload?.data?.draft ||
    payload?.data ||
    payload?.payload ||
    payload;

  return unwrapApplicationRow(candidate);
}

function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?.header?.message ||
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.response?.data?.detail ||
    error?.message ||
    fallback
  );
}

function getDraftStatus(draft) {
  return (
    draft?.status ||
    draft?.applicationStatus ||
    draft?.stage ||
    draft?.savedState?.status ||
    draft?.formData?.status ||
    draft?.__raw?.status ||
    draft?.__raw?.applicationStatus ||
    draft?.__raw?.stage ||
    draft?.__raw?.application?.status ||
    DRAFT_STATUS
  );
}

function isDraftedApplication(row) {
  const draft = unwrapApplicationRow(row);
  return normalizeStatus(getDraftStatus(draft)) === DRAFT_STATUS;
}

function formatEnumLabel(value) {
  const raw = normalizeText(value);

  if (!raw) return '—';

  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDateTime(value) {
  if (!value) return '—';

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : dateFormatter.format(parsed);
}

function getDraftId(draft) {
  return (
    draft?.draftId ||
    draft?.applicationId ||
    draft?.applicationID ||
    draft?.instanceId ||
    draft?.id ||
    draft?.applicationNo ||
    draft?.applicationNumber ||
    draft?.referenceNo ||
    draft?.referenceNumber ||
    draft?.__wrapperDraftId ||
    draft?.__wrapperId ||
    draft?.__raw?.draftId ||
    draft?.__raw?.applicationId ||
    draft?.__raw?.instanceId ||
    draft?.__raw?.id ||
    ''
  );
}

function getDraftPurpose(draft) {
  return (
    draft?.applicationPurpose ||
    draft?.purpose ||
    draft?.applicationType ||
    draft?.formData?.applicationPurpose ||
    draft?.savedState?.applicationPurpose ||
    draft?.__raw?.applicationPurpose ||
    draft?.__raw?.application?.applicationPurpose ||
    ''
  );
}

function getDraftCreatedOn(draft) {
  return (
    draft?.createdOn ||
    draft?.createdAt ||
    draft?.dateCreated ||
    draft?.submittedOn ||
    draft?.__wrapperCreatedOn ||
    draft?.__raw?.createdOn ||
    draft?.__raw?.application?.createdOn ||
    draft?.lastUpdatedOn ||
    draft?.updatedOn ||
    draft?.modifiedOn ||
    ''
  );
}

function getDraftUpdatedOn(draft) {
  return (
    draft?.lastUpdatedOn ||
    draft?.updatedOn ||
    draft?.updatedAt ||
    draft?.modifiedOn ||
    draft?.lastModifiedDate ||
    draft?.__wrapperUpdatedOn ||
    draft?.__raw?.lastUpdatedOn ||
    draft?.__raw?.application?.lastUpdatedOn ||
    draft?.createdOn ||
    draft?.createdAt ||
    draft?.dateCreated ||
    ''
  );
}

function getDraftStepFromMetadata(draft) {
  const candidates = [
    draft?.draftStep,
    draft?.activeStep,
    draft?.currentStep,
    draft?.step,
    draft?.resumeStep,

    draft?.draftMeta?.activeStep,
    draft?.draftMeta?.currentStep,

    draft?.metadata?.activeStep,
    draft?.metadata?.currentStep,

    draft?.savedState?.activeStep,
    draft?.savedState?.currentStep,

    draft?.formData?.activeStep,
    draft?.formData?.currentStep,

    draft?.__raw?.activeStep,
    draft?.__raw?.currentStep,
    draft?.__raw?.application?.activeStep,
    draft?.__raw?.application?.currentStep
  ];

  const found = candidates.find((value) => Number.isInteger(Number(value)) && Number(value) >= 0);

  return found === undefined ? null : Math.min(Number(found), 6);
}

function deriveStepFromDraftBody(draft) {
  const purpose = normalizeText(getDraftPurpose(draft));
  if (!purpose) return 0;

  const supplier = draft?.supplierDetails || {};
  if (!normalizeText(supplier.tin) && !normalizeText(supplier.legalName)) return 1;

  const client = draft?.clientDetails || {};
  if (
    !normalizeText(client.clientTIN) &&
    !normalizeText(client.clientTin) &&
    !normalizeText(client.clientLegalName)
  ) {
    return 2;
  }

  const contract = draft?.contractDetails || {};
  if (
    !normalizeText(contract.number) &&
    !normalizeText(contract.contractNo) &&
    !normalizeText(contract.contractCategory)
  ) {
    return 3;
  }

  const tx = draft?.transactionDetails || {};
  const items = Array.isArray(tx.transactionItems) ? tx.transactionItems : [];

  if (!tx.transactionStartDate || !tx.transactionEndDate || items.length === 0) {
    return 4;
  }

  const attachments = Array.isArray(draft?.attachments) ? draft.attachments : [];

  if (attachments.length === 0) {
    return 5;
  }

  return 6;
}

function getResumeStep(draft) {
  const fromMeta = getDraftStepFromMetadata(draft);
  return fromMeta === null ? deriveStepFromDraftBody(draft) : fromMeta;
}

function hasFullDraftBody(draft) {
  return Boolean(
    draft?.supplierDetails ||
      draft?.clientDetails ||
      draft?.contractDetails ||
      draft?.transactionDetails ||
      draft?.attachments ||
      draft?.savedState ||
      draft?.formData
  );
}

function buildDraftSearchText(draft) {
  return [
    getDraftPurpose(draft),
    getDraftStatus(draft),
    draft?.referenceNo,
    draft?.referenceNumber,
    draft?.supplierDetails?.legalName,
    draft?.supplierDetails?.tin,
    draft?.clientDetails?.clientLegalName,
    draft?.clientDetails?.clientTIN,
    draft?.contractDetails?.number,
    draft?.contractDetails?.contractNo,
    draft?.__raw?.application?.supplierDetails?.legalName,
    draft?.__raw?.application?.supplierDetails?.tin
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function getComparableDate(value) {
  const parsed = new Date(value || 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function isAbortError(error) {
  return (
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    /aborted|canceled|cancelled/i.test(error?.message || '')
  );
}

function isLikelyPagedPayload(payload, pageSize) {
  const data = payload?.data ?? payload;

  return Boolean(
    data?.content ||
      data?.records ||
      data?.items ||
      data?.totalElements ||
      data?.totalPages ||
      data?.last !== undefined ||
      data?.number !== undefined ||
      data?.page !== undefined ||
      normalizeApplicationsList(payload).length === pageSize
  );
}

/**
 * Fetch enough pages to avoid missing drafts that are not in page 0.
 * Still uses ApplicationsApis.getMyApplications as requested.
 */
async function fetchAllMyApplications(signal) {
  const firstPayload = await ApplicationsApis.getMyApplications(
    {
      page: 0,
      size: SERVER_PAGE_SIZE
    },
    signal
  );

  const firstRows = normalizeApplicationsList(firstPayload);

  const all = [...firstRows];

  const data = firstPayload?.data ?? firstPayload;
  const totalPages = Number(data?.totalPages ?? data?.data?.totalPages ?? 0);
  const firstPageLooksFull = firstRows.length >= SERVER_PAGE_SIZE;

  if (!isLikelyPagedPayload(firstPayload, SERVER_PAGE_SIZE) || (!totalPages && !firstPageLooksFull)) {
    return all;
  }

  const maxPages = totalPages > 0 ? Math.min(totalPages, 20) : 20;

  for (let page = 1; page < maxPages; page += 1) {
    if (signal?.aborted) break;

    const payload = await ApplicationsApis.getMyApplications(
      {
        page,
        size: SERVER_PAGE_SIZE
      },
      signal
    );

    const rows = normalizeApplicationsList(payload);
    all.push(...rows);

    if (rows.length < SERVER_PAGE_SIZE) break;
  }

  return all;
}

async function loadFullDraftForEdit(draft, signal) {
  if (hasFullDraftBody(draft)) {
    return draft;
  }

  const draftId = getDraftId(draft);

  if (draftId && typeof ApplicationsApis.getApplicationById === 'function') {
    try {
      const payload = await ApplicationsApis.getApplicationById(draftId, signal);
      const full = normalizeSingleApplication(payload);

      if (full) return full;
    } catch {
      // Keep fallback below.
    }
  }

  return draft;
}

function DraftApplicationsTable() {
  const navigate = useNavigate();
  const theme = useTheme();

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState('');

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const openSnackbar = useCallback((message, severity = 'info') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  }, []);

  const closeSnackbar = useCallback((_, reason) => {
    if (reason === 'clickaway') return;

    setSnackbar((previous) => ({
      ...previous,
      open: false
    }));
  }, []);

  const loadDrafts = useCallback(async (signal) => {
    setLoading(true);
    setError('');

    try {
      const allApplications = await fetchAllMyApplications(signal);

      const drafts = allApplications
        .map(unwrapApplicationRow)
        .filter(Boolean)
        .filter(isDraftedApplication)
        .sort((a, b) => getComparableDate(getDraftUpdatedOn(b)) - getComparableDate(getDraftUpdatedOn(a)));

      if (isDev) {
        const statusSummary = allApplications.reduce((acc, item) => {
          const app = unwrapApplicationRow(item);
          const status = normalizeStatus(getDraftStatus(app)) || 'NO_STATUS';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {});

        console.groupCollapsed('[DraftApplicationsTable] getMyApplications result');
        console.log('Total rows:', allApplications.length);
        console.log('Status summary:', statusSummary);
        console.log('Drafted rows:', drafts);
        console.groupEnd();
      }

      setRows(drafts);
    } catch (err) {
      if (isAbortError(err) || signal?.aborted) return;

      console.error('[DraftApplicationsTable] loadDrafts failed:', err);
      setRows([]);
      setError(getErrorMessage(err, 'Could not load drafted applications.'));
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadDrafts(controller.signal);

    return () => controller.abort();
  }, [loadDrafts, refreshKey]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return rows;

    return rows.filter((draft) => buildDraftSearchText(draft).includes(query));
  }, [rows, search]);

  const pagedRows = useMemo(() => {
    const start = page * size;
    return filteredRows.slice(start, start + size);
  }, [filteredRows, page, size]);

  useEffect(() => {
    if (page > 0 && page * size >= filteredRows.length) {
      setPage(0);
    }
  }, [filteredRows.length, page, size]);

  const handleRefresh = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  const handleEditDraft = useCallback(
    async (draft) => {
      releaseFocus();

      const draftId = getDraftId(draft);

      if (!draftId) {
        openSnackbar('This drafted application has no identifier and cannot be edited.', 'error');
        return;
      }

      setEditingId(String(draftId));

      const controller = new AbortController();

      try {
        const fullDraft = await loadFullDraftForEdit(draft, controller.signal);
        const resumeStep = getResumeStep(fullDraft);

        navigate('/applications/new-application', {
          state: {
            mode: 'EDIT_DRAFT',
            source: 'draft-applications-table',
            draftId,
            applicationId: draftId,
            applicationStatus: DRAFT_STATUS,

            draft: fullDraft,
            formData: fullDraft,
            initialValues: fullDraft,
            activeStep: resumeStep,

            draftResume: {
              formData: fullDraft,
              activeStep: resumeStep,
              draftId
            },

            restoredState: {
              formData: fullDraft,
              activeStep: resumeStep,
              draftId,
              mode: 'EDIT_DRAFT'
            }
          }
        });
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error('[DraftApplicationsTable] edit draft failed:', err);
        openSnackbar(getErrorMessage(err, 'Could not open this draft for editing.'), 'error');
      } finally {
        setEditingId('');
      }
    },
    [navigate, openSnackbar]
  );

  const openDeleteConfirm = useCallback((draft) => {
    releaseFocus();
    setDeleteTarget(draft);
  }, []);

  const closeDeleteConfirm = useCallback(() => {
    if (deletingId) return;
    setDeleteTarget(null);
  }, [deletingId]);

  const handleDeleteDraft = useCallback(async () => {
    const draftId = getDraftId(deleteTarget);

    if (!draftId) {
      openSnackbar('This drafted application has no identifier and cannot be deleted.', 'error');
      setDeleteTarget(null);
      return;
    }

    const controller = new AbortController();

    setDeletingId(String(draftId));

    try {
      await ApplicationsApis.deleteDraftApplication(draftId, controller.signal);

      setRows((previous) =>
        previous.filter((draft) => String(getDraftId(draft)) !== String(draftId))
      );

      setDeleteTarget(null);
      openSnackbar('Drafted application deleted successfully.', 'success');
    } catch (err) {
      if (isAbortError(err) || controller.signal.aborted) return;

      console.error('[DraftApplicationsTable] delete draft failed:', err);
      openSnackbar(getErrorMessage(err, 'Could not delete this drafted application.'), 'error');
    } finally {
      setDeletingId('');
    }
  }, [deleteTarget, openSnackbar]);

  const clearSearch = useCallback(() => {
    setSearch('');
    setPage(0);
  }, []);

  const deletePurpose = deleteTarget ? formatEnumLabel(getDraftPurpose(deleteTarget)) : '';

  if (loading) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          textAlign: 'center'
        }}
      >
        <CircularProgress size={34} thickness={4.5} />
        <Typography variant="subtitle1" sx={{ mt: 2, fontWeight: 800 }}>
          Loading drafted applications
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Fetching applications currently saved as DRAFTED.
        </Typography>
      </Paper>
    );
  }

  if (error) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.error.main, 0.24)}`
        }}
      >
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={handleRefresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </Paper>
    );
  }

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, md: 2 },
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          bgcolor: theme.palette.background.paper,
          boxShadow: '0 18px 45px rgba(15, 23, 42, 0.06)'
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 2 }}
        >
          <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap">
            <Box
              sx={{
                width: 40,
                height: 40,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                color: theme.palette.primary.main
              }}
            >
              <InsertDriveFileRoundedIcon />
            </Box>

            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.15 }}>
                Draft Applications
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Edit or delete applications saved in DRAFTED status.
              </Typography>
            </Box>

            <Chip
              size="small"
              label={`${rows.length} drafted`}
              color={rows.length ? 'warning' : 'default'}
              variant="outlined"
              sx={{ fontWeight: 800 }}
            />
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="stretch">
            <TextField
              size="small"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              placeholder="Search purpose, supplier, TIN, contract…"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
              sx={{ width: { xs: '100%', sm: 340 } }}
            />

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              sx={{ borderRadius: 2, fontWeight: 800, textTransform: 'none' }}
            >
              Refresh
            </Button>
          </Stack>
        </Stack>

        <TableContainer
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
            maxHeight: 620
          }}
        >
          <Table size="small" stickyHeader aria-label="Drafted applications table">
            <TableHead>
              <TableRow
                sx={{
                  '& th': {
                    bgcolor: alpha(theme.palette.primary.main, 0.06),
                    color: 'text.secondary',
                    fontWeight: 900,
                    whiteSpace: 'nowrap',
                    borderBottomColor: theme.palette.divider
                  }
                }}
              >
                <TableCell>Application Purpose</TableCell>
                <TableCell>Created On</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {pagedRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Box sx={{ py: 7, textAlign: 'center' }}>
                      <InsertDriveFileRoundedIcon
                        sx={{
                          fontSize: 46,
                          color: alpha(theme.palette.primary.main, 0.4),
                          mb: 1
                        }}
                      />

                      <Typography variant="subtitle1" sx={{ fontWeight: 850 }}>
                        {search ? 'No drafted applications match your search' : 'No drafted applications found'}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {search
                          ? 'Try a different purpose, supplier, TIN, contract number, or clear your search.'
                          : 'Applications saved as DRAFTED will appear here.'}
                      </Typography>

                      {search && (
                        <Button sx={{ mt: 2 }} variant="outlined" onClick={clearSearch}>
                          Clear search
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                pagedRows.map((draft, localIndex) => {
                  const absoluteIndex = page * size + localIndex;
                  const draftId = getDraftId(draft);
                  const purpose = getDraftPurpose(draft);
                  const createdOn = getDraftCreatedOn(draft);
                  const status = getDraftStatus(draft);

                  const editing = editingId === String(draftId);
                  const deleting = deletingId === String(draftId);

                  return (
                    <TableRow
                      hover
                      key={`${draftId || purpose || 'draft'}-${absoluteIndex}`}
                      sx={{
                        '& td': {
                          py: 1.25,
                          verticalAlign: 'middle'
                        },
                        '&:nth-of-type(odd)': {
                          bgcolor: alpha(theme.palette.primary.main, 0.015)
                        }
                      }}
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 850,
                            maxWidth: { xs: 210, md: 420 },
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                          title={formatEnumLabel(purpose)}
                        >
                          {formatEnumLabel(purpose)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {formatDateTime(createdOn)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          color="warning"
                          variant="outlined"
                          label={formatEnumLabel(status)}
                          sx={{
                            fontWeight: 850,
                            borderRadius: 2
                          }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Stack
                          direction="row"
                          spacing={0.75}
                          justifyContent="flex-end"
                          alignItems="center"
                        >
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={
                              editing ? (
                                <CircularProgress size={16} color="inherit" />
                              ) : (
                                <EditIcon fontSize="small" />
                              )
                            }
                            disabled={Boolean(editingId || deletingId)}
                            onClick={() => handleEditDraft(draft)}
                            sx={{
                              borderRadius: 2,
                              fontWeight: 850,
                              textTransform: 'none',
                              boxShadow: 'none'
                            }}
                          >
                            {editing ? 'Opening…' : 'Edit'}
                          </Button>

                          <Tooltip title="Delete drafted application" arrow>
                            <span>
                              <IconButton
                                size="small"
                                color="error"
                                disabled={Boolean(editingId || deleting)}
                                onClick={() => openDeleteConfirm(draft)}
                                aria-label={`Delete drafted application ${formatEnumLabel(purpose)}`}
                              >
                                {deleting ? (
                                  <CircularProgress size={18} color="inherit" />
                                ) : (
                                  <DeleteOutlineIcon fontSize="small" />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredRows.length}
          page={page}
          onPageChange={(_, nextPage) => setPage(nextPage)}
          rowsPerPage={size}
          onRowsPerPageChange={(event) => {
            setSize(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 20, 50]}
          labelRowsPerPage="Rows"
          showFirstButton
          showLastButton
          sx={{ borderTop: `1px solid ${alpha(theme.palette.divider, 0.7)}` }}
        />
      </Paper>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={closeDeleteConfirm}
        maxWidth="xs"
        fullWidth
        disableRestoreFocus
        aria-labelledby="delete-draft-title"
      >
        <DialogTitle
          id="delete-draft-title"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            fontWeight: 900
          }}
        >
          <WarningAmberRoundedIcon color="error" />
          Delete drafted application?
        </DialogTitle>

        <DialogContent dividers>
          <DialogContentText sx={{ lineHeight: 1.7 }}>
            Are you sure you want to permanently delete this drafted application
            {deletePurpose ? (
              <>
                {' '}
                for{' '}
                <Typography component="span" sx={{ fontWeight: 850, color: 'text.primary' }}>
                  {deletePurpose}
                </Typography>
              </>
            ) : null}
            ? This action cannot be undone.
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 2 }}>
          <Button onClick={closeDeleteConfirm} color="inherit" disabled={Boolean(deletingId)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            startIcon={
              deletingId ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <DeleteOutlineIcon />
              )
            }
            onClick={handleDeleteDraft}
            disabled={Boolean(deletingId)}
            sx={{ fontWeight: 850 }}
          >
            {deletingId ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4200}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default memo(DraftApplicationsTable);
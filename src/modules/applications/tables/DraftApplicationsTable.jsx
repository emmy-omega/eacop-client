// src/modules/applications/pages/DraftApplicationsTable.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
  Divider,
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
  useMediaQuery,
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
const SERVER_DRAFT_REQUEST = Object.freeze({
  page: 0,
  size: 100,

  // Keep this as a STRING, not an array.
  // Array sort becomes sort[]=lastUpdatedOn,desc in Axios and can break CORS/preflight
  // or backend parameter binding on the EACOP test environment.
  sort: 'lastUpdatedOn,desc'
});

const DRAFT_STATUSES = new Set(['DRAFT', 'DRAFTED', 'SAVED', 'IN_PROGRESS']);

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
});

const releaseFocus = () => {
  if (typeof document === 'undefined') return;

  const active = document.activeElement;
  if (active && typeof active.blur === 'function') {
    active.blur();
  }
};

const normalizeText = (value) => String(value ?? '').trim();

const normalizeUpper = (value) => normalizeText(value).toUpperCase();

const formatEnumLabel = (value) => {
  const raw = normalizeText(value);
  if (!raw) return '—';

  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatDateTime = (value) => {
  if (!value) return '—';

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : dateFormatter.format(parsed);
};

const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.response?.data?.detail ||
    error?.message ||
    fallback
  );
};

const normalizeDraftList = (payload) => {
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

  const list = candidates.find(Array.isArray);
  return Array.isArray(list) ? list : [];
};

const normalizeSingleDraft = (payload) => {
  if (!payload) return null;

  if (payload?.application) return payload.application;
  if (payload?.draft) return payload.draft;
  if (payload?.data?.application) return payload.data.application;
  if (payload?.data?.draft) return payload.data.draft;
  if (payload?.data && !Array.isArray(payload.data)) return payload.data;
  if (payload?.payload && !Array.isArray(payload.payload)) return payload.payload;

  return payload;
};

const getDraftId = (draft) => {
  return (
    draft?.instanceId ||
    draft?.draftId ||
    draft?.id ||
    draft?.applicationId ||
    draft?.applicationID ||
    draft?.applicationNo ||
    draft?.applicationNumber ||
    draft?.referenceNo ||
    draft?.referenceNumber ||
    ''
  );
};

const getDraftReference = (draft, index = 0) => {
  return (
    draft?.referenceNo ||
    draft?.referenceNumber ||
    draft?.applicationReference ||
    draft?.applicationNo ||
    draft?.applicationNumber ||
    draft?.transactionDetails?.referenceNo ||
    draft?.transactionDetails?.originalCertificateNumber ||
    `Draft ${index + 1}`
  );
};

const getDraftPurpose = (draft) => {
  return draft?.applicationPurpose || draft?.purpose || draft?.applicationType || '';
};

const getDraftStatus = (draft) => {
  return draft?.status || draft?.applicationStatus || draft?.stage || 'DRAFTED';
};

const getDraftApplicant = (draft) => {
  return (
    draft?.supplierDetails?.legalName ||
    draft?.supplierDetails?.tradingName ||
    draft?.clientDetails?.clientLegalName ||
    draft?.applicantName ||
    draft?.supplierName ||
    draft?.businessName ||
    draft?.taxpayerName ||
    'Applicant details pending'
  );
};

const getDraftTin = (draft) => {
  return (
    draft?.supplierDetails?.tin ||
    draft?.tin ||
    draft?.taxpayerTin ||
    draft?.taxpayerTIN ||
    ''
  );
};

const getDraftUpdatedDate = (draft) => {
  return (
    draft?.lastUpdatedOn ||
    draft?.updatedOn ||
    draft?.updatedAt ||
    draft?.modifiedOn ||
    draft?.lastModifiedDate ||
    draft?.createdOn ||
    draft?.createdAt ||
    draft?.dateCreated
  );
};

const getDraftStepFromMetadata = (draft) => {
  const candidates = [
    draft?.draftStep,
    draft?.activeStep,
    draft?.currentStep,
    draft?.step,
    draft?.resumeStep,
    draft?.draftMeta?.activeStep,
    draft?.draftMeta?.currentStep,
    draft?.metadata?.activeStep,
    draft?.metadata?.currentStep
  ];

  const found = candidates.find((value) => Number.isInteger(Number(value)) && Number(value) >= 0);
  return found === undefined ? null : Math.min(Number(found), 6);
};

const deriveStepFromDraftBody = (draft) => {
  const purpose = normalizeText(draft?.applicationPurpose);
  if (!purpose) return 0;

  const supplier = draft?.supplierDetails || {};
  if (!normalizeText(supplier.tin) || !normalizeText(supplier.applicantLevel)) return 1;

  const client = draft?.clientDetails || {};
  if (
    !normalizeText(client.clientTIN) &&
    !normalizeText(client.clientTin) &&
    !normalizeText(client.clientLegalName)
  ) {
    return 2;
  }

  const contract = draft?.contractDetails || {};
  if (!normalizeText(contract.contractCategory)) return 3;

  const tx = draft?.transactionDetails || {};
  const items = Array.isArray(tx.transactionItems) ? tx.transactionItems : [];
  if (!tx.transactionStartDate || !tx.transactionEndDate || items.length === 0) return 4;

  const attachments = Array.isArray(draft?.attachments) ? draft.attachments : [];
  if (attachments.length === 0) return 5;

  return 6;
};

const getResumeStep = (draft) => {
  const fromMeta = getDraftStepFromMetadata(draft);
  return fromMeta === null ? deriveStepFromDraftBody(draft) : fromMeta;
};

const isDraftLike = (draft) => {
  const status = normalizeUpper(getDraftStatus(draft));

  /*
   * The /applications/drafts endpoint may already return draft-only rows.
   * If status is missing, keep the row instead of hiding a valid server draft.
   */
  return !status || DRAFT_STATUSES.has(status);
};

const buildDraftSearchText = (draft, index) => {
  return [
    getDraftReference(draft, index),
    getDraftPurpose(draft),
    getDraftStatus(draft),
    getDraftApplicant(draft),
    getDraftTin(draft),
    draft?.instanceId,
    draft?.draftId,
    draft?.id
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
};

const getStatusChipColor = (status) => {
  const normalized = normalizeUpper(status);

  if (normalized === 'DRAFTED' || normalized === 'DRAFT') return 'warning';
  if (normalized === 'IN_PROGRESS' || normalized === 'SAVED') return 'info';

  return 'default';
};

export default function DraftApplicationsTable() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');

  const [continuingId, setContinuingId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState('');

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const openSnackbar = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeSnackbar = useCallback((_, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar((previous) => ({ ...previous, open: false }));
  }, []);

  const loadDrafts = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');

      try {
        const payload = await ApplicationsApis.getApplicationDrafts(
          SERVER_DRAFT_REQUEST,
          signal
        );

        const drafts = normalizeDraftList(payload)
          .filter(isDraftLike)
          .sort((a, b) => {
            const aTime = new Date(getDraftUpdatedDate(a) || 0).getTime();
            const bTime = new Date(getDraftUpdatedDate(b) || 0).getTime();
            return bTime - aTime;
          });

        setRows(drafts);
      } catch (err) {
        if (signal?.aborted || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
          return;
        }

        console.error('[DraftApplicationsTable] loadDrafts failed:', err);
        setError(getErrorMessage(err, 'Could not load drafts.'));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    loadDrafts(controller.signal);

    return () => controller.abort();
  }, [loadDrafts, refreshKey]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return rows;

    return rows.filter((draft, index) => buildDraftSearchText(draft, index).includes(query));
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

  const handleContinueDraft = useCallback(
    async (draft) => {
      releaseFocus();

      const draftId = getDraftId(draft);

      if (!draftId) {
        openSnackbar('This draft has no identifier and cannot be resumed.', 'error');
        return;
      }

      setContinuingId(String(draftId));

      const controller = new AbortController();

      try {
        /*
         * Load the full draft before navigating. List endpoints often return summary rows,
         * while the new-application form needs supplierDetails, contractDetails,
         * transactionDetails, and attachments.
         */
        const payload = await ApplicationsApis.getApplicationDrafts(draftId, controller.signal);
        const fullDraft = normalizeSingleDraft(payload) || draft;
        const resumeStep = getResumeStep(fullDraft);

        navigate('/applications/new-application', {
          state: {
            mode: 'resume-draft',
            draftId,
            draft: fullDraft,

            /*
             * Backward compatibility for older NewApplication implementations that expect
             * location.state.draft.formData and location.state.draft.activeStep.
             */
            draftResume: {
              formData: fullDraft,
              activeStep: resumeStep
            },
            activeStep: resumeStep
          }
        });
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error('[DraftApplicationsTable] continue draft failed:', err);
        openSnackbar(getErrorMessage(err, 'Could not open this draft.'), 'error');
      } finally {
        setContinuingId('');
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
      openSnackbar('This draft has no identifier and cannot be deleted.', 'error');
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
      openSnackbar('Draft deleted successfully.', 'success');
    } catch (err) {
      if (controller.signal.aborted) return;

      console.error('[DraftApplicationsTable] delete draft failed:', err);
      openSnackbar(getErrorMessage(err, 'Could not delete this draft.'), 'error');
    } finally {
      setDeletingId('');
    }
  }, [deleteTarget, openSnackbar]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setPage(0);
  }, []);

  const deleteReference = deleteTarget
    ? getDraftReference(deleteTarget, rows.indexOf(deleteTarget))
    : '';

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
          Loading saved drafts
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Fetching applications saved before submission.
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
          <Box>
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
                  My Draft Applications
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Continue or remove applications saved before final submission.
                </Typography>
              </Box>

              <Chip
                size="small"
                label={`${rows.length} saved`}
                color={rows.length ? 'warning' : 'default'}
                variant="outlined"
                sx={{ fontWeight: 800 }}
              />
            </Stack>
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="stretch">
            <TextField
              size="small"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              placeholder="Search reference, purpose, applicant, TIN…"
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

        <Divider sx={{ mb: 1.5 }} />

        <TableContainer
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
            maxHeight: 620
          }}
        >
          <Table size="small" stickyHeader aria-label="Draft applications table">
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
                <TableCell>Reference</TableCell>
                {!isSmall && <TableCell>Applicant</TableCell>}
                <TableCell>Purpose</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Saved On</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {pagedRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isSmall ? 5 : 6}>
                    <Box sx={{ py: 7, textAlign: 'center' }}>
                      <InsertDriveFileRoundedIcon
                        sx={{ fontSize: 46, color: alpha(theme.palette.primary.main, 0.4), mb: 1 }}
                      />
                      <Typography variant="subtitle1" sx={{ fontWeight: 850 }}>
                        {search ? 'No drafts match your search' : 'No drafts found'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {search
                          ? 'Try a different reference, applicant name, TIN, or purpose.'
                          : 'Drafts appear here after you save an application before submission.'}
                      </Typography>
                      {search && (
                        <Button sx={{ mt: 2 }} variant="outlined" onClick={clearFilters}>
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
                  const reference = getDraftReference(draft, absoluteIndex);
                  const purpose = getDraftPurpose(draft);
                  const applicant = getDraftApplicant(draft);
                  const tin = getDraftTin(draft);
                  const status = getDraftStatus(draft);
                  const updatedOn = getDraftUpdatedDate(draft);
                  const continuing = continuingId === String(draftId);
                  const deleting = deletingId === String(draftId);

                  return (
                    <TableRow
                      hover
                      key={`${draftId || reference}-${absoluteIndex}`}
                      sx={{
                        '& td': { py: 1.2, verticalAlign: 'top' },
                        '&:nth-of-type(odd)': {
                          bgcolor: alpha(theme.palette.primary.main, 0.015)
                        }
                      }}
                    >
                      <TableCell>
                        <Stack spacing={0.25}>
                          <Typography variant="body2" sx={{ fontWeight: 850 }}>
                            {reference}
                          </Typography>
                          {tin && (
                            <Typography variant="caption" color="text.secondary">
                              TIN: {tin}
                            </Typography>
                          )}
                        </Stack>
                      </TableCell>

                      {!isSmall && (
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 650 }}>
                            {applicant}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            maxWidth: { xs: 160, md: 260 },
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
                        <Chip
                          size="small"
                          color={getStatusChipColor(status)}
                          variant="outlined"
                          label={formatEnumLabel(status)}
                          sx={{ fontWeight: 850 }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">{formatDateTime(updatedOn)}</Typography>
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
                              continuing ? (
                                <CircularProgress size={16} color="inherit" />
                              ) : (
                                <EditIcon fontSize="small" />
                              )
                            }
                            disabled={Boolean(continuingId || deletingId)}
                            onClick={() => handleContinueDraft(draft)}
                            sx={{
                              borderRadius: 2,
                              fontWeight: 850,
                              textTransform: 'none',
                              boxShadow: 'none'
                            }}
                          >
                            {continuing ? 'Opening…' : 'Continue Draft'}
                          </Button>

                          <Tooltip title="Delete draft" arrow>
                            <span>
                              <IconButton
                                size="small"
                                color="error"
                                disabled={Boolean(continuingId || deleting)}
                                onClick={() => openDeleteConfirm(draft)}
                                aria-label={`Delete draft ${reference}`}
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
          Delete draft?
        </DialogTitle>

        <DialogContent dividers>
          <DialogContentText sx={{ lineHeight: 1.7 }}>
            You are about to permanently delete{' '}
            <Typography component="span" sx={{ fontWeight: 850, color: 'text.primary' }}>
              {deleteReference || 'this draft'}
            </Typography>
            . This action cannot be undone.
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 2 }}>
          <Button onClick={closeDeleteConfirm} color="inherit" disabled={Boolean(deletingId)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={deletingId ? <CircularProgress size={16} color="inherit" /> : <DeleteOutlineIcon />}
            onClick={handleDeleteDraft}
            disabled={Boolean(deletingId)}
            sx={{ fontWeight: 850 }}
          >
            {deletingId ? 'Deleting…' : 'Delete Draft'}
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

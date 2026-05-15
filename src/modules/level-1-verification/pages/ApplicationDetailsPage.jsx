import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  alpha,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,TextField ,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Paper,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { styled } from '@mui/material/styles';
import MuiAlert from '@mui/material/Alert';
import Slide from '@mui/material/Slide';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import BusinessIcon from '@mui/icons-material/Business';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import DownloadIcon from '@mui/icons-material/Download';
import GroupIcon from '@mui/icons-material/Group';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import RefreshIcon from '@mui/icons-material/Refresh';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import TimelineIcon from '@mui/icons-material/Timeline';
import VisibilityIcon from '@mui/icons-material/Visibility';

import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

import useAuth from 'hooks/useAuth';
import {
  getApplicationByRef,
  getApplicationByTask,
  verifyContractorFinal
} from '../VerificationApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineMap from 'assets/images/eacop_client_background_image.png';

const REVIEW_NOTICE_KEY = 'eacop.hideReviewNotice';
const REJECT_MIN = 10;
const DESC_LIMIT = 200;
const SUCCESS_AUTO_CLOSE_MS = 15000;

const TAB_INDEX = Object.freeze({
  SUMMARY: 0,
  CONTRACT: 1,
  TRANSACTIONS: 2,
  ATTACHMENTS: 3
});

const HIDDEN_ITEM_FIELDS = new Set([
  'instanceId',
  'internalId',
  'reviews',
  'customsDuty',
  'amount'
]);

const HIDDEN_TX_FIELDS = new Set([
  'instanceId',
  'customsDuty',
  'currency',
  'reviews',
  'itemType'
]);

const FIELD_LABELS = {
  efrisCode: 'EFRIS CODE',
  hsCode: 'CODE DESCRIPTION',
  codeDescription: 'CODE DESCRIPTION',
  description: 'USER DESCRIPTION',
  amount: 'AMOUNT',
  entryNumber: 'MODE OF IMPORTATION',
  modeOfImportation: 'MODE OF IMPORTATION',
  measureUnit: 'MEASURE UNIT',
  unitPrice: 'UNIT PRICE',
  productType: 'PRODUCT TYPE',
  dutiableInvoiceValue: 'DUTIABLE INVOICE VALUE',
  vehicleChasisNumber: 'VEHICLE CHASSIS NUMBER',
  vehicleChassisNumber: 'VEHICLE CHASSIS NUMBER'
};

const MONEY_KEYS = new Set(['amount', 'unitPrice', 'dutiableInvoiceValue', 'value']);

const STATUS_CHIP_COLOR = {
  DRAFTED: 'default',
  SUBMITTED: 'info',
  CONTRACTOR_VERIFIED: 'success',
  CONTRACTOR_REJECTED: 'error',
  CONFIRMED: 'success',
  RECOMMENDED: 'success',
  NOT_RECOMMENDED: 'warning',
  VERIFIED: 'success',
  CLARIFICATION_REQUESTED: 'warning',
  RE_VERIFIED: 'info',
  REJECTED: 'error',
  APPROVED: 'success'
};

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const HeaderIconButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${alpha(theme.palette.common.black, 0.08)}`,
  boxShadow: '0 2px 8px rgba(15,23,42,0.08)',
  '&:hover': {
    backgroundColor: theme.palette.grey[100]
  }
}));

const safeString = (value) => (value === null || value === undefined ? '' : String(value));

const formatKeyLabel = (key = '') =>
  FIELD_LABELS[key] ||
  safeString(key)
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();

const formatEnumReadable = (value = '') =>
  safeString(value)
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase() || '—';

const formatNumber = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  return Number.isNaN(n) ? safeString(value) : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

const formatMoney = (record, key) => {
  const raw = record?.[key];
  if (raw === null || raw === undefined || raw === '') return '—';

  const currency = safeString(
    record?.[`${key}Currency`] || record?.currencyCode || record?.currency || ''
  ).toUpperCase();

  const n = Number(raw);
  const value = Number.isNaN(n) ? safeString(raw) : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  return currency ? `${currency} ${value}` : value;
};

const formatValue = (value, key, record = {}) => {
  if (MONEY_KEYS.has(key)) return formatMoney(record, key);
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.length ? value.join(', ') : '—';
  if (typeof value === 'object') return JSON.stringify(value);
  if (typeof value === 'number') return formatNumber(value);
  return safeString(value);
};

const unwrapApplication = (payload) => {
  const p = payload?.data ?? payload;
  if (!p) return null;
  return p.application ?? p.data?.application ?? p.data ?? p;
};

const getStatusColor = (status) => {
  const normalized = safeString(status).trim().toUpperCase();
  return STATUS_CHIP_COLOR[normalized] || 'default';
};

const toDownloadMime = (fileType = '') => {
  const lower = safeString(fileType).toLowerCase();
  if (!lower) return 'application/octet-stream';
  if (lower.includes('/')) return lower;
  if (lower === 'pdf') return 'application/pdf';
  if (['jpg', 'jpeg'].includes(lower)) return 'image/jpeg';
  if (lower === 'png') return 'image/png';
  if (lower === 'csv') return 'text/csv';
  if (lower === 'xlsx') return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (lower === 'docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  return `application/${lower}`;
};

const base64ToBlob = (base64, mimeType) => {
  const clean = safeString(base64).includes(',') ? safeString(base64).split(',').pop() : safeString(base64);
  const byteChars = atob(clean);
  const slices = [];

  for (let offset = 0; offset < byteChars.length; offset += 1024) {
    const slice = byteChars.slice(offset, offset + 1024);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i += 1) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    slices.push(new Uint8Array(byteNumbers));
  }

  return new Blob(slices, { type: mimeType });
};

function LoadingState() {
  return (
    <Box
      sx={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3
      }}
      role="status"
      aria-label="Loading application details"
    >
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, width: '100%', maxWidth: 460, textAlign: 'center' }}>
        <CircularProgress size={42} thickness={4.5} sx={{ mb: 2 }} />
        <Typography variant="subtitle1" fontWeight={800}>
          Loading application details
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
          Fetching the application, transaction items, and attachments.
        </Typography>
        <LinearProgress sx={{ borderRadius: 999 }} />
      </Paper>
    </Box>
  );
}

function ErrorState({ message, onBack, onRetry }) {
  return (
    <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center', p: 3 }}>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, maxWidth: 520, textAlign: 'center', border: '1px solid', borderColor: 'divider' }}>
        <Alert severity="error" sx={{ mb: 2, textAlign: 'left' }}>
          {message || 'Could not load application details.'}
        </Alert>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="center">
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={onBack}>
            Back
          </Button>
          <Button variant="contained" startIcon={<RefreshIcon />} onClick={onRetry}>
            Retry
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

function SectionCard({ title, icon, children, action, sx }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 2.5 },
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        bgcolor: 'background.paper',
        mb: 2,
        ...sx
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
        {icon && (
          <Box
            sx={{
              width: 34,
              height: 34,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
              color: 'primary.main',
              flexShrink: 0
            }}
          >
            {icon}
          </Box>
        )}
        <Typography variant="subtitle1" fontWeight={900} color="text.primary">
          {title}
        </Typography>
        <Box sx={{ flex: 1 }} />
        {action}
      </Stack>
      {children}
    </Paper>
  );
}

function DetailPair({ label, value, full = false, highlight = false }) {
  return (
    <Grid item xs={12} sm={full ? 12 : 6}>
      <Box
        sx={{
          p: 1.25,
          height: '100%',
          borderRadius: 2,
          bgcolor: (theme) => (highlight ? alpha(theme.palette.primary.main, 0.06) : alpha(theme.palette.grey[500], 0.045)),
          border: '1px solid',
          borderColor: (theme) => (highlight ? alpha(theme.palette.primary.main, 0.16) : alpha(theme.palette.divider, 0.75))
        }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 800, letterSpacing: 0.25 }}>
          {label}
        </Typography>
        <Typography variant="body2" fontWeight={800} sx={{ mt: 0.35, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
          {value || '—'}
        </Typography>
      </Box>
    </Grid>
  );
}

function ObjectDetailsGrid({ source = {}, exclude = [], moneyRecord }) {
  const excluded = useMemo(() => new Set(exclude), [exclude]);
  const rows = Object.entries(source).filter(([, value]) => {
    if (value === null || value === undefined || value === '') return false;
    if (Array.isArray(value) && value.length === 0) return false;
    return true;
  });

  if (!rows.length) {
    return <Typography variant="body2" color="text.secondary">— No details provided —</Typography>;
  }

  return (
    <Grid container spacing={1.25}>
      {rows
        .filter(([key]) => !excluded.has(key))
        .map(([key, value]) => (
          <DetailPair
            key={key}
            label={formatKeyLabel(key)}
            value={formatValue(value, key, moneyRecord || source)}
            full={typeof value === 'object' || safeString(value).length > 80}
          />
        ))}
    </Grid>
  );
}

function ReviewNotice({ open, onClose }) {
  if (!open) return null;

  return (
    <Paper
      elevation={0}
      sx={{
        mb: 2,
        px: 2,
        py: 1.5,
        borderRadius: 3,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        border: (theme) => `1px solid ${alpha(theme.palette.info.main, 0.25)}`,
        bgcolor: (theme) => alpha(theme.palette.info.light, 0.1)
      }}
    >
      <InfoOutlinedIcon sx={{ color: 'info.main', mt: '2px' }} />
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'info.main' }}>
          Review required
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Review all four sections before approving or rejecting this application. This protects the audit trail and reduces accidental decisions.
        </Typography>
      </Box>
      <Tooltip title="Hide message">
        <IconButton size="small" onClick={onClose} aria-label="Hide review notice">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Paper>
  );
}

function ApplicationHeader({ app, task, refreshing, onBack, onPdf, onRefresh }) {
  const status = app?.status || '—';
  const statusColor = getStatusColor(status);

  return (
    <Paper
      elevation={0}
      sx={{
        px: { xs: 2, md: 3 },
        py: { xs: 2, md: 2.4 },
        mb: 2,
        borderRadius: 3,
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 2,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: '0 8px 28px rgba(15,23,42,0.06)'
      }}
    >
      <Box
        component="img"
        src={URALogo}
        alt="Uganda Revenue Authority"
        sx={{ width: 56, height: 56, objectFit: 'contain', flexShrink: 0 }}
      />

      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center" useFlexGap>
          <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 900, lineHeight: 1 }}>
            Contractor Verification
          </Typography>
          <Chip size="small" label={formatEnumReadable(status)} color={statusColor} variant="outlined" sx={{ fontWeight: 800 }} />
          {refreshing && <Chip size="small" label="Refreshing" color="info" variant="outlined" />}
        </Stack>

        <Typography variant="h6" fontWeight={900} sx={{ mt: 0.45, wordBreak: 'break-word' }}>
          {(task?.name || 'Application').toUpperCase()} · {app?.referenceNo || '—'}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
          {task?.owner ? `Owner: ${task.owner}` : 'Review the application sections, attachments, and transaction items before taking action.'}
        </Typography>
      </Box>

      <Stack direction="row" spacing={1} alignItems="center">
        <Tooltip title="Refresh details">
          <HeaderIconButton onClick={onRefresh} aria-label="Refresh application details" disabled={refreshing}>
            <RefreshIcon color="primary" />
          </HeaderIconButton>
        </Tooltip>
        <Tooltip title="Download PDF preview">
          <HeaderIconButton onClick={onPdf} aria-label="Download PDF preview">
            <PictureAsPdfIcon color="error" />
          </HeaderIconButton>
        </Tooltip>
        <Tooltip title="Return to dashboard">
          <HeaderIconButton onClick={onBack} aria-label="Return to previous page">
            <ArrowBackIcon color="primary" />
          </HeaderIconButton>
        </Tooltip>
      </Stack>
    </Paper>
  );
}

function TransactionItemsTable({ items, columns, onView }) {
  return (
    <Box
      sx={{
        overflowX: 'auto',
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider'
      }}
    >
      <TableContainer component={Paper} elevation={0} sx={{ minWidth: 900 }}>
        <Table size="small" stickyHeader aria-label="Transaction items table">
          <TableHead>
            <TableRow>
              <TableCell align="center" sx={{ fontWeight: 900, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                View
              </TableCell>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  align={MONEY_KEYS.has(column.key) ? 'right' : 'left'}
                  sx={{ fontWeight: 900, bgcolor: 'primary.main', color: 'primary.contrastText', whiteSpace: 'nowrap' }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((record, index) => (
              <TableRow key={record.instanceId || record.id || `${record.efrisCode || record.hsCode || 'item'}-${index}`} hover>
                <TableCell align="center">
                  <Tooltip title="View full item details" arrow>
                    <IconButton size="small" onClick={() => onView(record)} aria-label={`View transaction item ${index + 1}`}>
                      <VisibilityIcon fontSize="small" color="primary" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
                {columns.map((column) => {
                  const value = formatValue(record[column.key], column.key, record);
                  const isMoney = MONEY_KEYS.has(column.key);

                  return (
                    <TableCell
                      key={column.key}
                      align={isMoney ? 'right' : 'left'}
                      sx={isMoney ? { fontWeight: 800, color: 'primary.main', whiteSpace: 'nowrap' } : { wordBreak: 'break-word' }}
                    >
                      {Array.isArray(record[column.key]) ? (
                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                          {record[column.key].map((entry) => (
                            <Chip key={entry} size="small" label={entry} variant="outlined" />
                          ))}
                        </Stack>
                      ) : (
                        value
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}

            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + 1} align="center" sx={{ py: 4 }}>
                  <Typography variant="subtitle2" fontWeight={800}>No transaction items</Typography>
                  <Typography variant="body2" color="text.secondary">The application does not contain transaction item records.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function TransactionItemDialog({ open, item, onClose }) {
  const entries = useMemo(() => {
    return Object.entries(item || {}).filter(([key, value]) => {
      if (HIDDEN_ITEM_FIELDS.has(key)) return false;
      if (['description', 'benefits', 'taxBenefits', 'hsCode', 'codeDescription'].includes(key)) return false;
      if (value === null || value === undefined || value === '') return false;
      if (Array.isArray(value) && value.length === 0) return false;
      return true;
    });
  }, [item]);

  const amount = item?.amount !== undefined && item?.currency ? `${item.currency} ${formatNumber(item.amount)}` : item?.amount !== undefined ? formatNumber(item.amount) : null;
  const unitPrice = item?.unitPrice !== undefined ? formatMoney(item, 'unitPrice') : null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth TransitionComponent={Transition} aria-labelledby="transaction-item-dialog-title">
      <DialogTitle
        id="transaction-item-dialog-title"
        sx={{ display: 'flex', alignItems: 'center', gap: 1, pr: 1 }}
      >
        <InfoOutlinedIcon color="primary" />
        <Typography component="span" fontWeight={900} sx={{ flex: 1 }}>
          Transaction Item Details
        </Typography>
        <IconButton onClick={onClose} aria-label="Close transaction item dialog" size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {item ? (
          <Grid container spacing={1.25}>
            {amount && <DetailPair label="AMOUNT" value={amount} highlight />}
            {unitPrice && <DetailPair label="UNIT PRICE" value={unitPrice} highlight />}

            {entries.map(([key, value]) => (
              <DetailPair key={key} label={formatKeyLabel(key)} value={formatValue(value, key, item)} full={typeof value === 'object'} />
            ))}

            {(item.hsCode || item.codeDescription) && (
              <DetailPair label="CODE DESCRIPTION" value={item.codeDescription || item.hsCode} full />
            )}

            {item.description && (
              <DetailPair label="USER DESCRIPTION" value={item.description} full />
            )}

            {Array.isArray(item.benefits) && item.benefits.length > 0 && (
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>
                  BENEFITS
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.75 }}>
                  {item.benefits.map((benefit) => (
                    <Chip key={benefit} label={benefit} size="small" color="success" variant="outlined" sx={{ fontWeight: 700 }} />
                  ))}
                </Stack>
              </Grid>
            )}
          </Grid>
        ) : (
          <Typography variant="body2" color="text.secondary">No details available.</Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button variant="contained" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function AttachmentCard({ attachment, onDownload }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        p: 2,
        borderRadius: 2.5,
        height: '100%',
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.025)
      }}
    >
      <InsertDriveFileIcon sx={{ color: 'primary.main', fontSize: 34, mr: 1.5, mt: 0.2 }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 900, wordBreak: 'break-word' }}>
          {attachment.fileName || 'Unnamed file'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35, mb: 1 }}>
          {attachment.fileDescription || attachment.attachmentType || 'No description provided'}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          {attachment.fileType && <Chip size="small" label={String(attachment.fileType).toUpperCase()} variant="outlined" />}
          <Button size="small" variant="outlined" startIcon={<DownloadIcon />} onClick={() => onDownload(attachment)}>
            Download
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}

function DecisionDialog({ openType, remarks, name, verifying, onRemarksChange, onNameChange, onClose, onSubmit }) {
  const isApprove = openType === 'approve';
  const isReject = openType === 'reject';
  const color = isApprove ? 'success' : 'error';
  const rejectValid = remarks.trim().length >= REJECT_MIN;

  return (
    <Dialog open={Boolean(openType)} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="verification-decision-title">
      <DialogTitle
        id="verification-decision-title"
        sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}
      >
        {isApprove ? <CheckCircleIcon color="success" /> : <CancelRoundedIcon color="error" />}
        <Typography component="span" fontWeight={900} sx={{ flex: 1 }}>
          {isApprove ? 'Confirm Approval' : 'Confirm Rejection'}
        </Typography>
        <IconButton onClick={onClose} aria-label="Close decision dialog" size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Alert severity={isApprove ? 'success' : 'error'} sx={{ mb: 2 }}>
          {isApprove ? (
            <>
              You are about to approve this application. The workflow will be marked as <strong>CONTRACTOR VERIFIED</strong> and the decision will be recorded on the audit trail.
            </>
          ) : (
            <>
              You are about to reject this application. Provide a clear, objective reason because it will support the applicant notification and audit trail.
            </>
          )}
        </Alert>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Capture only decision-relevant comments. Avoid informal wording because this becomes part of the verification record.
        </Typography>

        <TextField
          label={isApprove ? 'Remarks (optional)' : 'Rejection reason *'}
          fullWidth
          multiline
          rows={3}
          value={remarks}
          onChange={(event) => onRemarksChange(event.target.value.slice(0, DESC_LIMIT))}
          inputProps={{ maxLength: DESC_LIMIT }}
          required={isReject}
          helperText={
            isReject
              ? `${remarks.trim().length}/${REJECT_MIN} minimum characters · ${remarks.length}/${DESC_LIMIT} used`
              : `${remarks.length}/${DESC_LIMIT} characters`
          }
          error={isReject && !rejectValid}
          sx={{ mb: 2 }}
        />

        <TextField
          label="Your name / initials (optional)"
          fullWidth
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          helperText="Your authenticated user account is already captured. This field is only for additional human-readable accountability."
        />
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color={color}
          startIcon={isApprove ? <CheckCircleIcon /> : <CancelRoundedIcon />}
          disabled={verifying || (isReject && !rejectValid)}
          onClick={onSubmit}
        >
          {verifying ? (isApprove ? 'Approving…' : 'Rejecting…') : isApprove ? 'Approve Application' : 'Reject Application'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ResultDialog({ open, busy, type, supplierName, referenceNo, onDashboard }) {
  const isApprove = type === 'approve';

  return (
    <Dialog
      open={open}
      TransitionComponent={Transition}
      keepMounted
      disableEscapeKeyDown={busy}
      fullWidth={false}
      aria-labelledby="result-dialog-title"
      PaperProps={{
        sx: {
          width: { xs: '92vw', sm: 420 },
          borderRadius: 3,
          borderTop: '6px solid',
          borderColor: busy ? 'primary.main' : isApprove ? 'success.main' : 'error.main',
          p: { xs: 2, sm: 3 },
          textAlign: 'center'
        }
      }}
    >
      <DialogTitle id="result-dialog-title" sx={{ p: 0, mb: 2, fontWeight: 900 }}>
        {busy ? 'Submitting to EACOP…' : isApprove ? 'Approval Submitted' : 'Rejection Submitted'}
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent sx={{ p: 0 }}>
        {busy ? (
          <Stack alignItems="center" spacing={2}>
            <CircularProgress size={72} thickness={4} />
            <Typography variant="subtitle1" fontWeight={900} color="primary.main">
              Submitting decision
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Please do not close this window.
            </Typography>
          </Stack>
        ) : (
          <Stack alignItems="center" spacing={1.5}>
            {isApprove ? (
              <CheckCircleRoundedIcon sx={{ fontSize: 78, color: 'success.main' }} />
            ) : (
              <CancelRoundedIcon sx={{ fontSize: 78, color: 'error.main' }} />
            )}
            <Typography variant="h6" fontWeight={900} color={isApprove ? 'success.main' : 'error.main'}>
              {isApprove ? 'Your approval has been sent to EACOP.' : 'The application has been rejected.'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isApprove ? 'For' : 'Regarding'}: <strong>{supplierName}</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Reference: <strong>{referenceNo || '—'}</strong>
            </Typography>
          </Stack>
        )}
      </DialogContent>

      {!busy && (
        <DialogActions sx={{ justifyContent: 'center', mt: 2 }}>
          <Button variant="contained" color={isApprove ? 'success' : 'error'} onClick={onDashboard} autoFocus>
            Go to Dashboard
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}

function buildTransactionColumns(items) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const preferred = [
    'efrisCode',
    'hsCode',
    'codeDescription',
    'description',
    'productType',
    'quantity',
    'measureUnit',
    'unitPrice',
    'currency',
    'amount',
    'benefits',
    'entryNumber',
    'modeOfImportation'
  ];

  const present = new Set();
  items.forEach((item) => {
    Object.entries(item || {}).forEach(([key, value]) => {
      if (HIDDEN_TX_FIELDS.has(key)) return;
      if (value === null || value === undefined || value === '') return;
      if (Array.isArray(value) && value.length === 0) return;
      present.add(key);
    });
  });

  const ordered = [
    ...preferred.filter((key) => present.has(key)),
    ...Array.from(present).filter((key) => !preferred.includes(key))
  ];

  const usedLabels = new Set();
  return ordered
    .map((key) => ({ key, label: formatKeyLabel(key) }))
    .filter((column) => {
      const labelKey = column.label.toLowerCase();
      if (usedLabels.has(labelKey)) return false;
      usedLabels.add(labelKey);
      return true;
    });
}

function appendAutoTable(pdf, title, rows, y, margin) {
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text(title, margin, y);
  y += 5;

  if (!rows.length) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text('No details provided.', margin, y);
    return y + 7;
  }

  pdf.autoTable({
    startY: y,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8.5, cellPadding: 2, overflow: 'linebreak' },
    headStyles: { fillColor: [0, 47, 108] },
    head: [['FIELD', 'DETAIL']],
    body: rows
  });

  return pdf.lastAutoTable.finalY + 7;
}

export default function ApplicationDetailsPage() {
  const { user } = useAuth();
  const currentUser = user?.username || user?.id || '';
  const { appId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));
  const redirectTimerRef = useRef(null);

  const navState = location?.state || {};
  const seededApp = navState?.application ?? null;
  const seededTask = navState?.task ?? navState ?? {};

  const [task, setTask] = useState(() => ({
    id: seededTask?.id ?? navState?.taskId ?? seededApp?.taskId ?? seededApp?.workflowTaskId ?? '',
    name: seededTask?.name ?? seededTask?.taskName ?? seededApp?.taskName ?? '',
    description: seededTask?.description ?? seededTask?.taskDescription ?? seededApp?.taskDescription ?? '',
    owner: seededTask?.owner ?? seededTask?.taskOwner ?? seededApp?.taskOwner ?? ''
  }));

  const [app, setApp] = useState(() => seededApp);
  const [loading, setLoading] = useState(() => !seededApp);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [tab, setTab] = useState(TAB_INDEX.SUMMARY);
  const [visited, setVisited] = useState([true, false, false, false]);
  const [itemOpen, setItemOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [verifyOpen, setVerifyOpen] = useState({ type: null });
  const [remarks, setRemarks] = useState('');
  const [name, setName] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [proceedBusy, setProceedBusy] = useState(false);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [successType, setSuccessType] = useState('approve');
  const [showReviewNotice, setShowReviewNotice] = useState(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(REVIEW_NOTICE_KEY) !== 'true';
  });
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'info', autoHideDuration: 4000 });

  const taskIdFromState = useMemo(() => {
    return (
      navState?.taskId ||
      task?.id ||
      seededTask?.id ||
      seededApp?.taskId ||
      seededApp?.workflowTaskId ||
      null
    );
  }, [navState?.taskId, seededApp?.taskId, seededApp?.workflowTaskId, seededTask?.id, task?.id]);

  const loadApplication = useCallback(
    async ({ signal, background = false } = {}) => {
      try {
        setError('');
        if (background || app) setRefreshing(true);
        else setLoading(true);

        const payload = taskIdFromState
          ? await getApplicationByTask(taskIdFromState, signal)
          : await getApplicationByRef(appId, signal);

        const full = unwrapApplication(payload);
        if (!full) throw new Error('No application returned');

        setApp(full);
        setTask((prev) => ({
          id: full.taskId ?? full.workflowTaskId ?? prev.id ?? taskIdFromState ?? '',
          name: full.taskName ?? prev.name ?? '',
          description: full.taskDescription ?? prev.description ?? '',
          owner: full.taskOwner ?? prev.owner ?? ''
        }));
      } catch (err) {
        if (signal?.aborted) return;
        console.error('[ApplicationDetailsPage] load error', err);
        setError(err?.message || 'Could not load application details.');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [app, appId, taskIdFromState]
  );

  useEffect(() => {
    const abort = new AbortController();
    loadApplication({ signal: abort.signal, background: Boolean(seededApp) });
    return () => abort.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const toast = useCallback((message, severity = 'info', autoHideDuration = 4000) => {
    setSnack({ open: true, message, severity, autoHideDuration });
  }, []);

  const closeSnack = useCallback((_, reason) => {
    if (reason === 'clickaway') return;
    setSnack((prev) => ({ ...prev, open: false }));
  }, []);

  const allTabsVisited = useMemo(() => visited.every(Boolean), [visited]);
  const transactionDetails = app?.transactionDetails || {};
  const transactionItems = useMemo(
    () => (Array.isArray(transactionDetails.transactionItems) ? transactionDetails.transactionItems : []),
    [transactionDetails.transactionItems]
  );
  const attachments = useMemo(() => (Array.isArray(app?.attachments) ? app.attachments : []), [app?.attachments]);
  const transactionRows = useMemo(
    () => Object.fromEntries(Object.entries(transactionDetails).filter(([key]) => key !== 'transactionItems' && key !== 'isFirstTimeImport')),
    [transactionDetails]
  );
  const transactionColumns = useMemo(() => buildTransactionColumns(transactionItems), [transactionItems]);
  const supplierName = useMemo(() => {
    return (
      app?.supplierDetails?.legalName?.trim() ||
      app?.supplierDetails?.tradingName?.trim() ||
      app?.clientDetails?.clientLegalName?.trim() ||
      'the applicant'
    );
  }, [app]);

  const rejectValid = remarks.trim().length >= REJECT_MIN;
  const decisionType = verifyOpen.type;

  const dismissReviewNotice = useCallback(() => {
    setShowReviewNotice(false);
    if (typeof window !== 'undefined') localStorage.setItem(REVIEW_NOTICE_KEY, 'true');
  }, []);

  const handleManualRefresh = useCallback(() => {
    const abort = new AbortController();
    loadApplication({ signal: abort.signal, background: true });
  }, [loadApplication]);

  const handleTabChange = useCallback((_, value) => {
    setTab(value);
    setVisited((prev) => prev.map((visitedValue, index) => (index === value ? true : visitedValue)));
  }, []);

  const openDecision = useCallback((type) => {
    setRemarks('');
    setName('');
    setVerifyOpen({ type });
  }, []);

  const handleAttachmentDownload = useCallback(
    (attachment) => {
      if (!attachment?.fileContent) {
        toast('This file has no content to download.', 'warning');
        return;
      }

      try {
        const blob = base64ToBlob(attachment.fileContent, toDownloadMime(attachment.fileType));
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.fileName || `attachment-${Date.now()}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error('[attachment] download error', err);
        toast('Download failed. The file content may be invalid.', 'error');
      }
    },
    [toast]
  );

  const makePdf = useCallback(() => {
    if (!app) return;

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const margin = 10;
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let y = 10;

      pdf.addImage(URALogo, 'JPEG', margin, y, 32, 17);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);
      pdf.text('APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE', margin + 38, y + 9, {
        maxWidth: pageWidth - margin * 2 - 38
      });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.text(`Reference: ${app.referenceNo || '—'}`, margin + 38, y + 15);
      y += 24;
      pdf.setLineWidth(0.3);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 6;

      const supplier = app.supplierDetails || {};
      const client = app.clientDetails || {};
      const contract = app.contractDetails || {};
      const tx = app.transactionDetails || {};

      y = appendAutoTable(pdf, 'SECTION A | PURPOSE OF APPLICATION', [['Purpose', formatEnumReadable(app.applicationPurpose)]], y, margin);
      y = appendAutoTable(
        pdf,
        'SECTION B | SUPPLIER DETAILS',
        [
          ['TIN', supplier.tin || '—'],
          ['Legal Name', supplier.legalName || '—'],
          ['Trading Name', supplier.tradingName || '—'],
          ['BRN / NIN', supplier.brn || supplier.nin || supplier.individualIdNumber || '—'],
          ['Country', supplier.countryOfIncorporation || '—'],
          ['Email', supplier.emailAddress || '—'],
          ['Mobile', supplier.mobileNumber || supplier.contactPersonNumber || '—'],
          ['Work Location', supplier.workLocation || '—'],
          ['Contractor Level', supplier.applicantLevel || '—']
        ],
        y,
        margin
      );
      y = appendAutoTable(
        pdf,
        'SECTION C | CLIENT / APPLICANT DETAILS',
        [
          ['TIN', client.clientTIN || client.tin || '—'],
          ['Legal Name', client.clientLegalName || client.legalName || '—'],
          ['Email', client.clientEmailAddress || client.emailAddress || '—'],
          ['Phone', client.phoneNumber || client.mobileNumber || '—']
        ],
        y,
        margin
      );
      y = appendAutoTable(
        pdf,
        'SECTION D | CONTRACT DETAILS',
        [
          ['Category', contract.contractCategory || '—'],
          ['Contract / Reference Number', contract.number || contract.purchaseOrderNumber || '—'],
          ['Description', contract.description || contract.purchaseOrderDescription || '—'],
          ['Amount', contract.value !== undefined ? formatMoney(contract, 'value') : '—'],
          ['Start Date', contract.startDate || '—'],
          ['End Date', contract.endDate || '—']
        ],
        y,
        margin
      );
      y = appendAutoTable(
        pdf,
        'SECTION E | TRANSACTION DETAILS',
        [
          ['Window', `${tx.transactionStartDate || '—'} to ${tx.transactionEndDate || '—'}`],
          ['Description', tx.description || '—'],
          ['Country Usage / Performance', `${tx.countryOfUsage || '—'} / ${tx.countryOfPerformance || '—'}`],
          ['Original Certificate No.', tx.originalCertificateNumber || tx.referenceNo || '—']
        ],
        y,
        margin
      );

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text('TRANSACTION ITEM LIST', margin, y);
      y += 5;

      const isVehiclePurpose = /vehicle/i.test(app.applicationPurpose || '');
      const itemRows = transactionItems.map((item, index) =>
        isVehiclePurpose
          ? [
              index + 1,
              item.registeredOwnerName || '—',
              item.vehicleMake || '—',
              item.vehicleEngineNumber || '—',
              item.vehicleChasisNumber || item.vehicleChassisNumber || '—',
              item.manufactureYear || '—',
              item.currency || '—',
              formatNumber(item.dutiableInvoiceValue),
              item.modeOfImportation || '—',
              Array.isArray(item.duties) ? item.duties.join('|') : '—'
            ]
          : [
              index + 1,
              item.description || '—',
              item.efrisCode || item.hsCode || '—',
              item.productType || '—',
              formatNumber(item.quantity),
              item.measureUnit || '—',
              item.currency || '—',
              formatNumber(item.amount),
              Array.isArray(item.benefits) ? item.benefits.join('|') : '—'
            ]
      );

      pdf.autoTable({
        startY: y,
        margin: { left: margin, right: margin },
        styles: { fontSize: 7.5, overflow: 'linebreak' },
        headStyles: { fillColor: [0, 47, 108] },
        theme: 'striped',
        head: isVehiclePurpose
          ? [['#', 'Owner', 'Make', 'Engine No.', 'Chassis No.', 'Year', 'Cur.', 'Invoice Value', 'Mode', 'Duties']]
          : [['#', 'Description', 'Code', 'Type', 'Qty', 'Unit', 'Currency', 'Amount', 'Benefits']],
        body: itemRows.length ? itemRows : [['—', 'No transaction items', '', '', '', '', '', '', '']]
      });
      y = pdf.lastAutoTable.finalY + 7;

      y = appendAutoTable(
        pdf,
        'SECTION F | ATTACHMENTS',
        attachments.map((attachment) => [
          attachment.attachmentType || '—',
          attachment.fileName || '—',
          attachment.fileDescription || '—',
          attachment.fileType || '—'
        ]),
        y,
        margin
      );

      pdf.setFontSize(8);
      pdf.text(`© ${new Date().getFullYear()} Uganda Revenue Authority`, margin, pageHeight - 10);
      const fileName = `${safeString(app.referenceNo || 'eacop_application').replace(/[^a-z0-9_\-]/gi, '_')}_preview.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error('[makePdf] failed', err);
      toast('PDF generation failed. Please retry or contact support.', 'error');
    }
  }, [app, attachments, toast, transactionItems]);

  const handleVerify = useCallback(async () => {
    const effectiveTaskId = task?.id || task?.taskId || app?.taskId || app?.workflowTaskId || appId;
    const verified = verifyOpen.type === 'approve';

    if (!effectiveTaskId) {
      toast('Unable to determine the workflow task ID. Please refresh the page or contact IT support.', 'error', 8000);
      return;
    }

    if (!verified && !rejectValid) {
      toast('Please provide a meaningful rejection reason.', 'warning');
      return;
    }

    const auditRemarks = remarks.trim() + (name.trim() ? ` – ${name.trim()}` : '');

    setVerifyOpen({ type: null });
    setSuccessType(verified ? 'approve' : 'reject');
    setProceedBusy(true);
    setOpenSuccess(true);
    setVerifying(true);

    try {
      await verifyContractorFinal({
        taskId: effectiveTaskId,
        remarks: auditRemarks,
        verified
      });

      setProceedBusy(false);
      setVerifying(false);
      toast(
        verified
          ? 'Approval submitted successfully. EACOP will proceed with processing.'
          : 'Rejection submitted. The supplier has been notified.',
        'success',
        4500
      );

      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = setTimeout(() => {
        setOpenSuccess(false);
        navigate('/verifications/lvl1-verification');
      }, SUCCESS_AUTO_CLOSE_MS);
    } catch (err) {
      console.error('[handleVerify] verification error', err);
      const apiMessage = err?.response?.data?.message || err?.message || 'Failed to submit verification.';
      toast(apiMessage, 'error', 6000);
      setProceedBusy(false);
      setOpenSuccess(false);
      setVerifying(false);
    }
  }, [app, appId, name, navigate, rejectValid, remarks, task, toast, verifyOpen.type]);

  if (loading) {
    return <LoadingState />;
  }

  if (error || !app) {
    return <ErrorState message={error} onBack={() => navigate(-1)} onRetry={handleManualRefresh} />;
  }

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', overflow: 'hidden', bgcolor: (t) => alpha(t.palette.primary.main, 0.025) }}>
      <Box
        component="img"
        src={pipelineMap}
        alt=""
        aria-hidden="true"
        sx={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.12,
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 1, p: { xs: 2, md: 4 }, maxWidth: 1800, mx: 'auto' }}>
        <ApplicationHeader
          app={app}
          task={task}
          refreshing={refreshing}
          onBack={() => navigate(-1)}
          onPdf={makePdf}
          onRefresh={handleManualRefresh}
        />

        {refreshing && <LinearProgress sx={{ mb: 2, borderRadius: 999 }} />}

        <ReviewNotice open={!allTabsVisited && showReviewNotice} onClose={dismissReviewNotice} />

        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 2, bgcolor: 'background.paper' }}>
          <Tabs
            value={tab}
            onChange={handleTabChange}
            variant="scrollable"
            allowScrollButtonsMobile
            aria-label="Application review sections"
            sx={{ px: 1, borderBottom: '1px solid', borderColor: 'divider' }}
          >
            <Tab icon={<InfoOutlinedIcon />} iconPosition="start" label="Summary" />
            <Tab icon={<DescriptionIcon />} iconPosition="start" label="Contract Details" />
            <Tab icon={<TimelineIcon />} iconPosition="start" label={`Transaction Items (${transactionItems.length})`} />
            <Tab icon={<AttachFileIcon />} iconPosition="start" label={`Attachments (${attachments.length})`} />
          </Tabs>
        </Paper>

        {tab === TAB_INDEX.SUMMARY && (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <SectionCard title="Purpose" icon={<InfoOutlinedIcon fontSize="small" />}>
                <Grid container spacing={1.25}>
                  <DetailPair label="PURPOSE" value={formatEnumReadable(app.applicationPurpose)} highlight />
                  <DetailPair label="TASK" value={formatEnumReadable(task.name)} />
                  <DetailPair label="TASK DESCRIPTION" value={task.description || '—'} full />
                  <DetailPair label="CURRENT USER" value={currentUser || '—'} />
                </Grid>
              </SectionCard>

              <SectionCard title="Supplier Details" icon={<BusinessIcon fontSize="small" />}>
                <ObjectDetailsGrid source={app.supplierDetails || {}} />
              </SectionCard>

              <SectionCard title="Client Details" icon={<GroupIcon fontSize="small" />}>
                <ObjectDetailsGrid source={app.clientDetails || {}} />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Contract Details" icon={<DescriptionIcon fontSize="small" />}>
                {'currency' in (app.contractDetails || {}) && 'value' in (app.contractDetails || {}) && (
                  <Box sx={{ mb: 1.25 }}>
                    <Grid container spacing={1.25}>
                      <DetailPair label="AMOUNT" value={formatMoney(app.contractDetails, 'value')} highlight />
                    </Grid>
                  </Box>
                )}
                <ObjectDetailsGrid source={app.contractDetails || {}} exclude={['currency', 'value']} />
              </SectionCard>

              <SectionCard title="Transaction Details" icon={<TimelineIcon fontSize="small" />}>
                <ObjectDetailsGrid source={transactionRows} />
              </SectionCard>
            </Grid>
          </Grid>
        )}

        {tab === TAB_INDEX.CONTRACT && (
          <SectionCard title="Contract Details" icon={<DescriptionIcon fontSize="small" />}>
            {'currency' in (app.contractDetails || {}) && 'value' in (app.contractDetails || {}) && (
              <Box sx={{ mb: 1.25 }}>
                <Grid container spacing={1.25}>
                  <DetailPair label="AMOUNT" value={formatMoney(app.contractDetails, 'value')} highlight />
                </Grid>
              </Box>
            )}
            <ObjectDetailsGrid source={app.contractDetails || {}} exclude={['currency', 'value']} />
          </SectionCard>
        )}

        {tab === TAB_INDEX.TRANSACTIONS && (
          <>
            <SectionCard title="Transaction Details" icon={<TimelineIcon fontSize="small" />}>
              <ObjectDetailsGrid source={transactionRows} />
            </SectionCard>

            <SectionCard title="Transaction Items" icon={<TaskAltIcon fontSize="small" />}>
              <TransactionItemsTable
                items={transactionItems}
                columns={transactionColumns}
                onView={(record) => {
                  setCurrentItem(record);
                  setItemOpen(true);
                }}
              />
            </SectionCard>
          </>
        )}

        {tab === TAB_INDEX.ATTACHMENTS && (
          <SectionCard title="Attachments" icon={<AttachFileIcon fontSize="small" />}>
            {attachments.length ? (
              <Grid container spacing={2}>
                {attachments.map((attachment, index) => (
                  <Grid key={attachment.instanceId || attachment.fileName || index} item xs={12} sm={6} lg={4}>
                    <AttachmentCard attachment={attachment} onDownload={handleAttachmentDownload} />
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Paper variant="outlined" sx={{ p: 3, textAlign: 'center', borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={800}>No attachments</Typography>
                <Typography variant="body2" color="text.secondary">This application does not have uploaded supporting files.</Typography>
              </Paper>
            )}
          </SectionCard>
        )}

        <Paper
          elevation={0}
          sx={{
            position: 'sticky',
            bottom: 0,
            zIndex: 10,
            mt: 3,
            p: 2,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: '0 -8px 28px rgba(15,23,42,0.06)'
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="flex-end" alignItems={{ xs: 'stretch', sm: 'center' }}>
            {!allTabsVisited && (
              <Typography variant="caption" color="text.secondary" sx={{ mr: { sm: 'auto' } }}>
                Review all tabs to enable approval and rejection actions.
              </Typography>
            )}

            <Tooltip title={allTabsVisited ? 'Reject this application' : 'Please review all tabs before rejecting'}>
              <span>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<CancelRoundedIcon />}
                  disabled={!allTabsVisited || verifying || proceedBusy}
                  onClick={() => openDecision('reject')}
                  fullWidth={isSmDown}
                >
                  Reject Application
                </Button>
              </span>
            </Tooltip>

            <Tooltip title={allTabsVisited ? 'Approve this application' : 'Please review all tabs before approving'}>
              <span>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<CheckCircleIcon />}
                  disabled={!allTabsVisited || verifying || proceedBusy}
                  onClick={() => openDecision('approve')}
                  fullWidth={isSmDown}
                >
                  Approve Application
                </Button>
              </span>
            </Tooltip>
          </Stack>
        </Paper>

        <TransactionItemDialog open={itemOpen} item={currentItem} onClose={() => setItemOpen(false)} />

        <DecisionDialog
          openType={decisionType}
          remarks={remarks}
          name={name}
          verifying={verifying}
          onRemarksChange={setRemarks}
          onNameChange={setName}
          onClose={() => setVerifyOpen({ type: null })}
          onSubmit={handleVerify}
        />

        <ResultDialog
          open={proceedBusy || openSuccess}
          busy={proceedBusy}
          type={successType}
          supplierName={supplierName}
          referenceNo={app.referenceNo}
          onDashboard={() => {
            if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
            setOpenSuccess(false);
            navigate('/verifications/lvl1-verification');
          }}
        />
      </Box>

      <Snackbar
        open={snack.open}
        autoHideDuration={snack.autoHideDuration}
        onClose={closeSnack}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MuiAlert elevation={0} variant="filled" onClose={closeSnack} severity={snack.severity} sx={{ fontWeight: 800 }}>
          {snack.message}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
}

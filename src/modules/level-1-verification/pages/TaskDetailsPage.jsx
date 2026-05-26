import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  Alert,
  Backdrop,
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
  Grid,
  IconButton,
  LinearProgress,
  Modal,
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
  TextField,
  Tooltip,
  Typography
} from '@mui/material';

import { alpha, styled } from '@mui/material/styles';

import {
  ArrowBack,
  AttachFile as AttachFileIcon,
  Business as BusinessIcon,
  Cancel as RejectIcon,
  ChatBubbleOutline as ChatBubbleOutlineIcon,
  CheckCircle as ApproveIcon,
  Close as CloseIcon,
  Code as JsonIcon,
  Description as DescriptionIcon,
  Download as DownloadIcon,
  Group as GroupIcon,
  HourglassEmpty as HourglassEmptyIcon,
  InfoOutlined as InfoOutlinedIcon,
  InsertDriveFile as InsertDriveFileIcon,
  PictureAsPdf as PictureAsPdfIcon,
  Timeline as TimelineIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';

import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  TimelineSeparator
} from '@mui/lab';

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useNavigate, useParams } from 'react-router-dom';

import useAuth from 'hooks/useAuth';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineBg from 'assets/images/eacop_client_background_image.png';

import {
  confirmApplication,
  getApplicationByTask
} from '../VerificationApis';

const SUCCESS_AUTO_CLOSE_MS = 8000;
const REJECT_MIN = 20;
const DESC_LIMIT = 200;

const ROUTES = {
  queue: '/verifications/eacop-verification'
};

const COLORS = {
  uraBlue: '#003F7D',
  uraBlueDark: '#002F63',
  uraBlueSoft: '#EAF3FF',
  uraGold: '#FFD400',
  page: '#F5F7FB',
  card: '#FFFFFF',
  border: '#D8DEE9',
  text: '#172B4D',
  muted: '#5E6C84',
  subtle: '#6B778C',
  successSoft: '#E9F7EF',
  errorSoft: '#FDECEC',
  warningSoft: '#FFF7DE'
};

const HIDDEN_TX_FIELDS = new Set([
  'instanceId',
  'customsDuty',
  'itemType',
  'reviews'
]);

const CORE_TRANSACTION_KEYS = [
  'productType',
  'description',
  'efrisCode',
  'hsCode',
  'measureUnit',
  'quantity',
  'unitPrice',
  'amount'
];

const SECTION_TABS = [
  {
    label: 'Summary',
    shortLabel: 'Summary',
    helper: 'Decision overview and parties'
  },
  {
    label: 'Transaction',
    shortLabel: 'Items',
    helper: 'Goods, services, value and codes'
  },
  {
    label: 'Attachments',
    shortLabel: 'Files',
    helper: 'Supporting documents'
  },
  {
    label: 'Remarks',
    shortLabel: 'Audit',
    helper: 'Comments and review trail'
  }
];

const isDev =
  typeof import.meta !== 'undefined'
    ? Boolean(import.meta.env?.DEV)
    : typeof process !== 'undefined'
      ? process.env.NODE_ENV !== 'production'
      : false;

const devLog = (...args) => {
  if (isDev) console.debug(...args);
};

const SafeModalShell = forwardRef(function SafeModalShell({ children }, ref) {
  return (
    <Box
      ref={ref}
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: { xs: '94%', sm: 560, md: 680 },
        maxHeight: '88vh',
        overflow: 'auto',
        bgcolor: COLORS.card,
        borderRadius: 3,
        border: `1px solid ${COLORS.border}`,
        boxShadow: '0 24px 70px rgba(9, 30, 66, 0.25)',
        outline: 'none'
      }}
    >
      {children}
    </Box>
  );
});

const CircleIconButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${COLORS.border}`,
  boxShadow: 'none',
  '&:hover': {
    backgroundColor: COLORS.uraBlueSoft
  }
}));

function normalizeString(value) {
  return String(value ?? '').trim();
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function toTitleLabel(value = '') {
  const clean = normalizeString(value);

  if (!clean) return '—';

  return clean
    .replace(/\[(\d+)]/g, (_, index) => ` ${Number(index) + 1}`)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-./]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatEnumReadable(value = '') {
  const clean = normalizeString(value);

  if (!clean) return '—';

  return clean
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function formatNumber(value) {
  if (value === null || value === undefined || value === '') return '—';

  const number = typeof value === 'number' ? value : Number(value);

  if (Number.isNaN(number)) return normalizeString(value) || '—';

  return number.toLocaleString(undefined, {
    maximumFractionDigits: 2
  });
}

function formatMoney(value, currency) {
  if (value === null || value === undefined || value === '') return '—';

  const prefix = currency ? `${normalizeString(currency).toUpperCase()} ` : '';
  return `${prefix}${formatNumber(value)}`;
}

function formatDateTime(value) {
  if (!value) {
    return {
      primary: '—',
      secondary: '',
      title: ''
    };
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    const fallback = normalizeString(value);
    return {
      primary: fallback || '—',
      secondary: '',
      title: fallback
    };
  }

  let secondary = '';

  try {
    const diffMs = Date.now() - date.getTime();
    const abs = Math.abs(diffMs);

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    const month = 30 * day;
    const year = 365 * day;

    let amount = 0;
    let unit = 'minute';

    if (abs >= year) {
      amount = Math.round(diffMs / year);
      unit = 'year';
    } else if (abs >= month) {
      amount = Math.round(diffMs / month);
      unit = 'month';
    } else if (abs >= day) {
      amount = Math.round(diffMs / day);
      unit = 'day';
    } else if (abs >= hour) {
      amount = Math.round(diffMs / hour);
      unit = 'hour';
    } else if (abs >= minute) {
      amount = Math.round(diffMs / minute);
      unit = 'minute';
    }

    secondary = new Intl.RelativeTimeFormat(undefined, {
      numeric: 'auto'
    }).format(-amount, unit);
  } catch {
    secondary = '';
  }

  return {
    primary: new Intl.DateTimeFormat(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date),
    secondary,
    title: date.toLocaleString()
  };
}

function getStatusMeta(statusValue) {
  const status = normalizeString(statusValue).toUpperCase();

  if (['CONFIRMED', 'APPROVED', 'CONTRACTOR_VERIFIED'].includes(status)) {
    return {
      label: formatEnumReadable(status),
      color: 'success',
      icon: <ApproveIcon fontSize="small" />,
      soft: COLORS.successSoft
    };
  }

  if (['REJECTED', 'DECLINED'].includes(status)) {
    return {
      label: formatEnumReadable(status),
      color: 'error',
      icon: <RejectIcon fontSize="small" />,
      soft: COLORS.errorSoft
    };
  }

  return {
    label: status ? formatEnumReadable(status) : 'PENDING',
    color: 'warning',
    icon: <HourglassEmptyIcon fontSize="small" />,
    soft: COLORS.warningSoft
  };
}

function isAbortError(error) {
  return (
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    error?.message === 'canceled'
  );
}

function getServerMessage(error, fallback = 'Request failed. Please try again.') {
  return (
    error?.response?.data?.header?.message ||
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function unwrapApplication(response) {
  return response?.data?.data ?? response?.data ?? response;
}

function objectToPdfRows(obj, prefix = '') {
  return Object.entries(obj ?? {}).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;

    if (Array.isArray(value)) {
      if (!value.length) return [[toTitleLabel(path), '—']];

      if (value.every((item) => item === null || typeof item !== 'object')) {
        return [[toTitleLabel(path), value.map((item) => String(item)).join(', ')]];
      }

      return value.flatMap((item, index) => objectToPdfRows(item, `${path}[${index}]`));
    }

    if (value && typeof value === 'object') {
      return objectToPdfRows(value, path);
    }

    return [[toTitleLabel(path), String(value ?? '—')]];
  });
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 300);
}

function downloadBase64File(base64Data, fileName, mimeType = 'application/octet-stream') {
  const cleanBase64 = String(base64Data || '').replace(/^data:.*;base64,/, '');
  const byteCharacters = atob(cleanBase64);
  const byteNumbers = Array.from(byteCharacters, (char) => char.charCodeAt(0));
  const byteArray = new Uint8Array(byteNumbers);

  downloadBlob(new Blob([byteArray], { type: mimeType }), fileName);
}

function getAttachmentMimeType(attachment) {
  const type = normalizeString(attachment?.fileType || attachment?.mimeType);

  if (!type) return 'application/octet-stream';
  if (type.includes('/')) return type;

  const lower = type.toLowerCase();

  if (lower === 'pdf') return 'application/pdf';
  if (['jpg', 'jpeg'].includes(lower)) return 'image/jpeg';
  if (lower === 'png') return 'image/png';
  if (lower === 'xlsx') {
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  }

  return `application/${lower}`;
}

function getUniqueAttachments(attachments) {
  const map = new Map();

  safeArray(attachments).forEach((attachment, index) => {
    const key =
      attachment?.id ||
      attachment?.attachmentId ||
      attachment?.fileName ||
      `attachment-${index}`;

    if (!map.has(key)) {
      map.set(key, attachment);
    }
  });

  return Array.from(map.values());
}

function getTransactionItems(app) {
  return safeArray(app?.transactionDetails?.transactionItems);
}

function getTransactionMetadata(app) {
  const { transactionItems, ...metadata } = app?.transactionDetails ?? {};
  return metadata;
}

function collectTransactionColumns(items, applicationPurpose) {
  const present = new Set();

  items.forEach((item) => {
    Object.entries(item ?? {}).forEach(([key, value]) => {
      if (HIDDEN_TX_FIELDS.has(key)) return;
      if (value === null || value === undefined || value === '') return;
      if (Array.isArray(value) && value.length === 0) return;
      present.add(key);
    });
  });

  const coreKeys = CORE_TRANSACTION_KEYS.filter((key) => present.has(key));
  const extraKeys = Array.from(present).filter((key) => !coreKeys.includes(key));

  const showEfrisColumn =
    applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME' ||
    applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_AMENDMENT';

  return [...coreKeys, ...extraKeys]
    .filter((key) => (key === 'efrisCode' ? showEfrisColumn : true))
    .map((key) => ({
      key,
      label: toTitleLabel(key)
    }));
}

function renderDisplayValue(key, value, row) {
  if (value === null || value === undefined || value === '') return '—';

  if (['amount', 'unitPrice', 'dutiableInvoiceValue'].includes(key)) {
    return formatMoney(value, row?.currency);
  }

  if (Array.isArray(value)) {
    return `${value.length} item${value.length === 1 ? '' : 's'}`;
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

const DetailPair = memo(function DetailPair({ label, value, xs = 12, sm = 6 }) {
  return (
    <Grid item xs={xs} sm={sm}>
      <Box
        sx={{
          p: 1.25,
          borderRadius: 2,
          border: `1px solid ${COLORS.border}`,
          bgcolor: '#FFFFFF',
          minHeight: 68
        }}
      >
        <Typography
          sx={{
            color: COLORS.muted,
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: 0.4,
            textTransform: 'uppercase'
          }}
        >
          {label}
        </Typography>

        <Typography
          sx={{
            mt: 0.45,
            color: COLORS.text,
            fontSize: 13.5,
            fontWeight: 800,
            wordBreak: 'break-word'
          }}
        >
          {value || '—'}
        </Typography>
      </Box>
    </Grid>
  );
});

const SectionCard = memo(function SectionCard({
  title,
  subtitle,
  icon,
  children,
  action
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.5, md: 2 },
        borderRadius: 3,
        border: `1px solid ${COLORS.border}`,
        bgcolor: COLORS.card
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        sx={{ mb: 1.5 }}
      >
        <Stack direction="row" spacing={1.1} alignItems="center">
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              bgcolor: COLORS.uraBlueSoft,
              color: COLORS.uraBlue
            }}
          >
            {icon}
          </Box>

          <Box>
            <Typography
              sx={{
                color: COLORS.text,
                fontSize: 15,
                fontWeight: 950
              }}
            >
              {title}
            </Typography>

            {subtitle ? (
              <Typography sx={{ color: COLORS.muted, fontSize: 12.5 }}>
                {subtitle}
              </Typography>
            ) : null}
          </Box>
        </Stack>

        {action}
      </Stack>

      {children}
    </Paper>
  );
});

const LoadingState = memo(function LoadingState() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: COLORS.page,
        px: 2
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 3,
          border: `1px solid ${COLORS.border}`,
          bgcolor: COLORS.card,
          width: '100%',
          maxWidth: 420,
          textAlign: 'center'
        }}
        role="status"
        aria-label="Loading task details"
      >
        <CircularProgress size={42} thickness={4} />
        <Typography sx={{ mt: 2, color: COLORS.text, fontWeight: 900 }}>
          Loading application details
        </Typography>
        <Typography sx={{ mt: 0.5, color: COLORS.muted, fontSize: 13 }}>
          Preparing the review workspace.
        </Typography>
        <LinearProgress sx={{ mt: 2.5, borderRadius: 999, height: 5 }} />
      </Paper>
    </Box>
  );
});

function TaskDetailsPage() {
  const { user } = useAuth();
  const { taskId } = useParams();
  const navigate = useNavigate();

  const previewRef = useRef(null);
  const successTimerRef = useRef(null);

  const currentUser = user?.username || user?.id || 'Unknown User';

  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState('');

  const [tab, setTab] = useState(0);
  const [visitedTabs, setVisitedTabs] = useState([0]);

  const [itemOpen, setItemOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  const [verifyDlg, setVerifyDlg] = useState({
    open: false,
    type: null
  });

  const [remarks, setRemarks] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [openSuccess, setOpenSuccess] = useState(false);
  const [successType, setSuccessType] = useState('approve');

  const [snack, setSnack] = useState({
    show: false,
    type: 'success',
    message: ''
  });

  const txItems = useMemo(() => getTransactionItems(app), [app]);
  const txMeta = useMemo(() => getTransactionMetadata(app), [app]);

  const uniqueAttachments = useMemo(
    () => getUniqueAttachments(app?.attachments),
    [app?.attachments]
  );

  const tableColumns = useMemo(
    () => collectTransactionColumns(txItems, app?.applicationPurpose),
    [txItems, app?.applicationPurpose]
  );
const hiddenTransactionItemColumns = new Set([
  'hsCode',
  'hscode',
  'hs_code',
  'description',
  'itemDescription',
  'currency'
]);

const visibleTableColumns = tableColumns.filter(
  (column) => !hiddenTransactionItemColumns.has(column.key)
);

const getItemBenefitDisplay = (item) => {
  const benefitValue =
    item.benefit ||
    item.benefits ||
    item.benefitType ||
    item.exemptionBenefit ||
    item.taxBenefit;

  const taxTypeValue =
    item.taxType ||
    item.taxtype ||
    item.tax_type ||
    item.taxCategory;

  return [
    benefitValue && renderDisplayValue('benefit', benefitValue, item),
    taxTypeValue && `Tax type: ${renderDisplayValue('taxType', taxTypeValue, item)}`
  ]
    .filter(Boolean)
    .join(' · ') || '—';
};
  const remarksArray = useMemo(() => safeArray(app?.remarks), [app?.remarks]);

  const statusMeta = useMemo(() => getStatusMeta(app?.status), [app?.status]);

  const created = useMemo(() => formatDateTime(app?.createdOn), [app?.createdOn]);

  const allTabsVisited = useMemo(
    () => [0, 1, 2, 3].every((index) => visitedTabs.includes(index)),
    [visitedTabs]
  );

  const trimmedRemarks = remarks.trim();

  const rejectValid = trimmedRemarks.length >= REJECT_MIN;

  const isReject = verifyDlg.type === 'reject';
  const isApprove = verifyDlg.type === 'approve';

  const canSubmitDecision = isApprove || (isReject && rejectValid);

  const itemAmount = useMemo(() => {
    if (!currentItem?.amount) return null;
    return formatMoney(currentItem.amount, currentItem.currency);
  }, [currentItem]);

  const itemUnitPrice = useMemo(() => {
    if (!currentItem || !Object.prototype.hasOwnProperty.call(currentItem, 'unitPrice')) {
      return null;
    }

    return formatMoney(currentItem.unitPrice, currentItem.currency);
  }, [currentItem]);

  const currentItemEntries = useMemo(
    () =>
      Object.entries(currentItem || {}).filter(
        ([key, value]) =>
          !HIDDEN_TX_FIELDS.has(key) &&
          value !== null &&
          value !== undefined &&
          value !== ''
      ),
    [currentItem]
  );

  const successMeta = useMemo(() => {
    const approved = successType === 'approve';

    return {
      icon: approved ? <ApproveIcon /> : <RejectIcon />,
      title: approved ? 'Approval submitted' : 'Rejection submitted',
      label: approved ? 'EACOP approved' : 'Rejected',
      color: approved ? 'success.main' : 'error.main',
      soft: approved ? COLORS.successSoft : COLORS.errorSoft,
      message: approved
        ? 'The application has been forwarded to URA for the next processing stage.'
        : 'The supplier will be notified with your rejection remarks.'
    };
  }, [successType]);

  const goToList = useCallback(() => {
    navigate(ROUTES.queue);
  }, [navigate]);

  const refreshTask = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setSnack({
      show: true,
      type,
      message
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTask() {
      if (!taskId) {
        setError('Task id is missing.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const response = await getApplicationByTask(taskId, controller.signal);
        setApp(unwrapApplication(response));
      } catch (err) {
        if (isAbortError(err)) return;

        console.error('[TaskDetailsPage] load error', err);
        setError(getServerMessage(err, 'Failed to load application details.'));
      } finally {
        setLoading(false);
      }
    }

    loadTask();

    return () => controller.abort();
  }, [taskId, reloadKey]);

  useEffect(
    () => () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    },
    []
  );

  const handleTabChange = useCallback((_, nextTab) => {
    setTab(nextTab);
    setVisitedTabs((current) =>
      current.includes(nextTab) ? current : [...current, nextTab]
    );
  }, []);

  const openItemPreview = useCallback((item) => {
    setCurrentItem(item);
    setItemOpen(true);
  }, []);

  const closeItemPreview = useCallback(() => {
    setItemOpen(false);
    setCurrentItem(null);
  }, []);
const normalizeColumnKey = (key = '') =>
  String(key)
    .replace(/[_\s-]/g, '')
    .toLowerCase();



const renderBenefitsCell = (item) => {
  const benefits = Array.isArray(item?.benefits)
    ? item.benefits
    : item?.benefits
      ? [item.benefits]
      : [];

  if (!benefits.length) return '—';

  return (
    <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
      {benefits.map((benefit) => (
        <Chip
          key={benefit}
          label={benefit}
          size="small"
          variant="outlined"
          sx={{
            height: 22,
            borderRadius: 1.5,
            fontSize: 11.5,
            fontWeight: 850,
            color: COLORS.uraBlue,
            borderColor: COLORS.border,
            bgcolor: COLORS.uraBlueSoft
          }}
        />
      ))}
    </Stack>
  );
};
  const handleAttachmentClick = useCallback(
    (attachment) => {
      if (!attachment?.fileContent) {
        showToast('No file content was returned for this attachment.', 'warning');
        return;
      }

      try {
        downloadBase64File(
          attachment.fileContent,
          attachment.fileName || 'attachment',
          getAttachmentMimeType(attachment)
        );
      } catch (err) {
        console.error('[TaskDetailsPage] attachment download failed', err);
        showToast('Attachment download failed. Please try again.', 'error');
      }
    },
    [showToast]
  );

  const downloadJSON = useCallback(() => {
    if (!app) return;

    const blob = new Blob([JSON.stringify(app, null, 2)], {
      type: 'application/json'
    });

    downloadBlob(blob, `${app.referenceNo || taskId || 'application'}.json`);
  }, [app, taskId]);

  const makePdf = useCallback(() => {
    if (!app) return;

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 12;

      let y = 14;

      const addFooter = () => {
        const pageCount = pdf.internal.getNumberOfPages();

        for (let page = 1; page <= pageCount; page += 1) {
          pdf.setPage(page);
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(8);
          pdf.setTextColor(90, 90, 90);
          pdf.text(
            `Uganda Revenue Authority · EACOP Verification · Page ${page} of ${pageCount}`,
            margin,
            pageHeight - 8
          );
        }
      };

      const ensureSpace = (needed = 28) => {
        if (y + needed > pageHeight - 18) {
          pdf.addPage();
          y = 14;
        }
      };

      const addHeading = (title) => {
        ensureSpace(18);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.setTextColor(0, 47, 99);
        pdf.text(title, margin, y);
        y += 5;
      };

      const addTable = (head, body, options = {}) => {
        ensureSpace(30);

        autoTable(pdf, {
          startY: y,
          margin: { left: margin, right: margin },
          head,
          body,
          theme: 'grid',
          styles: {
            fontSize: 8,
            cellPadding: 2,
            lineColor: [218, 222, 233],
            lineWidth: 0.1,
            overflow: 'linebreak'
          },
          headStyles: {
            fillColor: [0, 63, 125],
            textColor: [255, 255, 255],
            fontStyle: 'bold'
          },
          alternateRowStyles: {
            fillColor: [246, 248, 251]
          },
          ...options
        });

        y = pdf.lastAutoTable.finalY + 8;
      };

      pdf.addImage(URALogo, 'JPEG', margin, y - 3, 30, 15);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.setTextColor(0, 47, 99);
      pdf.text('EACOP Transaction Certificate Review', margin + 36, y + 4);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(94, 108, 132);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, margin + 36, y + 10);

      y += 20;
      pdf.setDrawColor(216, 222, 233);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 7;

      addHeading('Application Summary');
      addTable(
        [['Field', 'Value']],
        objectToPdfRows({
          taskId,
          referenceNo: app.referenceNo,
          status: app.status,
          purpose: app.applicationPurpose,
          createdOn: app.createdOn
        })
      );

      addHeading('Supplier Details');
      addTable([['Field', 'Value']], objectToPdfRows(app.supplierDetails));

      addHeading('Client Details');
      addTable([['Field', 'Value']], objectToPdfRows(app.clientDetails));

      addHeading('Contract Details');
      addTable([['Field', 'Value']], objectToPdfRows(app.contractDetails));

      addHeading('Transaction Metadata');
      addTable([['Field', 'Value']], objectToPdfRows(txMeta));

      if (txItems.length) {
        addHeading('Transaction Items');
        addTable(
          [['#', 'Description', 'HS Code', 'EFRIS Code', 'Quantity', 'Amount']],
          txItems.map((item, index) => [
            index + 1,
            item.description || '—',
            item.hsCode || '—',
            item.efrisCode || '—',
            item.quantity ?? '—',
            formatMoney(item.amount, item.currency)
          ]),
          {
            columnStyles: {
              1: { cellWidth: 58 },
              5: { halign: 'right' }
            }
          }
        );
      }

      addHeading('Attachments');
      addTable(
        [['#', 'File name', 'Type']],
        uniqueAttachments.length
          ? uniqueAttachments.map((attachment, index) => [
              index + 1,
              attachment.fileName || '—',
              attachment.fileType || attachment.mimeType || '—'
            ])
          : [['—', 'No attachments supplied', '—']]
      );

      if (remarksArray.length) {
        addHeading('Remarks');
        addTable(
          [['#', 'Author', 'Status', 'Message']],
          remarksArray.map((remark, index) => [
            index + 1,
            remark.author || remark.createdBy || '—',
            remark.applicationStatus || remark.status || '—',
            remark.message || remark.remarks || '—'
          ]),
          {
            columnStyles: {
              3: { cellWidth: 80 }
            }
          }
        );
      }

      addFooter();
      pdf.save(`${app.referenceNo || 'application-preview'}.pdf`);
    } catch (err) {
      console.error('[TaskDetailsPage] PDF generation failed', err);
      showToast('PDF generation failed. Please try again.', 'error');
    }
  }, [app, remarksArray, showToast, taskId, txItems, txMeta, uniqueAttachments]);

  const handleOpenDecision = useCallback(
    (type) => {
      setVerifyDlg({
        open: true,
        type
      });

      setRemarks('');
      setName(currentUser || '');
    },
    [currentUser]
  );

  const handleCloseDecision = useCallback(() => {
    if (submitting) return;

    setVerifyDlg({
      open: false,
      type: null
    });

    setRemarks('');
    setName('');
  }, [submitting]);

  const handleSubmitVerify = useCallback(
    async (approveDecision) => {
      const confirmed = Boolean(approveDecision);
      const cleanRemarks = trimmedRemarks;

      if (!confirmed && cleanRemarks.length < REJECT_MIN) {
        showToast(
          `Please provide a clear rejection reason of at least ${REJECT_MIN} characters.`,
          'warning'
        );
        return;
      }

      const newRemarkText =
        cleanRemarks || (confirmed ? 'Approved for onward URA processing.' : '');

      const finalRemarkText = name.trim()
        ? `${newRemarkText} – ${name.trim()}`
        : newRemarkText;

      const payload = {
        taskId,
        remarks: finalRemarkText,
        confirmed
      };

      devLog('[confirmApplication] payload', payload);

      setVerifyDlg({
        open: false,
        type: null
      });

      setSuccessType(confirmed ? 'approve' : 'reject');
      setSubmitting(true);

      try {
        const response = await confirmApplication(payload);
        const maybeUpdatedApp = unwrapApplication(response);
        const derivedStatus = confirmed ? 'CONFIRMED' : 'REJECTED';

        const newRemark = {
          message: finalRemarkText,
          author: currentUser,
          applicationStatus: derivedStatus,
          createdOn: new Date().toISOString()
        };

        setApp((previous) => {
          const merged =
            maybeUpdatedApp && typeof maybeUpdatedApp === 'object'
              ? { ...previous, ...maybeUpdatedApp }
              : previous;

          const existingRemarks = safeArray(merged?.remarks);

          return {
            ...merged,
            status: merged?.status || derivedStatus,
            remarks: [...existingRemarks, newRemark]
          };
        });

        setOpenSuccess(true);
        setSubmitting(false);

        showToast(
          confirmed
            ? `Approval submitted. The application has been forwarded to URA for processing.`
            : `Rejection submitted. The supplier will be notified with your remarks.`,
          'success'
        );

        successTimerRef.current = setTimeout(() => {
          setOpenSuccess(false);
          navigate(ROUTES.queue);
        }, SUCCESS_AUTO_CLOSE_MS);
      } catch (err) {
        console.error('[TaskDetailsPage] decision failed', err, payload);

        setOpenSuccess(false);
        setSubmitting(false);

        showToast(getServerMessage(err, 'Submission failed. Please try again.'), 'error');
      }
    },
    [currentUser, name, navigate, showToast, taskId, trimmedRemarks]
  );

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          bgcolor: COLORS.page,
          px: 2
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 3,
            border: `1px solid ${COLORS.border}`,
            maxWidth: 520,
            textAlign: 'center'
          }}
        >
          <InfoOutlinedIcon color="error" sx={{ fontSize: 42 }} />
          <Typography sx={{ mt: 1, color: COLORS.text, fontWeight: 950 }}>
            Application details could not be loaded
          </Typography>
          <Typography sx={{ mt: 0.75, color: COLORS.muted, fontSize: 13.5 }}>
            {error}
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            justifyContent="center"
            sx={{ mt: 2 }}
          >
            <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate(-1)}>
              Back
            </Button>
            <Button variant="contained" onClick={refreshTask} disableElevation>
              Retry
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  if (!app) {
    return null;
  }

  const supplier = app.supplierDetails ?? {};
  const client = app.clientDetails ?? {};
  const contract = app.contractDetails ?? {};
  const clientName = client.clientLegalName || client.clientName || 'Client';

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        bgcolor: COLORS.page,
        overflow: 'hidden'
      }}
    >
      <Box
        component="img"
        src={pipelineBg}
        alt=""
        sx={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.045,
          pointerEvents: 'none'
        }}
      />

      <Box
        sx={{
          position: 'relative',
          p: { xs: 1.5, md: 3 },
          maxWidth: 1440,
          mx: 'auto'
        }}
      >
        <Paper
          elevation={0}
          sx={{
            mb: 2,
            p: { xs: 1.5, md: 2 },
            borderRadius: 3,
            border: `1px solid ${COLORS.border}`,
            bgcolor: COLORS.card
          }}
        >
          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', lg: 'center' }}
          >
            <Stack direction="row" spacing={1.25} alignItems="flex-start">
              <CircleIconButton onClick={() => navigate(-1)} aria-label="Go back">
                <ArrowBack />
              </CircleIconButton>

              <Box>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Typography
                    component="h1"
                    sx={{
                      color: COLORS.text,
                      fontSize: { xs: 18, md: 22 },
                      fontWeight: 950,
                      letterSpacing: -0.3
                    }}
                  >
                    EACOP application review
                  </Typography>

                  <Chip
                    icon={statusMeta.icon}
                    label={statusMeta.label}
                    color={statusMeta.color}
                    size="small"
                    variant="outlined"
                    sx={{
                      fontWeight: 900,
                      bgcolor: statusMeta.soft
                    }}
                  />
                </Stack>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={{ xs: 0.25, sm: 1.2 }}
                  sx={{ mt: 0.5 }}
                  divider={
                    <Box
                      component="span"
                      sx={{
                        display: { xs: 'none', sm: 'block' },
                        color: COLORS.border
                      }}
                    >
                      |
                    </Box>
                  }
                >
                  <Typography sx={{ color: COLORS.muted, fontSize: 13 }}>
                    Ref: <strong>{app.referenceNo || '—'}</strong>
                  </Typography>
                
                  <Tooltip title={created.title || ''} arrow>
                    <Typography sx={{ color: COLORS.muted, fontSize: 13 }}>
                      Created: <strong>{created.primary}</strong>
                    </Typography>
                  </Tooltip>
                </Stack>
              </Box>
            </Stack>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              alignItems={{ xs: 'stretch', sm: 'center' }}
            >
              {/* <Button
                variant="outlined"
                startIcon={<JsonIcon />}
                onClick={downloadJSON}
                sx={{ fontWeight: 850 }}
              >
                JSON
              </Button> */}

              <Button
                variant="outlined"
                startIcon={<PictureAsPdfIcon />}
                onClick={makePdf}
                sx={{ fontWeight: 850 }}
              >
                PDF
              </Button>

              <Button
                variant="outlined"
                color="error"
                startIcon={<RejectIcon />}
                onClick={() => handleOpenDecision('reject')}
                disabled={submitting}
                sx={{ fontWeight: 900 }}
              >
                Reject
              </Button>

              <Button
                variant="contained"
                startIcon={<ApproveIcon />}
                onClick={() => handleOpenDecision('approve')}
                disabled={submitting}
                disableElevation
                sx={{
                  fontWeight: 950,
                  bgcolor: COLORS.uraBlue,
                  '&:hover': {
                    bgcolor: COLORS.uraBlueDark
                  }
                }}
              >
                Approve
              </Button>
            </Stack>
          </Stack>

          {!allTabsVisited ? (
            <Alert
              severity="info"
              icon={<InfoOutlinedIcon />}
              sx={{
                mt: 2,
                border: `1px solid ${COLORS.uraBlueSoft}`,
                bgcolor: alpha(COLORS.uraBlueSoft, 0.65)
              }}
            >
              Review all sections before making a decision. This improves audit readiness and reduces missed information.
            </Alert>
          ) : null}
        </Paper>

        <Grid container spacing={2}>
          <Grid item xs={12} md={3.1}>
            <Stack spacing={2}>
              <SectionCard
                title="Decision context"
                subtitle="Front door for this application"
                icon={<InfoOutlinedIcon fontSize="small" />}
              >
                <Stack spacing={1}>
                  <DetailPair label="Reference no" value={app.referenceNo} sm={12} />
                  <DetailPair
                    label="Purpose"
                    value={formatEnumReadable(app.applicationPurpose)}
                    sm={12}
                  />
                  <DetailPair label="Client" value={clientName} sm={12} />
                  <DetailPair
                    label="Supplier"
                    value={supplier.legalName || supplier.supplierLegalName}
                    sm={12}
                  />
                  <DetailPair
                    label="Contract no"
                    value={contract.number || contract.contractNo}
                    sm={12}
                  />
                </Stack>
              </SectionCard>

              <SectionCard
                title="Review checklist"
                subtitle="Focused navigation"
                icon={<TimelineIcon fontSize="small" />}
              >
                <Stack spacing={1}>
                  {SECTION_TABS.map((section, index) => {
                    const visited = visitedTabs.includes(index);
                    const active = tab === index;

                    return (
                      <Button
                        key={section.label}
                        variant={active ? 'contained' : 'outlined'}
                        color={visited ? 'primary' : 'inherit'}
                        onClick={() => handleTabChange(null, index)}
                        disableElevation
                        sx={{
                          justifyContent: 'flex-start',
                          textAlign: 'left',
                          borderRadius: 2,
                          py: 1,
                          bgcolor: active ? COLORS.uraBlue : '#FFFFFF',
                          '&:hover': {
                            bgcolor: active ? COLORS.uraBlueDark : COLORS.uraBlueSoft
                          }
                        }}
                      >
                        <Box>
                          <Typography sx={{ fontWeight: 950, fontSize: 13 }}>
                            {section.label}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: 11.5,
                              color: active ? '#FFFFFF' : COLORS.muted
                            }}
                          >
                            {section.helper}
                          </Typography>
                        </Box>
                      </Button>
                    );
                  })}
                </Stack>
              </SectionCard>
            </Stack>
          </Grid>

          <Grid item xs={12} md={8.9}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 3,
                border: `1px solid ${COLORS.border}`,
                overflow: 'hidden',
                bgcolor: COLORS.card
              }}
            >
              <Tabs
                value={tab}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  px: 1,
                  borderBottom: `1px solid ${COLORS.border}`,
                  bgcolor: '#FFFFFF',
                  '& .MuiTab-root': {
                    minHeight: 56,
                    fontWeight: 900,
                    textTransform: 'none'
                  }
                }}
              >
                {SECTION_TABS.map((section, index) => (
                  <Tab
                    key={section.label}
                    label={
                      <Stack direction="row" spacing={0.8} alignItems="center">
                        <span>{section.shortLabel}</span>
                        {visitedTabs.includes(index) ? (
                          <ApproveIcon sx={{ fontSize: 16, color: 'success.main' }} />
                        ) : null}
                      </Stack>
                    }
                  />
                ))}
              </Tabs>

              <Box sx={{ p: { xs: 1.5, md: 2 } }}>
               {tab === 0 && (
  <Grid container spacing={1.5}>
    <Grid item xs={12} lg={6}>
      <SectionCard
        title="Supplier details"
        subtitle="Entity submitting or supplying"
        icon={<BusinessIcon fontSize="small" />}
      >
        <Grid container spacing={0.75}>
          <DetailPair label="Legal name" value={supplier.legalName} xs={12} sm={8} />
          <DetailPair label="TIN" value={supplier.tin} xs={12} sm={4} />

          <DetailPair
            label="Country"
            value={supplier.countryOfIncorporation}
            xs={12}
            sm={4}
          />

          <DetailPair
            label="Mobile / Email"
            value={
              [supplier.mobileNumber, supplier.email || supplier.emailAddress]
                .filter(Boolean)
                .join(' / ') || '—'
            }
            xs={12}
            sm={8}
          />
        </Grid>
      </SectionCard>
    </Grid>

    <Grid item xs={12} lg={6}>
      <SectionCard
        title="Client details"
        subtitle="Contracting party"
        icon={<GroupIcon fontSize="small" />}
      >
        <Grid container spacing={0.75}>
          <DetailPair
            label="Client name"
            value={client.clientLegalName}
            xs={12}
            sm={8}
          />

          <DetailPair label="Client TIN" value={client.clientTIN} xs={12} sm={4} />

          <DetailPair
            label="Contact"
            value={
              [
                client.clientMobileNumber || client.phoneNumber,
                client.clientEmailAddress
              ]
                .filter(Boolean)
                .join(' / ') || '—'
            }
            xs={12}
            sm={8}
          />

         

        
        </Grid>
      </SectionCard>
    </Grid>

    <Grid item xs={12}>
      <SectionCard
        title="Contract details"
        //subtitle="Contract classification, period and value"
        icon={<DescriptionIcon fontSize="small" />}
      >
        <Grid container spacing={0.75}>
          <DetailPair label="Contract no" value={contract.number} xs={12} sm={3} />

          <DetailPair
            label="Contract value"
            value={formatMoney(contract.value, contract.currency)}
            xs={12}
            sm={3}
          />

          <DetailPair
            label="Contract period"
            value={
              [contract.startDate, contract.endDate]
                .filter(Boolean)
                .join(' → ') || '—'
            }
            xs={12}
            sm={6}
          />

          <DetailPair
            label="Description"
            value={contract.description}
            xs={12}
            sm={12}
          />
        </Grid>
      </SectionCard>
    </Grid>

    <Grid item xs={12}>
      <SectionCard
        title="Transaction metadata"
       // subtitle="Review context before line items"
        icon={<TimelineIcon fontSize="small" />}
      >
  <Grid container spacing={0.75}>
  {Object.entries(txMeta).length ? (
    (() => {
      const isEmptyValue = (value) =>
        value === null || value === undefined || value === '';

      const pickValue = (...keys) => {
        for (const key of keys) {
          if (!isEmptyValue(txMeta?.[key])) {
            return txMeta[key];
          }
        }
        return '';
      };

      const countryOfUsage = pickValue(
        'countryOfUsage',
        'countryOfUse',
        'usageCountry'
      );

      const countryOfPerformance = pickValue(
        'countryOfPerformance',
        'performanceCountry',
        'countryWherePerformed',
        'placeOfPerformanceCountry'
      );

      const usageAndPerformanceValue = [
        countryOfUsage &&
          `Usage: ${renderDisplayValue('countryOfUsage', countryOfUsage)}`,
        countryOfPerformance &&
          `Performance: ${renderDisplayValue(
            'countryOfPerformance',
            countryOfPerformance
          )}`
      ]
        .filter(Boolean)
        .join(' · ');

      const hiddenMetadataKeys = new Set([
        'countryOfUsage',
        'countryOfUse',
        'usageCountry',
        'countryOfPerformance',
        'performanceCountry',
        'countryWherePerformed',
        'placeOfPerformanceCountry',
        'isFirstTimeImport',
        'firstTimeImport',
        'isFirstImport'
      ]);

      const displayEntries = [
        ...(usageAndPerformanceValue
          ? [['usageAndPerformanceCountries', usageAndPerformanceValue]]
          : []),

        ...Object.entries(txMeta).filter(
          ([key, value]) =>
            !hiddenMetadataKeys.has(key) &&
            !isEmptyValue(value)
        )
      ];

      return displayEntries.length ? (
        displayEntries.map(([key, value]) => {
          const normalizedKey = String(key).toLowerCase();

          const isLongTextField =
            normalizedKey.includes('description') ||
            normalizedKey.includes('remark') ||
            normalizedKey.includes('comment') ||
            normalizedKey.includes('narration') ||
            normalizedKey.includes('justification') ||
            normalizedKey.includes('reason');

          return (
            <DetailPair
              key={key}
              label={
                key === 'usageAndPerformanceCountries'
                  ? 'Country of usage / performance'
                  : toTitleLabel(key)
              }
              value={
                key === 'usageAndPerformanceCountries'
                  ? value
                  : renderDisplayValue(key, value)
              }
              xs={12}
              sm={isLongTextField ? 12 : 4}
              md={isLongTextField ? 12 : 4}
            />
          );
        })
      ) : (
        <DetailPair
          label="Transaction details"
          value="No transaction metadata was supplied."
          xs={12}
          sm={12}
        />
      );
    })()
  ) : (
    <DetailPair
      label="Transaction details"
      value="No transaction metadata was supplied."
      xs={12}
      sm={12}
    />
  )}
</Grid>
      </SectionCard>
    </Grid>
  </Grid>
)}
{tab === 1 && (
  <SectionCard
    title="Transaction items"
    subtitle="Classified line items and declared values"
    icon={<TimelineIcon fontSize="small" />}
  >
    <TableContainer
      sx={{
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
        maxHeight: 'calc(100vh - 320px)',
        overflow: 'auto'
      }}
    >
      <Table size="small" stickyHeader aria-label="Transaction items">
        <TableHead>
          <TableRow>
            <TableCell
              sx={{
                bgcolor: COLORS.uraBlueSoft,
                fontWeight: 950,
                color: COLORS.uraBlue,
                width: 48
              }}
            >
              #
            </TableCell>

            {visibleTableColumns.map((column) => (
              <TableCell
                key={column.key}
                align={['unitPrice', 'quantity', 'amount'].includes(column.key) ? 'right' : 'left'}
                sx={{
                  bgcolor: COLORS.uraBlueSoft,
                  fontWeight: 950,
                  color: COLORS.uraBlue,
                  whiteSpace: 'nowrap',
                  minWidth:
                    column.key === 'benefits'
                      ? 180
                      : ['unitPrice', 'quantity', 'amount'].includes(column.key)
                        ? 120
                        : 140
                }}
              >
                {column.key === 'benefits' ? 'Benefit' : column.label}
              </TableCell>
            ))}

            <TableCell
              align="right"
              sx={{
                bgcolor: COLORS.uraBlueSoft,
                fontWeight: 950,
                color: COLORS.uraBlue,
                width: 96
              }}
            >
              Action
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {!txItems.length ? (
            <TableRow>
              <TableCell
                colSpan={visibleTableColumns.length + 2}
                align="center"
                sx={{ py: 5 }}
              >
                <InfoOutlinedIcon color="disabled" />
                <Typography sx={{ mt: 1, color: COLORS.muted }}>
                  No transaction items were supplied.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            txItems.map((item, index) => (
              <TableRow
                key={item.instanceId || item.efrisCode || `${item.productType}-${index}`}
                hover
                sx={{
                  '& td': {
                    borderBottom: `1px solid ${COLORS.border}`,
                    verticalAlign: 'top'
                  }
                }}
              >
                <TableCell sx={{ fontWeight: 900, color: COLORS.uraBlue }}>
                  {index + 1}
                </TableCell>

                {visibleTableColumns.map((column) => {
                  const isNumericColumn = ['unitPrice', 'quantity', 'amount'].includes(column.key);

                  return (
                    <TableCell
                      key={column.key}
                      align={isNumericColumn ? 'right' : 'left'}
                      sx={{
                        maxWidth: column.key === 'benefits' ? 220 : 170,
                        whiteSpace: column.key === 'benefits' ? 'normal' : 'nowrap',
                        wordBreak: 'break-word',
                        fontWeight: isNumericColumn ? 850 : 650
                      }}
                    >
                      {column.key === 'benefits'
                        ? renderBenefitsCell(item)
                        : renderDisplayValue(column.key, item[column.key], item)}
                    </TableCell>
                  );
                })}

                <TableCell align="right">
                  <Tooltip title="Preview full item details" arrow>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<VisibilityIcon />}
                      onClick={() => openItemPreview(item)}
                      sx={{
                        fontWeight: 850,
                        borderRadius: 2,
                        textTransform: 'none',
                        minWidth: 78
                      }}
                    >
                      View
                    </Button>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  </SectionCard>
)}

                {tab === 2 && (
                  <SectionCard
                    title="Attachments"
                    subtitle="Evidence and supporting documents"
                    icon={<AttachFileIcon fontSize="small" />}
                  >
                    {!uniqueAttachments.length ? (
                      <Box
                        sx={{
                          py: 6,
                          textAlign: 'center',
                          border: `1px dashed ${COLORS.border}`,
                          borderRadius: 3,
                          bgcolor: COLORS.page
                        }}
                      >
                        <InsertDriveFileIcon sx={{ fontSize: 42, color: COLORS.muted }} />
                        <Typography sx={{ mt: 1, color: COLORS.text, fontWeight: 900 }}>
                          No attachments supplied
                        </Typography>
                        <Typography sx={{ color: COLORS.muted, fontSize: 13 }}>
                          Supporting files will appear here when provided by the applicant.
                        </Typography>
                      </Box>
                    ) : (
                      <Grid container spacing={1.2}>
                        {uniqueAttachments.map((attachment, index) => (
                          <Grid
                            item
                            xs={12}
                            md={6}
                            key={
                              attachment.id ||
                              attachment.attachmentId ||
                              attachment.fileName ||
                              index
                            }
                          >
                            <Paper
                              elevation={0}
                              sx={{
                                p: 1.5,
                                borderRadius: 2,
                                border: `1px solid ${COLORS.border}`,
                                bgcolor: '#FFFFFF'
                              }}
                            >
                              <Stack
                                direction="row"
                                spacing={1.25}
                                justifyContent="space-between"
                                alignItems="center"
                              >
                                <Stack
                                  direction="row"
                                  spacing={1}
                                  alignItems="center"
                                  sx={{ minWidth: 0 }}
                                >
                                  <Box
                                    sx={{
                                      width: 36,
                                      height: 36,
                                      borderRadius: 2,
                                      display: 'grid',
                                      placeItems: 'center',
                                      bgcolor: COLORS.uraBlueSoft,
                                      color: COLORS.uraBlue
                                    }}
                                  >
                                    <InsertDriveFileIcon fontSize="small" />
                                  </Box>

                                  <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                      sx={{
                                        color: COLORS.text,
                                        fontWeight: 900,
                                        fontSize: 13.5,
                                        overflow: 'hidden',
                                        whiteSpace: 'nowrap',
                                        textOverflow: 'ellipsis'
                                      }}
                                      title={attachment.fileName}
                                    >
                                      {attachment.fileName || `Attachment ${index + 1}`}
                                    </Typography>

                                    <Typography sx={{ color: COLORS.muted, fontSize: 12 }}>
                                      {attachment.fileType ||
                                        attachment.mimeType ||
                                        'Document'}
                                    </Typography>
                                  </Box>
                                </Stack>

                                <Tooltip title="Download attachment" arrow>
                                  <IconButton
                                    color="primary"
                                    onClick={() => handleAttachmentClick(attachment)}
                                  >
                                    <DownloadIcon />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            </Paper>
                          </Grid>
                        ))}
                      </Grid>
                    )}
                  </SectionCard>
                )}

                {tab === 3 && (
                  <SectionCard
                    title="Remarks and audit trail"
                    subtitle="Review comments and workflow history"
                    icon={<ChatBubbleOutlineIcon fontSize="small" />}
                  >
                    {!remarksArray.length ? (
                      <Box
                        sx={{
                          py: 6,
                          textAlign: 'center',
                          border: `1px dashed ${COLORS.border}`,
                          borderRadius: 3,
                          bgcolor: COLORS.page
                        }}
                      >
                        <ChatBubbleOutlineIcon sx={{ fontSize: 42, color: COLORS.muted }} />
                        <Typography sx={{ mt: 1, color: COLORS.text, fontWeight: 900 }}>
                          No remarks yet
                        </Typography>
                        <Typography sx={{ color: COLORS.muted, fontSize: 13 }}>
                          Approval or rejection comments will be recorded here.
                        </Typography>
                      </Box>
                    ) : (
                      <Timeline
                        sx={{
                          p: 0,
                          m: 0,
                          [`& .MuiTimelineItem-root:before`]: {
                            flex: 0,
                            padding: 0
                          }
                        }}
                      >
                        {remarksArray.map((remark, index) => {
                          const remarkDate = formatDateTime(remark.createdOn);
                          const meta = getStatusMeta(
                            remark.applicationStatus || remark.status
                          );

                          return (
                            <TimelineItem key={`${remark.createdOn}-${index}`}>
                              <TimelineSeparator>
                                <TimelineDot color={meta.color}>{meta.icon}</TimelineDot>
                                {index < remarksArray.length - 1 ? (
                                  <TimelineConnector />
                                ) : null}
                              </TimelineSeparator>

                              <TimelineContent sx={{ pb: 2 }}>
                                <Paper
                                  elevation={0}
                                  sx={{
                                    p: 1.5,
                                    borderRadius: 2,
                                    border: `1px solid ${COLORS.border}`,
                                    bgcolor: '#FFFFFF'
                                  }}
                                >
                                  <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    spacing={0.5}
                                    justifyContent="space-between"
                                  >
                                    <Typography
                                      sx={{
                                        color: COLORS.text,
                                        fontWeight: 950,
                                        fontSize: 13.5
                                      }}
                                    >
                                      {remark.author || remark.createdBy || 'Unknown user'}
                                    </Typography>

                                    <Typography sx={{ color: COLORS.muted, fontSize: 12 }}>
                                      {remarkDate.primary}
                                    </Typography>
                                  </Stack>

                                  <Chip
                                    size="small"
                                    label={meta.label}
                                    color={meta.color}
                                    variant="outlined"
                                    sx={{ mt: 0.75, fontWeight: 850 }}
                                  />

                                  <Typography
                                    sx={{
                                      mt: 1,
                                      color: COLORS.text,
                                      fontSize: 13.5,
                                      whiteSpace: 'pre-wrap'
                                    }}
                                  >
                                    {remark.message || remark.remarks || '—'}
                                  </Typography>
                                </Paper>
                              </TimelineContent>
                            </TimelineItem>
                          );
                        })}
                      </Timeline>
                    )}
                  </SectionCard>
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      <Modal
        open={itemOpen}
        onClose={closeItemPreview}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 180
          }
        }}
      >
        <SafeModalShell ref={previewRef}>
          <Box
            sx={{
              px: 2,
              py: 1.5,
              borderBottom: `1px solid ${COLORS.border}`,
              bgcolor: COLORS.uraBlueSoft
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography sx={{ color: COLORS.text, fontWeight: 950 }}>
                  Transaction item preview
                </Typography>
                <Typography sx={{ color: COLORS.muted, fontSize: 12.5 }}>
                  Focused view of the selected item.
                </Typography>
              </Box>

              <IconButton onClick={closeItemPreview} aria-label="Close item preview">
                <CloseIcon />
              </IconButton>
            </Stack>
          </Box>

          <Box sx={{ p: 2 }}>
            <Grid container spacing={1}>
              {itemAmount ? (
                <DetailPair label="Amount" value={itemAmount} sm={6} />
              ) : null}

              {itemUnitPrice ? (
                <DetailPair label="Unit price" value={itemUnitPrice} sm={6} />
              ) : null}

              {currentItemEntries.map(([key, value]) => (
                <DetailPair
                  key={key}
                  label={toTitleLabel(key)}
                  value={renderDisplayValue(key, value, currentItem)}
                  sm={key === 'description' ? 12 : 6}
                />
              ))}
            </Grid>
          </Box>
        </SafeModalShell>
      </Modal>

      <Dialog
        open={verifyDlg.open}
        onClose={handleCloseDecision}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                bgcolor: isReject ? COLORS.errorSoft : COLORS.successSoft,
                color: isReject ? 'error.main' : 'success.main'
              }}
            >
              {isReject ? <RejectIcon /> : <ApproveIcon />}
            </Box>

            <Box>
              <Typography sx={{ fontWeight: 950, color: COLORS.text }}>
                {isReject ? 'Reject application' : 'Approve application'}
              </Typography>
              <Typography sx={{ color: COLORS.muted, fontSize: 12.5 }}>
                Ref: {app.referenceNo || '—'}
              </Typography>
            </Box>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <DialogContentText sx={{ color: COLORS.muted, fontSize: 13.5, mb: 2 }}>
            {isReject
              ? 'Provide a clear rejection reason. The reason becomes part of the official audit trail and may be shared with the supplier.'
              : 'Confirm that you have reviewed the application details, transaction items, attachments, and remarks before forwarding the application for URA processing.'}
          </DialogContentText>

          <Stack spacing={1.5}>
            <TextField
              label={isReject ? 'Rejection reason' : 'Approval remarks'}
              value={remarks}
              onChange={(event) => {
                const next = event.target.value.slice(0, DESC_LIMIT);
                setRemarks(next);
              }}
              multiline
              minRows={4}
              fullWidth
              required={isReject}
              error={isReject && trimmedRemarks.length > 0 && !rejectValid}
              helperText={
                isReject
                  ? `${trimmedRemarks.length}/${DESC_LIMIT} characters. Minimum ${REJECT_MIN} required.`
                  : `${trimmedRemarks.length}/${DESC_LIMIT} characters. Optional.`
              }
            />

            <TextField
              label="Officer name / username"
              value={name}
              onChange={(event) => setName(event.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseDecision} disabled={submitting}>
            Cancel
          </Button>

          <Button
            variant="contained"
            color={isReject ? 'error' : 'primary'}
            onClick={() => handleSubmitVerify(!isReject)}
            disabled={submitting || !canSubmitDecision}
            startIcon={
              submitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : isReject ? (
                <RejectIcon />
              ) : (
                <ApproveIcon />
              )
            }
            disableElevation
          >
            {submitting
              ? 'Submitting'
              : isReject
                ? 'Submit rejection'
                : 'Submit approval'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openSuccess || submitting}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden'
          }
        }}
      >
        {submitting ? <LinearProgress /> : null}

        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <Box
            sx={{
              mx: 'auto',
              mb: 1.5,
              width: 56,
              height: 56,
              borderRadius: 999,
              display: 'grid',
              placeItems: 'center',
              bgcolor: submitting ? COLORS.uraBlueSoft : successMeta.soft,
              color: submitting ? COLORS.uraBlue : successMeta.color,
              '& svg': {
                fontSize: 34
              }
            }}
          >
            {submitting ? <HourglassEmptyIcon /> : successMeta.icon}
          </Box>

          <Typography sx={{ color: COLORS.text, fontWeight: 950, fontSize: 19 }}>
            {submitting ? 'Submitting to URA…' : successMeta.title}
          </Typography>

          <Typography sx={{ mt: 0.75, color: COLORS.muted, fontSize: 13.5 }}>
            {submitting
              ? 'Please do not close this window while the decision is being recorded.'
              : successMeta.message}
          </Typography>

          {!submitting ? (
            <Chip
              label={successMeta.label}
              sx={{
                mt: 2,
                fontWeight: 950,
                bgcolor: successMeta.soft,
                color: successMeta.color
              }}
            />
          ) : null}
        </DialogContent>

        {!submitting ? (
          <DialogActions sx={{ px: 2, pb: 2, justifyContent: 'center' }}>
            <Button variant="contained" onClick={goToList} disableElevation>
              Return to queue
            </Button>
          </DialogActions>
        ) : null}
      </Dialog>

      <Snackbar
        open={snack.show}
        autoHideDuration={5000}
        onClose={() => setSnack((current) => ({ ...current, show: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snack.type}
          variant="filled"
          onClose={() => setSnack((current) => ({ ...current, show: false }))}
          sx={{ width: '100%' }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default memo(TaskDetailsPage);
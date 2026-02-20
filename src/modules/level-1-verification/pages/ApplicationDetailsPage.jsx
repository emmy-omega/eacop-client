import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
    Box,
    Typography,
    Paper,
    CircularProgress,
    Button,
    Tabs,
    Tab,
    Grid,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,Snackbar,
    Tooltip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,Stack,
    DialogActions,
    Divider,
    TextField,
     keyframes,
    Alert,
    Chip
} from '@mui/material';
import { Alert as MuiAlert } from '@mui/material';
import { alpha, useTheme,styled,useMediaQuery} from '@mui/material';

import downloadBase64 from 'utils/fileDownload';
import useAuth from 'hooks/useAuth';

import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import {
    ArrowBack,
    Download as DownloadIcon,
    InfoOutlined as InfoIcon,
    Visibility as VisibilityIcon,
    CheckCircle as ApproveIcon,
    Close as CloseIcon,
    Cancel as RejectIcon,
    Description as ContractIcon,
    Timeline as TimelineIcon,
    AttachFile as AttachFileIcon
} from '@mui/icons-material';
import Slide from '@mui/material/Slide';


import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import DescriptionIcon from '@mui/icons-material/Description';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import { LinearProgress } from '@mui/material';
import { getApplicationByRef,getApplicationByTask  } from '../VerificationApis';
import  {verifyContractorFinal}  from '../VerificationApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineMap from 'assets/images/eacop_client_background_image.png';


const labelise = k => k.replace(/([A-Z])/g, ' $1').toUpperCase();
const labelises = (str = '') => {
    if (str === 'efrisCode') return 'EFRIS/HS CODE';
    if (str === 'hsCode') return 'EFRIS/HS DESCRIPTION';
    if (str === 'description') return 'USER DESCRIPTION';
    return str
        .replace(/([A-Z])/g, ' $1')
        .replace(/[_\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();
};
function formatEnumReadable(str = '') {
    return str.replace(/_/g, ' ').toUpperCase();
}
const HIDDEN_FIELDS = [
    'instanceId',
    'internalId',
    'reviews',
    'customsDuty',
   
    'amount'
];
const FIELD_LABELS = {
    efrisCode:     'EFRIS CODE',
    hsCode:        'CODE DESCRIPTION',
    description:   'USER DESCRIPTION',
    amount:        'AMOUNT',
    entryNumber:   'MODE OF IMPORTATION',
    measureUnit:   'MEASURE UNIT',
    unitPrice:     'UNIT PRICE',
    productType:   'PRODUCT TYPE',
 
  };
  
  const HIDDEN_TX_FIELDS = [
    'instanceId',
    'customsDuty',
     'currency',
   
    
  
  ];
const URA_COLORS = {
    yellow:   '#F6E94F',
    blueDark: '#002F6C',
    blue:     '#1E4F91',
    blueMid:  '#2E6ACB',
    blueLight:'#7EC8F1'
  };
  
  const glassGradient = `linear-gradient(115deg,
    ${URA_COLORS.blueDark} 0%,
    ${URA_COLORS.blue} 32%,
    ${URA_COLORS.blueMid} 68%,
    ${URA_COLORS.yellow} 130%)`;
const fmt = v =>
    v == null
        ? '—'
        : Array.isArray(v)
            ? `${v.length} item${v.length === 1 ? '' : 's'}`
            : typeof v === 'object'
                ? JSON.stringify(v)
                : v.toString();


const formatNumber = v => {
    if (v == null || v === '') return '—';
    const n = typeof v === 'number' ? v : Number(v);
    return Number.isNaN(n) ? fmt(v) : n.toLocaleString();
};
const DisplayPair = ({ label, value, full = false }) => (
    <Grid item xs={12} sm={full ? 12 : 6}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', fontWeight: 500 }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        fontWeight={700}
        sx={{ color: 'primary.main', wordBreak: 'break-word' }}
      >
        {value ?? '—'}
      </Typography>
    </Grid>
  );

function SmartLines({ k, v }) {
    if (v == null || v === '') return null;
    return (
        <Box sx={{
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            py: 0.2
        }}>
            <Typography
                variant="body2"
                fontWeight={700}
                sx={{ color: 'text.secondary', minWidth: 160, letterSpacing: 0.4, fontSize: 14 }}
            >
                {formatKeyLabel(k)}:
            </Typography>
            <Typography
                variant="body2"
                fontWeight={600}
                sx={{ letterSpacing: 0.3, color: 'primary.main', fontSize: 14, wordBreak: 'break-word' }}
            >
                {typeof v === 'string' ? v.toUpperCase() : v}
            </Typography>
        </Box>
    );
}


const unwrapApplication = (payload) => {
  const p = payload?.data ?? payload;
  if (!p) return null;
  return p.application ?? p.data?.application ?? p.data ?? p;
};



const dismissReviewNotice = () => {
  setShowReviewNotice(false);
  localStorage.setItem(REVIEW_NOTICE_KEY, 'true');
};

const REVIEW_NOTICE_KEY = 'eacop.hideReviewNotice';
const REJECT_MIN = 10;
const DESC_LIMIT = 200;
const SUCCESS_AUTO_CLOSE_MS = 15000;



const SmartLine = ({ k, v }) => (
    <Grid container sx={{ mb: 1 }}>
        <Grid item xs={5} sm={4}>
            <Typography variant="body2" color="text.secondary">
                {labelise(k)}
            </Typography>
        </Grid>
        <Grid item xs={7} sm={8}>
            <Typography variant="body2" fontWeight={500} sx={{ wordBreak: 'break-word' }}>
                {k.toLowerCase() === 'amount' ? formatNumber(v) : fmt(v)}
            </Typography>
        </Grid>
    </Grid>
);
const formatKeyLabel = (str = '') =>
    str.replace(/([A-Z])/g, ' $1')
        .replace(/[_\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();
const IconButtonCircle = styled(IconButton)(({ theme }) => ({
    background: theme.palette.background.paper,
    boxShadow: theme.shadows[2],
    '&:hover': {
        background: theme.palette.grey[100],
    },
}));

const Pane = ({ title, icon, children }) => (
    <Paper
        elevation={0}
        sx={{
            p: 3,
            position: 'relative',
            border: '1px solid',
            borderColor: 'grey.200',
            borderRadius: 2,
            backgroundColor: alpha('#fff', 0.9),
            backgroundImage:
                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)',
            mb: 3
        }}
    >
        <Box
            sx={{
                position: 'absolute',
                top: -12,
                left: 20,
                display: 'flex',
                alignItems: 'center',
                bgcolor: '#fff',
                px: 1
            }}
        >
            {icon && <Box sx={{ mr: 0.5, color: 'primary.main' }}>{icon}</Box>}
            <Typography variant="subtitle2" fontWeight={700} color="primary.main" letterSpacing={0.2}>
                {title}
            </Typography>
        </Box>
        {children}
    </Paper>
);
const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
  });
  
  // Animations
  const popIn = keyframes`
    0% { transform: scale(.9); opacity: .6; }
    60% { transform: scale(1.05); opacity: 1; }
    100% { transform: scale(1); }
  `;
  
  const pulseBar = keyframes`
    0% { opacity: .8; transform: scaleX(.98); }
    50% { opacity: 1; transform: scaleX(1); }
    100% { opacity: .8; transform: scaleX(.98); }
  `;
  
  const GlassPaperSx = (theme, proceedBusy, successType) => ({
    width: { xs: '92vw', sm: 420 },
    borderRadius: 3,
    borderTop: '6px solid',
    borderColor: proceedBusy
      ? 'primary.main'
      : successType === 'approve'
      ? 'success.main'
      : 'error.main',
    p: { xs: 2, sm: 3 },
    textAlign: 'center',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    background: alpha(theme.palette.background.paper, 0.85),
    border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
    boxShadow: '0 18px 60px rgba(0,0,0,.25)'
  });

export default function ApplicationDetailsPage() {
  const { user } = useAuth?.() ?? {};
  const currentUser = user?.username || user?.id || '';

  const { appId } = useParams();
  const nav = useNavigate();

  // ✅ must come BEFORE you use navState
  const location = useLocation();
  const navState = location?.state || {};

  const theme = useTheme();
  const previewRef = useRef(null);

  // Accept both shapes:
  // - state is the whole row (your current navigation)
  // - or state = { taskId, application, task }
  const seededApp = navState?.application ?? null;
  const seededTask = navState?.task ?? navState ?? {};

  const [task, setTask] = useState(() => ({
    id: seededTask?.id ?? navState?.taskId ?? seededApp?.taskId ?? seededApp?.workflowTaskId ?? '',
    name: seededTask?.name ?? seededTask?.taskName ?? seededApp?.taskName ?? '',
    description: seededTask?.description ?? seededTask?.taskDescription ?? seededApp?.taskDescription ?? '',
    owner: seededTask?.owner ?? seededTask?.taskOwner ?? seededApp?.taskOwner ?? '',
  }));

  const [app, setApp] = useState(() => seededApp);
  const [loading, setLoading] = useState(() => !seededApp);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // ... keep the rest of your state hooks (tab, dialogs, snack, etc.)

    const [tab, setTab] = useState(0);
    const [visited, setVisited] = useState([true, false, false, false]);
    const [itemOpen, setItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [verifyOpen, setVerifyOpen] = useState({ type: null });
    const [remarks, setRemarks] = useState('');
    const [name, setName] = useState('');
    const [verifying, setVerifying] = useState(false);
    const [proceedBusy, setProceedBusy] = useState(false);
      const [showReviewNotice, setShowReviewNotice] = useState(() =>
          localStorage.getItem(REVIEW_NOTICE_KEY) !== 'true'
        );
        const dismissReviewNotice = () => {
          setShowReviewNotice(false);
          localStorage.setItem(REVIEW_NOTICE_KEY, 'true');
        };
    const [snack, setSnack] = useState({
      open: false,
      message: '',
      severity: 'info',
      autoHideDuration: 4000
    });
  // Inside your component, before the JSX:
const isApprove = verifyOpen.type === 'approve';
const isReject = verifyOpen.type === 'reject';
const primaryColor = isApprove ? 'success' : 'error';
const title2 = isApprove ? 'Confirm Approval' : 'Confirm Rejection';
const actionLabel = isApprove ? 'Approve Application' : 'Reject Application';

    const toast = (message, severity = 'info', autoHideDuration = 4000) =>
      setSnack({ open: true, message, severity, autoHideDuration });
  
    const closeSnack = (_, reason) => {
      if (reason === 'clickaway') return;
      setSnack(s => ({ ...s, open: false }));
    };
  
    const trimmedRemarks = remarks.trim();
const rejectValid = trimmedRemarks.length >= REJECT_MIN;

    const entries = Object.entries(currentItem || {})
        .filter(([k, v]) =>
            v !== null && v !== undefined && v !== '' &&
            !HIDDEN_FIELDS.includes(k)
        );
    const safeItem = currentItem || {};
    const amount =
        safeItem.currency && safeItem.amount != null
            ? `${safeItem.currency} ${formatNumber(safeItem.amount)}`
            : null;

    const unitPrice =
        safeItem.currency && safeItem.unitPrice != null
            ? `${safeItem.currency} ${formatNumber(safeItem.unitPrice)}`
            : formatNumber(safeItem.unitPrice);

    const [openSuccess, setOpenSuccess] = useState(false);
    const [successType, setSuccessType] = useState('approve');
    const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));
  
    
    const title = useMemo(() => {
      if (proceedBusy) return 'Submitting to EACOP…';
      return successType === 'approve' ? 'Approval Submitted' : 'Rejection Submitted';
    }, [proceedBusy, successType]);
  
    const barGradient = useMemo(() => {
      if (proceedBusy) return 'linear-gradient(90deg,#2196F3 0%,#21CBF3 100%)';
      return successType === 'approve'
        ? 'linear-gradient(90deg,#43A047 0%,#81C784 100%)'
        : 'linear-gradient(90deg,#E53935 0%,#FFCDD2 100%)';
    }, [proceedBusy, successType]);


     useEffect(() => {
    const abort = new AbortController();

    const load = async () => {
      try {
        setError('');

        // if we already have some seeded data, show UI and refresh in background
        if (app) setRefreshing(true);
        else setLoading(true);

        const taskId =
          navState?.taskId ||
          task?.id ||
          seededTask?.id ||
          seededApp?.taskId ||
          seededApp?.workflowTaskId ||
          null;

        let payload;

        // ✅ prefer task endpoint (usually returns FULL details)
        if (taskId) {
          payload = await getApplicationByTask(taskId, abort.signal);
        } else {
          // fallback (e.g. page refresh, no navigation state)
          payload = await getApplicationByRef(appId, abort.signal);
        }

        const full = unwrapApplication(payload);
        if (!full) throw new Error('No application returned');

        setApp(full);

        // hydrate task header if backend provides it
        setTask((prev) => ({
          id: full.taskId ?? prev.id ?? taskId ?? '',
          name: full.taskName ?? prev.name ?? '',
          description: full.taskDescription ?? prev.description ?? '',
          owner: full.taskOwner ?? prev.owner ?? '',
        }));
      } catch (e) {
        if (abort.signal.aborted) return;
        console.error('[ApplicationDetailsPage] load error', e);
        setError('Could not load application details.');
      } finally {
        if (!abort.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    load();
    return () => abort.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId]);



    if (loading) {
        return (
            <Box textAlign="center" mt={8}>
                <CircularProgress />
            </Box>
        );
    }


    if (error) {
        return (
            <Box textAlign="center" mt={8}>
                <Typography color="error" mb={2}>
                    {error}
                </Typography>
                <Button variant="outlined" onClick={() => nav(-1)}>
                    Back
                </Button>
            </Box>
        );
    }


    const allTabsVisited = visited.every(Boolean);
    const items = app.transactionDetails?.transactionItems || [];
    const allCols = items.length > 0 ? Object.keys(items[0]) : [];
    const excluded = ['instanceId', 'customsDuty', 'itemType', 'reviews'];
    const columns = allCols.filter(c => !excluded.includes(c));

    const handleAttachmentClick = (att) => {
       if (!att.fileContent) {
           toast('This file has no content to download.', 'warning');
           return;
         }
        try {
            const blob = new Blob([Uint8Array.from(atob(att.fileContent), c => c.charCodeAt(0))],
                { type: `application/${att.fileType}` });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = att.fileName; a.click();
            URL.revokeObjectURL(url);
             } catch (e) {
                 console.error('[attachment] download error', e);
                 toast('Download failed. Check your network and try again.', 'error');
               }
    };
    const dataCols = useMemo(() => {
        const withoutEntry = columns.filter(c => c !== 'entryNumber');
        return [...withoutEntry, 'entryNumber'];
    }, [columns]);

    const tableColLabel = (col) => {
        if (col === 'hsCode') return 'CODE DESCRIPTION';
        if (col === 'description') return 'USER DESCRIPTION';
        if (col === 'amount') return 'AMOUNT';
        if (col === 'entryNumber') return 'Mode of Importation';
        // add more as needed, else fallback:
        return col.replace(/([A-Z])/g, ' $1').replace(/[_\-]+/g, ' ').toUpperCase();
    };
   const tableColumns = useMemo(() => {
  if (!Array.isArray(items) || items.length === 0) return [];

  const present = new Set();
  items.forEach(rec => {
    Object.entries(rec).forEach(([k, v]) => {
      if (
        !HIDDEN_TX_FIELDS.includes(k) &&
        v !== null &&
        v !== '' &&
        !(Array.isArray(v) && v.length === 0)
      ) {
        present.add(k);
      }
    });
  });

  const orderedKeys = (items[0] ? Object.keys(items[0]) : []).filter(k => present.has(k));

  const cols = orderedKeys.map(k => ({
    key: k,
    label:
      FIELD_LABELS[k] ??
      k.replace(/([A-Z])/g, ' $1').replace(/[_\-]+/g, ' ').toUpperCase(),
  }));

  // 🔁 De-duplicate by label: keep LAST occurrence
  const seen = new Set();
  const deduped = [];
  for (let i = cols.length - 1; i >= 0; i--) {
    const col = cols[i];
    if (!seen.has(col.label)) {
      seen.add(col.label);
      deduped.unshift(col); // build from the end to keep last one
    }
  }
  return deduped;
}, [items]);


      const MONEY_KEYS = new Set([
        'amount',
        'unitPrice',
        'dutiableInvoiceValue',   
      ]);

      const resolveCurrency = (rec, key, fallback = '') => {
        
        const hintKeys = [
          `${key}Currency`,          
          'currencyCode',
          'currency',
        ];
        for (const k of hintKeys) {
          if (rec[k]) return String(rec[k]).toUpperCase();
        }
        return fallback;
      };
     
      const fmtMoney = (rec, key) => {
        const raw = rec[key];
        if (raw == null || raw === '') return '';        
        const num = Number(raw);
        const formatted = Number.isNaN(num) ? raw : num.toLocaleString();
        const cur = rec.currency && rec.currency.trim() !== '' 
          ? `${rec.currency} ` 
          : '';                                         
        return `${cur}${formatted}`;
      };
      
      
    const columns2 = dataCols.filter(col => col !== 'currency');
    const makePdf = async () => {
        try {
            const canvas = await html2canvas(previewRef.current, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            let y = 10;
            const margin = 10;

            pdf.addImage(URALogo, 'JPEG', margin, y, 35, 18);
            pdf.setFontSize(14).setFont('helvetica', 'bold');
            pdf.text(
                'APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE',
                margin + 40,
                y + 9
            );
            y += 25;
            pdf.setLineWidth(0.5).line(margin, y, pageWidth - margin, y);
            y += 6;

            const header = txt => {
                pdf.setFont('helvetica', 'bold').setFontSize(12).text(txt, margin, y);
                y += 6;
            };

            header('PURPOSE OF APPLICATION');
            pdf.setFont('helvetica', 'normal').text(app.applicationPurpose || '—', margin + 4, y);
            y += 8;

            header('SECTION B  |  SUPPLIER DETAILS');
            const sup = app.supplierDetails || {};
            pdf.autoTable({
                startY: y,
                margin: { left: margin },
                styles: { fontSize: 9 },
                head: [['FIELD', 'DETAIL']],
                body: [
                    ['TIN', sup.tin],
                    ['LEGAL NAME', sup.legalName],
                    ['TRADING NAME', sup.tradingName],
                    ['BRN', sup.brn || 'NOT PROVIDED'],
                    ['COUNTRY', sup.countryOfIncorporation || 'NOT STATED'],
                    ['EMAIL', sup.emailAddress],
                    ['MOBILE', sup.mobileNumber],
                    ['WORK LOCATION', sup.workLocation],
                    ['LEVEL', sup.applicantLevel]
                ]
            });
            y = pdf.lastAutoTable.finalY + 6;

            header('SECTION C  |  CLIENT / APPLICANT DETAILS');
            const cli = app.clientDetails || {};
            pdf.autoTable({
                startY: y,
                margin: { left: margin },
                styles: { fontSize: 9 },
                head: [['FIELD', 'DETAIL']],
                body: [
                    ['TIN', cli.clientTIN],
                    ['LEGAL NAME', cli.clientLegalName],
                    ['EMAIL', cli.clientEmailAddress],
                    ['PHONE', cli.phoneNumber]
                ]
            });
            y = pdf.lastAutoTable.finalY + 6;

            header('SECTION D  |  CONTRACT DETAILS');
            const cd = app.contractDetails || {};
            pdf.autoTable({
                startY: y,
                margin: { left: margin },
                styles: { fontSize: 9 },
                head: [['FIELD', 'DETAIL']],
                body: [
                    ['CATEGORY', cd.contractCategory],
                    ['CONTRACT NUMBER', cd.number],
                    ['DESCRIPTION', cd.description],
                    ['AMOUNT', `${cd.currency}  ${fmt(cd.value)}` || 'N/A'],
                    ['START DATE', cd.startDate || 'N/A'],
                    ['END DATE', cd.endDate || 'N/A']
                ]
            });
            y = pdf.lastAutoTable.finalY + 6;

            header('SECTION E  |  TRANSACTION DETAILS (SUMMARY)');
            const td = app.transactionDetails || {};
            pdf.autoTable({
                startY: y,
                margin: { left: margin },
                styles: { fontSize: 9 },
                head: [['FIELD', 'DETAIL']],
                body: [
                    ['WINDOW', `${td.transactionStartDate} to ${td.transactionEndDate}`],
                    ['DESCRIPTION', td.description],
                    ['COUNTRY (Usage / Perf.)', `${td.countryOfUsage} / ${td.countryOfPerformance}`],
                    ['ORIGINAL CERT. NO.', td.originalCertificateNumber || '-']
                ]
            });
            y = pdf.lastAutoTable.finalY + 6;

            header('» TRANSACTION ITEM LIST');
            const vehicleMode = /vehicle/i.test(app.applicationPurpose);
            if (vehicleMode) {
                pdf.autoTable({
                    startY: y,
                    margin: { left: margin },
                    styles: { fontSize: 8, overflow: 'linebreak' },
                    theme: 'striped',
                    head: [[
                        '#', 'Owner', 'Make', 'Engine No.', 'Chassis No.',
                        'Year', 'Cur.', 'Invoice Value', 'Mode', 'Duties'
                    ]],
                    body: (td.transactionItems || []).map((it, i) => [
                        i + 1,
                        it.registeredOwnerName,
                        it.vehicleMake,
                        it.vehicleEngineNumber,
                        it.vehicleChasisNumber,
                        it.manufactureYear,
                        it.currency,
                        fmt(it.dutiableInvoiceValue),
                        it.modeOfImportation,
                        (it.duties || []).join('|')
                    ])
                });
            } else {
                pdf.autoTable({
                    startY: y,
                    margin: { left: margin },
                    styles: { fontSize: 8, overflow: 'linebreak' },
                    theme: 'striped',
                    head: [[
                        '#', 'Desc.', 'Code', 'Type', 'Qty', 'Unit',
                        'Currency', 'Amount', 'Benefits'
                    ]],
                    body: (td.transactionItems || []).map((it, i) => [
                        i + 1,
                        it.description,
                        it.efrisCode,
                        it.productType,
                        fmt(it.quantity),
                        it.measureUnit,
                        it.currency,
                        fmt(it.amount),
                        (it.benefits || []).join('|')
                    ])
                });
            }
            y = pdf.lastAutoTable.finalY + 6;

            header('SECTION F  |  ATTACHMENTS');
            const atts = Array.isArray(app.attachments) ? app.attachments : [];
            if (!atts.length) {
                pdf.text('No attachments provided.', margin + 4, y);
            } else {
                pdf.autoTable({
                    startY: y,
                    margin: { left: margin },
                    styles: { fontSize: 8 },
                    head: [['Type', 'File Name', 'Description', 'Format']],
                    body: atts.map(a => [
                        a.attachmentType,
                        a.fileName,
                        a.fileDescription || '-',
                        a.fileType
                    ])
                });
            }

            pdf.setFontSize(8);
            pdf.text(`© ${new Date().getFullYear()} Uganda Revenue Authority`, margin, pageHeight - 10);

            pdf.save(`${app.referenceNo}_eacop_application.pdf`);
        } catch (err) {
          console.error('[makePdf] failed', err);
          toast('PDF generation failed. Please retry or contact support.', 'error');
        }
    };
    const supplierName =
    app?.supplierDetails?.legalName?.trim() ||
    app?.supplierDetails?.tradingName?.trim() ||
    app?.clientDetails?.clientLegalName?.trim() ||
    'the applicant';
  
    

  const handleVerify = async () => {
  // Work out a usable taskId from all possible sources
  const effectiveTaskId =
    task?.id ||
    task?.taskId ||
    app?.taskId ||
    app?.workflowTaskId ||
    appId; // last-resort fallback (only if your API supports this)

  if (!effectiveTaskId) {
    toast(
      'Unable to determine the workflow task ID. Please refresh the page or contact IT support.',
      'error',
      8000
    );
    return;
  }

  const verified = verifyOpen.type === 'approve';

  if (!verified && !rejectValid) {
    toast('Please provide a meaningful rejection reason.', 'warning');
    return;
  }

  const payload = {
    taskId: effectiveTaskId,
    remarks: remarks.trim() + (name.trim() ? ` – ${name.trim()}` : ''),
    verified
  };

  // Close the confirm dialog and show the busy state
  setVerifyOpen({ type: null });
  setSuccessType(verified ? 'approve' : 'reject');
  setProceedBusy(true);
  setVerifying(true);

  try {
    await verifyContractorFinal(payload);

    setProceedBusy(false);
    setOpenSuccess(true);
    setVerifying(false);

    toast(
      verified
        ? 'Approval submitted successfully. EACOP will proceed with processing.'
        : 'Rejection submitted. The supplier has been notified.',
      'success',
      4500
    );

    // Redirect after delay (see next section)
    setTimeout(() => {
      setOpenSuccess(false);
      nav('/verifications/lvl1-verification');
    }, SUCCESS_AUTO_CLOSE_MS);
  } catch (e) {
    console.error('[handleVerify] verifyContractor ERROR', e);
    const apiMsg =
      e?.response?.data?.message ||
      e?.message ||
      'Failed to submit verification.';
    toast(apiMsg, 'error', 6000);

    setProceedBusy(false);
    setOpenSuccess(false);
    setVerifying(false);
  }
};

    


    const txDetails = app.transactionDetails || {};
    const txDetails2 = Object.entries(txDetails).filter(([k]) => k !== 'transactionItems');

    return (
        <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100vh' }}>

            <Box
                component="img"
                src={pipelineMap}
                alt=""
                sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.8,
                    pointerEvents: 'none',
                    zIndex: -1
                }}
            />

            <Box ref={previewRef} sx={{ p: { xs: 2, md: 4 }, maxWidth: 1800, mx: 'auto' }}>

                <Paper
                    elevation={3}
                    sx={{
                        px: { xs: 2, sm: 3 },
                        py: { xs: 2, sm: 2.4 },
                        mb: 3,
                        borderRadius: 3,
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                        position: 'relative',
                        overflow: 'hidden',
                        color: '#fff',
                        background: glassGradient,
                        boxShadow: '0 10px 32px rgba(0,0,0,.22)',
                        backdropFilter: 'blur(10px)',
                        '&:before': {
                          content: '""',
                          position: 'absolute',
                          inset: 0,
                          background:
                            'radial-gradient(circle at 85% -20%, rgba(255,255,255,.28) 0%, transparent 170%)',
                          pointerEvents: 'none'
                        }
                      }}
                >
                    <img src={URALogo} alt="URA" style={{ width: 60, marginRight: 16 }} />
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            {(task.name || 'APPLICATION').toUpperCase()}&nbsp;&nbsp; — &nbsp; &nbsp;&nbsp;&nbsp;{app.referenceNo}
                        </Typography>
                        {task.owner && (
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                               <Typography
  variant="h6"
  fontWeight={700}
  sx={{ textTransform: 'uppercase' }}   
>
  &nbsp;{task.owner}
</Typography>

                                <Chip
                                    label={app.status}
                                    size="small"
                                    color={
                                        app.status === 'Verified'
                                            ? 'success'
                                            : app.status === 'Rejected'
                                                ? 'error'
                                                : 'warning'
                                    }
                                    sx={{
                                        backgroundColor: '#FFEB3B',
                                        color: '#000',
                                        fontWeight: 'bold',
                                        px: 1.5,
                                        py: 0.5,
                                        borderRadius: '8px',
                                        ml: 1
                                    }}
                                />
                            </Box>
                        )}


                    </Box>
                    <Box flexGrow={1} />



                    <Tooltip title="Download PDF Preview">
                        <IconButtonCircle onClick={makePdf} sx={{ ml: 1 }}>
                            <PictureAsPdfIcon color="error" />
                        </IconButtonCircle>
                    </Tooltip>


                    <Tooltip title="Return to Preview Dashboard">
                        <IconButtonCircle onClick={() => nav(-1)}
                            sx={{ ml: 1 }}>
                            <ArrowBack color="primary" />
                        </IconButtonCircle>
                    </Tooltip>
                </Paper>
{refreshing && (
  <Box sx={{ mb: 2 }}>
    <LinearProgress />
  </Box>
)}

                {!allTabsVisited && showReviewNotice && (
  <Paper
    elevation={0}
    sx={{
      mb: 2,
      px: 2,
      py: 1.5,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'flex-start',
      gap: 1.5,
      border: theme => `1px solid ${alpha(theme.palette.info.main, 0.25)}`,
      background: theme => alpha(theme.palette.info.light, 0.12),
    }}
  >
    <InfoOutlinedIcon sx={{ color: 'info.main', mt: '2px' }} />
    <Box sx={{ flex: 1 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, letterSpacing: .2, color: 'info.main' }}>
        Review Required
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        The <strong>Approve</strong> and <strong>Reject</strong> actions will be enabled once you’ve
        reviewed all tabs on this application.
      </Typography>
    </Box>
    <Tooltip title="Hide message">
      <IconButton size="small" onClick={dismissReviewNotice}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  </Paper>
)}

                <Tabs
                    value={tab}
                    onChange={(_, v) => {
                        setTab(v);
                        setVisited(vis => vis.map((b, i) => (i === v ? true : b)));
                    }}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 3 }}
                >
                    <Tab icon={<InfoIcon />} label="Summary" />
                    <Tab icon={<ContractIcon />} label="Contract Details" />
                    <Tab icon={<TimelineIcon />} label={`Transaction Items (${items.length})`} />
                    <Tab
                        icon={<AttachFileIcon />}
                        label={`Attachments (${(app.attachments || []).length})`}
                    />
                </Tabs>


                {tab === 0 && (
                    <Paper
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            backgroundColor: alpha('#fff', 0.9),
                            backgroundImage:
                                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
                        }}
                        id="app-summary"
                    >
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Pane title="Purpose" icon={<InfoIcon />}>
                                    <Box sx={{ mt: 2, display: 'grid', rowGap: 1.5 }}>
                                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                            <Typography variant="body2" fontWeight={700} sx={{ color: 'text.secondary', minWidth: 112 }}>
                                                PURPOSE:
                                            </Typography>
                                            <Typography variant="body2" sx={{ letterSpacing: 0.4, fontWeight: 700, color: 'primary.main' }}>
                                                {formatEnumReadable(app.applicationPurpose)}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                            <Typography variant="body2" fontWeight={700} sx={{ color: 'text.secondary', minWidth: 112 }}>
                                                TASK:
                                            </Typography>
                                            <Typography variant="body2" fontWeight={700} sx={{ letterSpacing: 0.4 }}>
                                                {(task.name || '').toUpperCase()}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                            <Typography variant="body2" fontWeight={700} sx={{ color: 'text.secondary', minWidth: 112 }}>
                                                TASK DESCRIPTION:
                                            </Typography>
                                            <Typography variant="body2" fontWeight={700} sx={{ letterSpacing: 0.4 }}>
                                                {(task.description || '').toUpperCase()}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Pane>
                                <Box height={16} />
                                <Pane title="Supplier Details" icon={<BusinessIcon />}>
                                    <Box sx={{ mt: 2, mb: 1 }}>
                                        {Object.entries(app.supplierDetails || {})
                                            .filter(([_, v]) => v != null && v !== '')
                                            .map(([k, v]) => (
                                                <SmartLines key={k} k={k} v={v} />
                                            ))}
                                    </Box>
                                </Pane>
                                <Box height={16} />
                                <Pane title="Client Details" icon={<GroupIcon />}>
                                    <Box sx={{ mt: 2, mb: 1 }}>
                                        {Object.entries(app.clientDetails || {})
                                            .filter(([_, v]) => v != null && v !== '')
                                            .map(([k, v]) => (
                                                <SmartLines key={k} k={k} v={v} />
                                            ))}
                                    </Box>
                                </Pane>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Pane title="Contract Details" icon={<DescriptionIcon />}>

                                    {'currency' in (app.contractDetails || {}) && 'value' in (app.contractDetails || {}) && (
                                        <SmartLines
                                            k="amount"
                                            v={
                                                `${app.contractDetails.currency} ${Number(app.contractDetails.value).toLocaleString()
                                                }`
                                            }
                                        />
                                    )}

                                    {Object.entries(app.contractDetails || {})
                                        .filter(([k]) => k !== 'currency' && k !== 'value')
                                        .map(([k, v]) => (
                                            <SmartLines key={k} k={k} v={v} />
                                        ))}
                                </Pane>
                                <Pane title="Transaction Details" icon={<TimelineIcon fontSize="medium" color="primary" />}>
      {txDetails2.length > 0 ? (
        txDetails2
          .filter(([k]) => k !== 'isFirstTimeImport')
          .map(([k, v]) => (
            <SmartLines key={k} k={k} v={v} />
          ))
      ) : (
        <Typography variant="body2" color="text.secondary">
          — No Details provided —
        </Typography>
      )}
    </Pane>
                            </Grid>
                        </Grid>
                    </Paper>
                )}


                {tab === 1 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                      
                      {'currency' in (app.contractDetails || {}) && 'value' in (app.contractDetails || {}) && (
                                        <SmartLines
                                            k="amount"
                                            v={
                                                `${app.contractDetails.currency} ${Number(app.contractDetails.value).toLocaleString()
                                                }`
                                            }
                                        />
                                    )}

                                    {Object.entries(app.contractDetails || {})
                                        .filter(([k]) => k !== 'currency' && k !== 'value')
                                        .map(([k, v]) => (
                                            <SmartLines key={k} k={k} v={v} />
                                        ))}
                    </Paper>
                )}


                {tab === 2 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                       <Pane title="Transaction Details" icon={<TimelineIcon fontSize="medium" color="primary" />}>
      {txDetails2.length > 0 ? (
        txDetails2
          .filter(([k]) => k !== 'isFirstTimeImport')
          .map(([k, v]) => (
            <SmartLines key={k} k={k} v={v} />
          ))
      ) : (
        <Typography variant="body2" color="text.secondary">
          — No Details provided —
        </Typography>
      )}
    </Pane>
                        <Box height={16} />
                        <Pane title="Transaction Items" icon={<TimelineIcon />}>
                             <Box
                             sx={{
                               
                               overflowX: 'auto',
                               borderRadius: 2,
                               border: theme => `1px solid ${theme.palette.divider}`,
                               boxShadow: '0 6px 18px rgba(0,0,0,0.06)',
                               '&::-webkit-scrollbar': { height: 8 },
                               '&::-webkit-scrollbar-thumb': {
                                 borderRadius: 8,
                                 backgroundColor: theme => theme.palette.action.hover
                               }
                             }}
                           >
                            <TableContainer component={Paper} elevation={1} sx={{ minWidth: 800 }}>
  <Table
    size="small"
    stickyHeader
    sx={{
      '& th': {
        bgcolor: 'primary.main',       
        color: 'primary.contrastText', 
        fontWeight: 'bold',
        py: 0.7
      },
      '& td': { py: 1 }
    }}
  >
                                        <TableHead>
                                            <TableRow>
                                                <TableCell align="center">View</TableCell>
                                                {tableColumns.map(col => (
                                                    <TableCell key={col.key}>
                                                        {col.label}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
  {items.map(rec => (
    <TableRow key={rec.instanceId} hover>
     
 


<TableCell align="center">
  <Tooltip title="Click to view full details of this item" arrow>
    <IconButton
      size="small"
      onClick={() => {
        setCurrentItem(rec);
        setItemOpen(true);
      }}
    >
      <VisibilityIcon fontSize="small" color="primary" />
    </IconButton>
  </Tooltip>
</TableCell>


      {tableColumns.map(col => {
  const isMoney = MONEY_KEYS.has(col.key);
  const val = isMoney ? fmtMoney(rec, col.key) : rec[col.key] ?? '';

  return (
    <TableCell
      key={col.key}
      align={isMoney ? 'right' : 'left'}
      sx={isMoney ? { fontWeight: 600, color: 'primary.main' } : {}}
    >
      {val}
    </TableCell>
  );
})}

    </TableRow>
  ))}

  {items.length === 0 && (
    <TableRow>
      <TableCell colSpan={tableColumns.length + 1} align="center">
        — No transaction items —
      </TableCell>
    </TableRow>
  )}
</TableBody>

                                    </Table>
                                </TableContainer>
                            </Box>
                        </Pane>
                    </Paper>
                )}


                {tab === 3 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {(app.attachments || []).length > 0 ? (
                            <Grid container spacing={2}>
                                {app.attachments.map((att, i) => (
                                    <Grid key={i} item xs={12} sm={6}>
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                p: 2,
                                                borderRadius: 2,
                                                backgroundColor: theme => theme.palette.grey[50]
                                            }}
                                        >
                                            <InsertDriveFileIcon
                                                sx={{ color: 'primary.main', fontSize: 32, mr: 2, mt: 0.5 }}
                                            />
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography
                                                    variant="subtitle2"
                                                    sx={{ fontWeight: 600, wordBreak: 'break-word' }}
                                                >
                                                    {att.fileName}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                    {att.fileDescription || '— No description —'}
                                                </Typography>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    startIcon={<DownloadIcon />}
                                                    onClick={() => handleAttachmentClick(att)}
                                                >
                                                    Download
                                                </Button>
                                            </Box>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        ) : (
                            <Typography variant="body2">— No files —</Typography>
                        )}
                    </Paper>
                )}


<Dialog
  open={itemOpen}
  onClose={() => setItemOpen(false)}
  maxWidth="sm"
  fullWidth
  TransitionComponent={Slide}
  TransitionProps={{ direction: 'up' }}
  aria-labelledby="transaction-item-dialog-title"
  PaperProps={{
    sx: {
      borderRadius: 0,                           
      boxShadow: '0 8px 32px 0 #1976d222',
      background: 'rgba(255,255,255,0.98)',
      minWidth: { xs: 'unset', sm: 500 }
    }
  }}
>
 
  <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
    <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
    <DialogTitle
      id="transaction-item-dialog-title"
      sx={{
        p: 0,
        flexGrow: 1,
        fontWeight: 800,
        fontSize: { xs: 18, sm: 20 },
        color: 'primary.main',
        letterSpacing: 0.2
      }}
    >
      Transaction&nbsp;Item&nbsp;Details
    </DialogTitle>
    <IconButton onClick={() => setItemOpen(false)} sx={{ mt: -1 }}>
      <CloseIcon />
    </IconButton>
  </Box>

  {/* accent bar */}
  <Box
    sx={{
      height: 3,
      width: '100%',
      background: 'linear-gradient(93deg,#1976d2 40%,#BBDEFB 100%)',
      mb: 2,
      borderRadius: 2,
      boxShadow: '0 1px 7px #2196f33c'
    }}
  />

<DialogContent dividers sx={{ maxHeight: 500, px: 4 }}>
    {Object.keys(currentItem || {}).length ? (
      <Grid container spacing={2}>
        {/* Amount & Unit price first ---------------------------------- */}
        {amount && (
          <DisplayPair label="AMOUNT" value={amount} />
        )}
        {'unitPrice' in currentItem && (
          <DisplayPair label="UNIT PRICE" value={unitPrice} />
        )}

        {/* Iterate other fields (skip description, benefits, hsCode) --- */}
        {entries
          .filter(([k]) => !['description', 'benefits', 'hsCode'].includes(k))
          .map(([k, v]) => (
            <DisplayPair key={k} label={labelise(k)} value={k === 'hsCode' ? v : fmt(v)} />
          ))}

        {/* CODE DESCRIPTION (formerly hsCode) ------------------------ */}
        {/* {'hsCode' in currentItem && (
          <DisplayPair label="CODE DESCRIPTION" value={currentItem.hsCode} full />
        )} */}

        {/* User description (full-width, pre-wrap) ------------------- */}
        {'description' in currentItem && (
          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
              USER DESCRIPTION
            </Typography>
            <Typography variant="body2" fontWeight={600} sx={{ whiteSpace: 'pre-wrap' }}>
              {currentItem.description}
            </Typography>
          </Grid>
        )}

        {/* Benefits list (chips) ------------------------------------- */}
        {Array.isArray(currentItem.benefits) && currentItem.benefits.length > 0 && (
          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
              BENEFITS
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap' }}>
              {currentItem.benefits.map(b => (
                <Chip
                  key={b}
                  label={b}
                  size="small"
                  color="success"
                  sx={{ fontWeight: 600, mb: 0.5 }}
                  variant="outlined"
                />
              ))}
            </Stack>
          </Grid>
        )}
      </Grid>
    ) : (
      <Typography variant="body2" color="text.secondary">
        — No details available —
      </Typography>
    )}
  </DialogContent>


  {/* ---------- Footer ---------- */}
  <DialogActions
    sx={{
      py: 1,
      px: 1,
      bgcolor: 'grey.100',
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0
    }}
  >
    <Button
      onClick={() => setItemOpen(false)}
      variant="contained"
      sx={{ borderRadius: 2, fontWeight: 700, minWidth: 98 }}
    >
      Close
    </Button>
  </DialogActions>
</Dialog>


                <Box
                    sx={{
                        mt: 4,
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'flex-end',
                        gap: 2
                    }}
                >
                    <Tooltip title={allTabsVisited ? '' : 'Please review all tabs before you proceed.'}>
                        <span>
                            <Button
                                variant="contained"
                                color="error"
                                startIcon={<RejectIcon />}
                                disabled={!allTabsVisited}
                                onClick={() => setVerifyOpen({ type: 'reject' })}
                            >
                                Reject Application
                            </Button>
                        </span>
                    </Tooltip>
                    <Tooltip title={allTabsVisited ? '' : 'Review all tabs first.'}>
                        <span>
                            <Button
                                variant="contained"
                                color="success"
                                sx={{
    bgcolor: '#2E7D32',
    '&:hover': { bgcolor: '#1B5E20' }
  }}
                                startIcon={<ApproveIcon />}
                                disabled={!allTabsVisited}
                                onClick={() => setVerifyOpen({ type: 'approve' })}
                            >
                                Approve Application 
                            </Button>
                        </span>
                    </Tooltip>
                    {!allTabsVisited && (
    <Typography variant="caption" color="text.secondary">
      Review all tabs to enable actions
    </Typography>
  )}
                </Box>


              <Dialog
  open={verifyOpen.type !== null}
  onClose={() => setVerifyOpen({ type: null })}
  maxWidth="sm"
  fullWidth
  PaperProps={{
    sx: {
      borderTop: '6px solid',
      borderColor: `${primaryColor}.main`,
      borderRadius: 2,
      p: 0
    }
  }}
>
  {/* Header */}
  <Box sx={{ display: 'flex', alignItems: 'center', px: 3, pt: 2 }}>
    {isApprove ? (
      <ApproveIcon color="success" sx={{ mr: 1 }} />
    ) : (
      <RejectIcon color="error" sx={{ mr: 1 }} />
    )}

    <DialogTitle
      sx={{
        p: 0,
        flexGrow: 1,
        fontWeight: 700,
        fontSize: 18
      }}
    >
      {title}
    </DialogTitle>

    <IconButton
      onClick={() => setVerifyOpen({ type: null })}
      sx={{ mt: -1 }}
      size="small"
    >
      <CloseIcon fontSize="small" />
    </IconButton>
  </Box>

  {/* Thin accent bar */}
  <Box
    sx={{
      height: 2,
      background: isApprove
        ? 'linear-gradient(90deg,#66BB6A 0%,#C8E6C9 100%)'
        : 'linear-gradient(90deg,#E53935 0%,#FFCDD2 100%)'
    }}
  />

  {/* Body */}
  <DialogContent dividers sx={{ maxHeight: 450, pt: 2 }}>
    <Alert
      severity={isApprove ? 'success' : 'error'}
      sx={{ mb: 2 }}
    >
      {isApprove ? (
        <>
          You are about to <strong>approve this application</strong>. This will
          mark it as <strong>CONTRACTOR VERIFIED</strong> and update the audit trail. Please
          confirm that you have completed all necessary checks.
        </>
      ) : (
        <>
          You are about to <strong>reject this application</strong>. This will
          mark it as <strong>REJECTED</strong> and also communicated to the
          applicant. Provide a clear, professional reason to support the
          decision.
        </>
      )}
    </Alert>

    <Typography
      variant="body2"
      color="text.secondary"
      sx={{ mb: 1 }}
    >
      The information you capture below will be stored on the{' '}
      <strong>verification/audit trail</strong> for this application.
    </Typography>

    <TextField
      label={
        isApprove
          ? 'Remarks (optional)'
          : 'Rejection reason *'
      }
      fullWidth
      multiline
      rows={3}
      value={remarks}
      onChange={(e) => setRemarks(e.target.value)}
      inputProps={{ maxLength: DESC_LIMIT }}  
      required={isReject}
      helperText={
        isReject
          ? `${remarks.trim().length}/${REJECT_MIN} characters — provide a clear, objective reason to enable Reject`
          : `${remarks.length}/${DESC_LIMIT} characters (optional, for audit trail)`
      }
      error={isReject && !rejectValid}
      sx={{ mb: 2 }}
    />

    <TextField
      label="Your name / initials (optional)"
      fullWidth
      value={name}
      onChange={(e) => setName(e.target.value)}
      helperText="Captured for accountability on the verification trail. Leave blank if you prefer to rely on your user account."
    />
  </DialogContent>

  {/* Actions */}
  <DialogActions sx={{ bgcolor: 'grey.100', p: 2 }}>
    <Button
      onClick={() => setVerifyOpen({ type: null })}
      variant="outlined"
      size="small"
    >
      Cancel
    </Button>

    <Button
      variant="contained"
      sx={{
    bgcolor: '#2E7D32',
    '&:hover': { bgcolor: '#1B5E20' }
  }}
      color={primaryColor}
      startIcon={isApprove ? <ApproveIcon /> : <RejectIcon />}
      disabled={verifying || (isReject && !rejectValid)}
      onClick={handleVerify}
      size="small"
     
    >
      {verifying
        ? (isApprove ? 'Approving…' : 'Rejecting…')
        : actionLabel}
    </Button>
  </DialogActions>
</Dialog>


                <Dialog
      open={proceedBusy || openSuccess}
      TransitionComponent={Transition}
      keepMounted
      disableEscapeKeyDown
      fullWidth={false}
      aria-labelledby="result-dialog-title"
      aria-describedby="result-dialog-desc"
      PaperProps={{ sx: GlassPaperSx(theme, proceedBusy, successType) }}
      BackdropProps={{
        sx: {
          backdropFilter: 'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
          backgroundColor: alpha(theme.palette.common.black, 0.35)
        }
      }}
    >
      <DialogTitle
        id="result-dialog-title"
        sx={{
          p: 0,
          mb: 2,
          fontWeight: 800,
          fontSize: { xs: 18, sm: 20 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
          letterSpacing: .2
        }}
      >
        {title}
      </DialogTitle>

    
      <Box
        sx={{
          height: 3,
          width: '100%',
          background: barGradient,
          mb: 2,
          borderRadius: 1,
          animation: `${pulseBar} 2.2s ease-in-out infinite`
        }}
      />

      <DialogContent id="result-dialog-desc" sx={{ p: 0 }}>
        {proceedBusy ? (
          <Stack alignItems="center" spacing={2}>
            {/* Busy indicator with gradient stroke */}
            <Box sx={{ position: 'relative', width: 84, height: 84 }}>
              <CircularProgress
                size={84}
                thickness={4}
                sx={{
                  color: 'transparent',
                  '& .MuiCircularProgress-circle': {
                    stroke: 'url(#busyGradient)'
                  }
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <PictureAsPdfIcon
                  sx={{ fontSize: 34, color: 'primary.main', opacity: 0.9 }}
                />
              </Box>
              {/* Hidden gradient def */}
              <svg width="0" height="0" aria-hidden>
                <defs>
                  <linearGradient id="busyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={theme.palette.primary.light} />
                    <stop offset="100%" stopColor={theme.palette.primary.main} />
                  </linearGradient>
                </defs>
              </svg>
            </Box>

            <Typography
              variant={isSmDown ? 'body1' : 'subtitle1'}
              fontWeight={700}
              sx={{ letterSpacing: 0.3, color: 'primary.main' }}
            >
              Submitting&nbsp;to&nbsp;EACOP…
            </Typography>
            <Typography
      variant="body2"
      sx={{ fontWeight: 600, color: 'text.primary' }}
    >
      For: <Typography component="span" fontWeight={800}>{supplierName}</Typography>
    </Typography>
    <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
    Reference: <Typography component="span" fontWeight={700}>{app.referenceNo}</Typography>
  </Typography>
   

            <Typography variant="body2" color="text.secondary">
              Please don’t close this window.
            </Typography>
          </Stack>
        ) : (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
              {successType === 'approve' ? (
                <CheckCircleRoundedIcon
                  sx={{
                    fontSize: 84,
                    color: 'success.main',
                    opacity: 0.95,
                    animation: `${popIn} .45s ease`
                  }}
                />
              ) : (
                <CancelRoundedIcon
                  sx={{
                    fontSize: 84,
                    color: 'error.main',
                    opacity: 0.95,
                    animation: `${popIn} .45s ease`
                  }}
                />
              )}
            </Box>

            <Typography
              variant="h6"
              gutterBottom
              sx={{
                color: successType === 'approve' ? 'success.main' : 'error.main',
                fontWeight: 700,
                letterSpacing: .2
              }}
            >
              {successType === 'approve'
                ? 'Your approval has been sent to EACOP.'
                : 'You have rejected this Application.'}
            </Typography>
            <Typography
    variant="body2"
    sx={{ fontWeight: 600, color: 'text.primary', textAlign: 'center', mb: 0.5 }}
  >
    {successType === 'approve' ? 'For: ' : 'Regarding: '}
    <Typography component="span" fontWeight={800}>
      {supplierName}
     
    </Typography>
  
  </Typography>

  <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
    Reference: <Typography sx={{ fontWeight: 600, color: 'text.primary', textAlign: 'center', mb: 0.5 }}>{app.referenceNo}</Typography>
  </Typography> 
            <Typography variant="body2" color="text.secondary">
              {successType === 'approve'
                ? 'EACOP will review and process your approval.'
                : 'This has been sent back to the Supplier with your remarks.'}
            </Typography>
          </>
        )}
      </DialogContent>

      {!proceedBusy && (
        <DialogActions sx={{ justifyContent: 'center', mt: 2 }}>
          <Button
            variant="contained"
            color={successType === 'approve' ? 'success' : 'error'}
            onClick={() => {
              setOpenSuccess(false);
              nav('/verifications/lvl1-verification');
            }}
            autoFocus
            sx={{ px: 3, fontWeight: 700, borderRadius: 2 }}
            
          >
            Go to Dashboard
          </Button>
        </DialogActions>
      )}
    </Dialog>
            </Box>
            <Snackbar
  open={snack.open}
  autoHideDuration={snack.autoHideDuration}
  onClose={closeSnack}
  anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
  sx={{
    mt: 1.5,
    '& .MuiPaper-root': {
      borderRadius: 2,
      boxShadow: '0 10px 30px rgba(0,0,0,0.18)'
    }
  }}
>
  <MuiAlert
    elevation={0}
    variant="filled"
    onClose={closeSnack}
    severity={snack.severity}
    sx={{ fontWeight: 700 }}
  >
    {snack.message}
  </MuiAlert>
</Snackbar>


        </Box>
    );
}

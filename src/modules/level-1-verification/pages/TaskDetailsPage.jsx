
import React, { useEffect, useState,useRef, useMemo ,forwardRef } from 'react';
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
    TableBody,
    Tooltip,
    IconButton,
    Modal,
    Dialog,
    DialogTitle,
    DialogContent,DialogContentText,
    DialogActions,
    TextField,
    Divider,
    Snackbar,Stack,
    Alert
   
} from '@mui/material';
import { useTheme, Chip } from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import {
    ArrowBack,
    Download as DownloadIcon,
    InfoOutlined as InfoIcon,
    Visibility as VisibilityIcon,
    Close as CloseIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    Code as JsonIcon
} from '@mui/icons-material';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import DescriptionIcon from '@mui/icons-material/Description';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
 import { jsPDF }   from 'jspdf';
 import autoTable   from 'jspdf-autotable'; 
import Fade from '@mui/material/Fade';
import Backdrop from '@mui/material/Backdrop'; 
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import html2canvas from 'html2canvas';
import { useParams, useNavigate } from 'react-router-dom';
import Slide from '@mui/material/Slide';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';

import {
    Timeline,
    TimelineItem,
    TimelineSeparator,
    TimelineConnector,
    TimelineContent,
    TimelineDot
  } from '@mui/lab';
  import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';


import {
    getApplicationByTask,
    confirmApplication
} from '../VerificationApis';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineBg from 'assets/images/eacop_client_background_image.png';
import useAuth from 'hooks/useAuth';



const labelise = k => k.replace(/([A-Z])/g, ' $1').toUpperCase();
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
function formatEnumReadable(str = '') {
    return str.replace(/_/g, ' ').toUpperCase();
}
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
const MONEY_KEYS = new Set(['amount', 'unitPrice', 'dutiableInvoiceValue']);
const fmtMoney = (val, currency) => {
  if (val == null || val === '') return '';
  const num = Number(val);
  const formatted = Number.isNaN(num)
    ? String(val)
    : num.toLocaleString(undefined, { minimumFractionDigits: 0 });
  const cur = currency ? `${String(currency).toUpperCase()} ` : '';
  return `${cur}${formatted}`;
};

const DisplayPair = ({ label, value }) => (
    <Grid item xs={12} sm={6}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600} sx={{ wordBreak: 'break-word' }}>
        {value ?? '—'}
      </Typography>
    </Grid>
  );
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


  
const HIDDEN_TX_FIELDS = ['instanceId', 'customsDuty', 'itemType', 'reviews'];






const CORE_KEYS = [
  'productType',
  'description',
  'efrisCode',
  'hsCode',
  'measureUnit',
  'quantity',
  'unitPrice',
  'amount'
];



const toHeaderLabel = str =>
    str
        .replace(/([A-Z])/g, ' $1')
        .replace(/[_\-]/g, ' ')
        .replace(/^./, s => s.toUpperCase())
        .trim();

const Pane = ({ title, icon, children }) => (
    <Paper
        elevation={0}
        sx={{
            p: 2,
            mb: 2,
            position: 'relative',
            border: '1px solid',
            borderColor: 'grey.200',
            borderRadius: 1.5,
            backgroundColor: alpha('#fff', 0.9),
            backgroundImage:
                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
        }}
    >
        <Box
            sx={{
                position: 'absolute',
                top: -10,
                left: 16,
                display: 'flex',
                alignItems: 'center',
                bgcolor: '#fff',
                px: 1
            }}
        >
            {icon && <Box sx={{ mr: 5, color: 'primary.main' }}>{icon}</Box>}
             <Typography variant="caption" fontWeight={800} color="primary.main" sx={{ letterSpacing: .3 }}>
        {title}
      </Typography>
        </Box>
        {children}
    </Paper>
);
function downloadBase64(base64Data, fileName, mimeType) {
 
  const href = `data:${mimeType};base64,${base64Data}`;

  
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;

 
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
function SmartLines({ k, v }) {
    if (v == null || v === '') return null;
    return (
        <Box sx={{
            display: 'flex',
            gap: 1.5,
            alignItems: 'center',
            py: 0.1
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
                sx={{ letterSpacing: 2, color: 'primary.main', fontSize: 12.5, wordBreak: 'break-word' }}
            >
                {typeof v === 'string' ? v.toUpperCase() : v}
            </Typography>
        </Box>
    );
}
const formatKeyLabel = (str = '') =>
    str.replace(/([A-Z])/g, ' $1')
        .replace(/[_\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();

        const prettyKey = raw => {
         
          const parts = raw
            .replace(/\[(\d+)]/g, (_, n) => `|${+n + 1}`)   
            .split(/[.|]/);
        
          // 2 .  camelCase / snake_case → Title Case
          const toTitle = s =>
            s
              .replace(/([a-z0-9])([A-Z])/g, '$1 $2')          
              .replace(/[_\-]+/g, ' ')                        
              .replace(/\b\w/g, c => c.toUpperCase())         
              .trim();
        
        
          const labelParts = parts.map(p =>
            /^\d+$/.test(p) ? `Item ${p}` : toTitle(p)
          );
        
          
          const blacklist = new Set([
            'Transaction Details',
            'Supplier Details',
            'Client Details',
            'Contract Details'
          ]);
        
         
          while (labelParts.length && blacklist.has(labelParts[0])) labelParts.shift();
        
          return labelParts.join(' – ');
        };
       
        const objectToRows = (obj, prefix = '') =>
          Object.entries(obj ?? {}).flatMap(([k, v]) => {
            const key = prefix ? `${prefix}.${k}` : k;
        
        
            if (Array.isArray(v)) {
              if (!v.length) return [[key, '—']];
        
             
              if (v.every(item => item === null || typeof item !== 'object')) {
                return [[key, v.map(item => String(item)).join(', ')]];   
              }
        
          
              return v.flatMap((item, idx) => objectToRows(item, `${key}[${idx}]`));
            }
        
          
            if (typeof v === 'object' && v !== null) {
              return objectToRows(v, key);
            }
        
           
            return [[prettyKey(key), String(v ?? '—')]];
        });

const IconButtonCircle = styled(IconButton)(({ theme }) => ({
    background: theme.palette.background.paper,
    boxShadow: theme.shadows[2],
    '&:hover': {
        background: theme.palette.grey[100],
    },
}));
const CardShell = forwardRef(({ children }, ref) => (
    <Box
        ref={ref}
        sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: { xs: '90%', sm: 480 },
            bgcolor: '#fff',
            borderRadius: 2,
            boxShadow: 24,
            p: 3
        }}
    >
        {children}
    </Box>
));



export default function TaskDetailsPage() {
  const { user } = useAuth();
const currentUser = user?.username || user?.id || 'Unknown User';
    const { taskId } = useParams();
    const nav = useNavigate();
    const theme = useTheme();
    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
   
     const [tab, setTab] = useState(0);
 const [visitedTabs, setVisitedTabs] = useState([0]); // Summary is visited by default
    const [itemOpen, setItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const previewRef = useRef(null);
    const [verifyDlg, setVerifyDlg] = useState({ open: false, type: null });
    const [remarks, setRemarks] = useState('');
    const [name, setName] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [snack, setSnack] = useState({ show: false, type: 'success' });

const SUCCESS_AUTO_CLOSE_MS = 8000;
const REJECT_MIN = 20;
const DESC_LIMIT = 200; 




const [proceedBusy, setProceedBusy] = useState(false);
const [openSuccess, setOpenSuccess] = useState(false);
const [successType, setSuccessType] = useState('approve'); 


const title = useMemo(() => {
  if (proceedBusy) return 'Submitting to URA…';
  return successType === 'approve' ? 'Approval Submitted' : 'Rejection Submitted';
}, [proceedBusy, successType]);

const barGradient = useMemo(() => {
  if (proceedBusy) return 'linear-gradient(90deg,#2196F3 0%,#21CBF3 100%)';
  return successType === 'approve'
    ? 'linear-gradient(90deg,#43A047 0%,#81C784 100%)'
    : 'linear-gradient(90deg,#E53935 0%,#FFCDD2 100%)';
}, [proceedBusy, successType]);


const trimmedRemarks = remarks.trim();
const rejectValid = trimmedRemarks.length >= REJECT_MIN;
const isApproveResult = successType === 'approve';
const outcomeColor = isApproveResult ? 'success.main' : 'error.main';
const outcomeLabel = isApproveResult ? 'EACOP APPROVED' : 'REJECTED';
const outcomeTitle = isApproveResult ? 'Approval submitted' : 'Rejection submitted';
const goToList = () => nav('/verifications/eacop-verification');
const entries = useMemo(
  () =>
    Object.entries(currentItem || {}).filter(
      ([k, v]) =>
        v !== null &&
        v !== '' &&
        !['instanceId', 'customsDuty', 'itemType', 'reviews'].includes(k)
    ),
  [currentItem]
);

const amount = useMemo(() => {
  if (!currentItem?.amount) return null;
  return fmtMoney(currentItem.amount, currentItem.currency);
}, [currentItem]);
 const allTabsVisited = useMemo(
   () => [0, 1, 2, 3].every((idx) => visitedTabs.includes(idx)),
   [visitedTabs]
 );

const unitPrice = useMemo(() => {
  if (!('unitPrice' in (currentItem || {}))) return null;
  return fmtMoney(currentItem.unitPrice, currentItem.currency);
}, [currentItem]);

   
      const uniqueAttachments = useMemo(() => {
        
        const list = app?.attachments ?? [];
        const map = new Map();
        list.forEach(att => {
          if (!map.has(att.fileName)) {
            map.set(att.fileName, att);
          }
        });
        return Array.from(map.values());
      }, [app?.attachments]);
    useEffect(() => {
        const ctrl = new AbortController();
        getApplicationByTask(taskId, ctrl.signal)
            .then(res => setApp(res.data ?? res))
            .catch(() => setError('Failed to load application details.'))
            .finally(() => setLoading(false));
        return () => ctrl.abort();
    }, [taskId]);
    const tx = app?.transactionDetails || {};
    const items = Array.isArray(tx.transactionItems) ? tx.transactionItems : [];
    const allCols = items.length > 0 ? Object.keys(items[0]) : [];
    const excluded = ['instanceId', 'customsDuty', 'itemType', 'reviews'];
    const columns = allCols.filter(c => !excluded.includes(c));
    const dataCols = useMemo(() => {
        const withoutEntry = columns.filter(c => c !== 'entryNumber');
        return [...withoutEntry, 'entryNumber'];
    }, [columns]);
   
    const handleAttachmentClick = (att) => {
      if (!att.fileContent) {
          toast('No file content', 'warning'); return;
      }
      try {
          const blob = new Blob([Uint8Array.from(atob(att.fileContent), c => c.charCodeAt(0))],
              { type: `application/${att.fileType}` });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = att.fileName; a.click();
          URL.revokeObjectURL(url);
      } catch (e) { toast('Download failed', 'error'); }
  };
   
    const cols = allCols.filter(c => !['instanceId', 'reviews'].includes(c));
    
    
    const columns2 = dataCols.filter(col => col !== 'currency');

    const downloadJSON = () => {
        const blob = new Blob([JSON.stringify(app, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${app.referenceNo}.json`;
        a.click();
    };

   
const presentKeys = useMemo(() => {
  const set = new Set();
  items.forEach(rec => {
    Object.entries(rec).forEach(([k, v]) => {
      if (
        !HIDDEN_TX_FIELDS.includes(k) &&
        v !== null &&
        v !== '' &&
        !(Array.isArray(v) && v.length === 0)
      ) {
        set.add(k);
      }
    });
  });
  return [...set];
}, [items]);

const coreInData = CORE_KEYS.filter(k => presentKeys.includes(k));
const extraKeys  = presentKeys.filter(k => !coreInData.includes(k));
const tableKeys  = [...coreInData, ...extraKeys];

const showEfrisColumn =
  app?.applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME' ||
  app?.applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_AMENDMENT';

// Final set of keys used in the table
const effectiveTableKeys = useMemo(
  () =>
    tableKeys.filter((k) =>
      k === 'efrisCode' ? showEfrisColumn : true
    ),
  [tableKeys, showEfrisColumn]
);

const tableColumns = useMemo(
  () =>
    effectiveTableKeys.map(k => ({
      key: k,
      label: toHeaderLabel(k)
    })),
  [effectiveTableKeys]
);


const previewOnlyKeys = presentKeys.filter(k => !tableKeys.includes(k));
const handleSubmitVerify = async (isApprove) => {
  const confirmed = !!isApprove; // true for approve, false for reject

  if (!confirmed && !rejectValid) {
    setSnack({
      show: true,
      type: 'warning',
      message: `Please provide a clear rejection reason (${REJECT_MIN}–${DESC_LIMIT} characters).`
    });
    return;
  }

  // Build the final remark text
  const newRemarkText =
    remarks.trim() + (name.trim() ? ` – ${name.trim()}` : '');

  const payload = {
    taskId,
    remarks: newRemarkText,
    confirmed         // 👈 this is the ONLY flag backend needs
  };

  // Useful if you want to double-check in DevTools console
  console.log('[confirmApplication] payload =>', payload);

  // UI state for progress + success dialog
  setVerifyDlg({ open: false, type: null });
  setSuccessType(confirmed ? 'approve' : 'reject');
  setProceedBusy(true);
  setSubmitting(true);

  try {
    const res = await confirmApplication(payload);
    const maybeUpdatedApp = res?.data ?? res;
    const derivedStatus = confirmed ? 'CONFIRMED' : 'REJECTED';

    // Build a remark object for the timeline
    const newRemark = {
      message: newRemarkText,
      author: currentUser,
      applicationStatus: derivedStatus,
      createdOn: new Date().toISOString()
      // role: user?.role ?? 'EACOP L2'
    };

    setApp((prev) => {
  // If nothing to merge, just keep previous
  if (!prev && !maybeUpdatedApp) return prev;

  // Merge server response INTO previous app so we don't lose fields like referenceNo
  const merged =
    maybeUpdatedApp && typeof maybeUpdatedApp === 'object'
      ? { ...prev, ...maybeUpdatedApp }
      : prev;

  const existingRemarks = Array.isArray(merged?.remarks) ? merged.remarks : [];

  return {
    ...merged,
    status: merged.status || derivedStatus,
    remarks: [...existingRemarks, newRemark]
  };
});


    setProceedBusy(false);
    setOpenSuccess(true);
    setSubmitting(false);

    setSnack({
      show: true,
      type: 'success',
      message: confirmed
        ? `Approval submitted. The application has been forwarded to URA for processing (Ref: ${app.referenceNo}).`
        : `Rejection submitted. The supplier will be notified with your remarks (Ref: ${app.referenceNo}).`
    });

    setTimeout(() => {
      setOpenSuccess(false);
      nav('/verifications/eacop-verification');
    }, SUCCESS_AUTO_CLOSE_MS);
  } catch (e) {
    console.error('[handleSubmitVerify] failed', e, payload);
    setSnack({
      show: true,
      type: 'error',
      message: 'Submission failed. Please try again.'
    });
    setProceedBusy(false);
    setOpenSuccess(false);
    setSubmitting(false);
  }
};



  


    if (loading)
        return (
            <Box textAlign="center" mt={8}>
                <CircularProgress />
            </Box>
        );
    if (error)
        return (
            <Box textAlign="center" mt={8}>
                <Typography color="error" mb={2}>{error}</Typography>
                <Button variant="outlined" onClick={() => nav(-1)}>Back</Button>
            </Box>
        );
        const makePdf = () => {
          try {
            const pdf        = new jsPDF('p', 'mm', 'a4');
            const pageWidth  = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            let   y          = 12;                        // running Y-cursor
            const MARGIN     = 12;
        
          
            pdf.addImage(URALogo, 'JPEG', MARGIN, y - 2, 32, 16);
            pdf.setFont('helvetica', 'bold')
               .setFontSize(14)
               .text('EACOP – Transaction Certificate Preview', MARGIN + 38, y + 3);
            y += 18;
            pdf.setDrawColor(100).setLineWidth(0.4)
               .line(MARGIN, y, pageWidth - MARGIN, y);
            y += 6;
        
           
            const topLevelRows = objectToRows(
              {
                taskId,
                referenceNo:   app.referenceNo,
                status:        app.status,
                purpose:       app.applicationPurpose,
                createdOn:     app.createdOn,
              }
            );
            autoTable(pdf, {
              startY: y,
              margin: { left: MARGIN },
              head: [['FIELD', 'VALUE']],
              body: topLevelRows,
              styles: { fontSize: 9 },
            });
            y = pdf.lastAutoTable.finalY + 8;
        
           
            const addSection = (title, data) => {
              pdf.setFont('helvetica', 'bold').setFontSize(11).text(title, MARGIN, y);
              y += 5;
              autoTable(pdf, {
                startY: y,
                margin: { left: MARGIN },
                head: [['FIELD', 'VALUE']],
                body: objectToRows(data),
                styles: { fontSize: 8 },
                theme: 'striped',
              });
              y = pdf.lastAutoTable.finalY + 8;
            };
        
            addSection('Supplier Details',    app.supplierDetails);
            addSection('Client Details',      app.clientDetails);
            addSection('Contract Details',    app.contractDetails);
            addSection('Transaction Details', app.transactionDetails);
            pdf.setFont('helvetica', 'bold').setFontSize(11).text('Transaction Items', MARGIN, y);
  y += 5;
  autoTable(pdf, {
    startY : y,
    margin : { left: MARGIN },
    head   : [['#', 'Description', 'Amount']],
    body   : (app.transactionDetails?.transactionItems || []).map((it, i) => [
      i + 1,
      it.description || '—',
      (it.amount ?? '').toLocaleString(undefined, { minimumFractionDigits: 2 })
    ]),
    styles : { fontSize: 8 },
    theme  : 'striped'
  });
  y = pdf.lastAutoTable.finalY + 8;

 
  const { transactionItems, ...txMeta } = app.transactionDetails || {};
  addSection('Transaction Details', txMeta);

  
  pdf.setFont('helvetica', 'bold').setFontSize(11).text('Attachments', MARGIN, y);
  y += 5;
  autoTable(pdf, {
    startY : y,
    margin : { left: MARGIN },
    head   : [['#', 'File name']],
    body   : (app.attachments || []).map((a, i) => [i + 1, a.fileName]),
    styles : { fontSize: 8 },
    theme  : 'striped'
  });
  y = pdf.lastAutoTable.finalY + 8;
        
  
    if (Array.isArray(app.remarks) && app.remarks.length) {
      pdf.setFont('helvetica', 'bold').setFontSize(11).text('Remarks', MARGIN, y);
      y += 5;
      autoTable(pdf, {
        startY : y,
        margin : { left: MARGIN },
        head   : [['#', 'Author', 'Message']],
        body   : app.remarks.map((r, i) => [
          i + 1,
          r.author ?? '—',
          r.message ?? '—'
        ]),
        styles : { fontSize: 8 },
        theme  : 'striped'
      });
      y = pdf.lastAutoTable.finalY + 8;
    }
           
        
            
            pdf.setPage(1);                              
            pdf.setFontSize(8)
               .text(`© ${new Date().getFullYear()} Uganda Revenue Authority`,
                     MARGIN, pageHeight - 8);
        
            pdf.save(`${app.referenceNo || 'preview'}.pdf`);
          } catch (err) {
            console.error(err);
            alert('PDF generation failed – see console for details');
          }
        };
        const remarksArray = Array.isArray(app?.remarks) ? app.remarks : [];
const clientName =
  app?.clientDetails?.clientLegalName ||
  app?.clientDetails?.clientName || // or whatever other field you may have
  'Client';
        const txDetails = app.transactionDetails || {};
        const txDetails2 = Object.entries(txDetails).filter(([k]) => k !== 'transactionItems');
    return (
        <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100vh' }}>

            <Box
                component="img"
                src={pipelineBg}
                alt=""
                sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.3,
                    pointerEvents: 'none',
                    zIndex: -1
                }}
            />

            <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>

                 <Paper
                    elevation={3}
                    sx={{
                        px: { xs: 1.5, sm: 2 },
   py: { xs: 1.25, sm: 1.5 },
   mb: 2,
   borderRadius: 2,
   gap: 1,
                      
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                     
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
                    <Box display="flex" alignItems="center" gap={1}>
  
  
  {app.referenceNo}<Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: .2 }}>
  </Typography>
  <Chip
    label={app.status}
    size="small"
    color={
      app.status === 'Verified' ? 'success'
      : app.status === 'Rejected' ? 'error'
      : 'warning'
    }
  />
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

                <Tabs
     value={tab}
     onChange={(_, v) => {
       setTab(v);
       setVisitedTabs((prev) =>
         prev.includes(v) ? prev : [...prev, v]
       );
     }}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 2 }}
                >
                    <Tab icon={<InfoIcon fontSize="small" />} label="Summary" sx={{ minHeight: 36, py: 0, px: 1.25, fontSize: 12, gap: .5 }} />
                   <Tab icon={<TimelineIcon fontSize="small" />} label={`Transaction Items (${items.length})`}  sx={{ minHeight: 36, py: 0, px: 1.25, fontSize: 12, gap: .5 }} />
                     <Tab icon={<AttachFileIcon fontSize="small" />} label={`Attachments (${uniqueAttachments.length})`} sx={{ minHeight: 36, py: 0, px: 1.25, fontSize: 12, gap: .5 }} />
                    <Tab icon={<InfoIcon fontSize="small" />} label="Remarks" sx={{ minHeight: 36, py: 0, px: 1.25, fontSize: 12, gap: .5 }} />
                 
                </Tabs>


                {tab === 0 && (
                    <Paper
                        id="summary-pane"
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            backgroundColor: alpha('#fff', 0.9),
                            backgroundImage:
                                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
                        }}
                    >
                        <Grid container spacing={1.5}>
                            <Grid item xs={12} md={6}>
                                <Pane title="Purpose" icon={<InfoIcon />}>
                                    <Typography variant="body2">{formatEnumReadable(app.applicationPurpose)}</Typography>
                                </Pane>

                                <Pane title="Supplier Details" icon={<BusinessIcon />}>
                                    <Box sx={{ mt: 2, mb: 1 }}>
                                        {Object.entries(app.supplierDetails || {})
                                            .filter(([_, v]) => v != null && v !== '')
                                            .map(([k, v]) => (
                                                <SmartLines key={k} k={k} v={v} />
                                            ))}
                                    </Box>
                                </Pane>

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
                       <Pane title="Transaction Details" icon={<TimelineIcon />}>
                            {txDetails2.length > 0 ? (
                                txDetails2
                                .filter(([k]) => k !== 'isFirstTimeImport')
                                .map(([k, v]) => <SmartLines key={k} k={k} v={v} />)
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    — No Details provided —
                                </Typography>
                            )}
                        </Pane>

                        <Pane title={`Transaction Items (${items.length})`} icon={<TimelineIcon />}>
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
  <TableContainer component={Box} sx={{ minWidth: 760 }}>
    <Table
      size="small"
      stickyHeader
      aria-label="Transaction items"
      sx={{
           tableLayout: 'fixed',
   '& colgroup col:first-of-type': { width: 56 },

       
        '& thead th': {
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          fontWeight: 800,
          py: 0.3,
          fontSize: 11.5,
          borderBottom: theme => `1px solid ${theme.palette.primary.dark}`
        },
       
        '& thead': {
          position: 'sticky',
          top: 0,
          zIndex: 1,
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        },

       
        '& tbody td': { py: 0.5, fontSize: 12.5 },

       
        '& tbody tr:nth-of-type(odd)': {
          bgcolor: theme => theme.palette.action.hover
        },
        '& tbody tr:hover': {
          bgcolor: theme => theme.palette.action.selected
        }
      }}
    >
     

      <TableHead>
        <TableRow>
          <TableCell
            align="center"
            sx={{
              
              position: 'sticky',
              left: 0,
              zIndex: 2,
              bgcolor: 'primary.main'
            }}
          >
            View
          </TableCell>

           {tableColumns.map(col => (
   <TableCell key={col.key}>{col.label}</TableCell>
 ))}
        </TableRow>
      </TableHead>

      <TableBody>
        {items.map(rec => (
          <TableRow key={rec.instanceId ?? rec.id} hover>
           
            <TableCell
              align="center"
              sx={{
                position: 'sticky',
                left: 0,
                zIndex: 1,
                bgcolor: 'background.paper' 
              }}
            >
              <Tooltip title="Click to view full details of this item" arrow>
                <IconButton
                  size="small"
                  onClick={() => {
                    setCurrentItem(rec);
                    setItemOpen(true);
                  }}
                >
                  <VisibilityIcon sx={{ fontSize: 18 }} color="primary" />
                </IconButton>
              </Tooltip>
            </TableCell>

            {effectiveTableKeys.map(k => {
  const isMoney = MONEY_KEYS.has(k);
  const raw = rec[k];
  const value = isMoney ? fmtMoney(raw, rec.currency) : (raw ?? '');

  return (
    <TableCell
      key={k}
      align={isMoney ? 'right' : 'left'}
      title={typeof value === 'string' ? value : undefined}
      sx={{
        maxWidth: 220,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        ...(isMoney && { fontWeight: 700, color: 'primary.main' })
      }}
    >
      {value}
    </TableCell>
  );
})}

          </TableRow>
        ))}

        {items.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={tableColumns.length + 1}
              align="center"
              sx={{ py: 3, color: 'text.secondary', fontStyle: 'italic' }}
            >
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


{tab === 2 && (
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          {uniqueAttachments.length > 0 ? (
            <Grid container spacing={1.5}>
              {uniqueAttachments.map((att, i) => (
                <Grid key={i} item xs={12} sm={6}>
                  <Paper
                    variant="outlined"
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      p: 1.25,
                      borderRadius: 1.5,
                      backgroundColor: theme => theme.palette.grey[50],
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
                      <Typography variant="body2" color="text.secondary" sx={{ mb: .5, fontSize: 12.5 }}>
                        {att.fileDescription || '— No description —'}
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        sx={{ py: .25, px: 1.25 }}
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


{tab === 3 && (
  <Paper sx={{ p: 3, borderRadius: 3 }}>
    {remarksArray.length ? (
      <Timeline sx={{ p: 0 }}>
        {remarksArray.map((r, i) => (
          <TimelineItem key={i} sx={{ '&::before': { flex: 0, p: 0 } }}>
            <TimelineSeparator>...</TimelineSeparator>

            <TimelineContent sx={{ pb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                <Chip
                  label={clientName}
                  size="small"
                  color="info"
                  variant="outlined"
                  sx={{ fontWeight: 600, mr: 1 }}
                />

                {r.role && (
                  <Chip
                    label={r.role}
                    size="small"
                    color="info"
                    variant="outlined"
                    sx={{ fontWeight: 600, mr: 1 }}
                  />
                )}

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ ml: 'auto' }}
                >
                  {r.createdOn &&
                    new Date(r.createdOn).toLocaleString('en-US', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}
                </Typography>
              </Box>

              <Paper
                variant="outlined"
                sx={{
                  bgcolor: 'rgba(33,150,243,0.04)',
                  borderRadius: 2,
                  p: 1.5,
                  pl: 2,
                  borderLeft: '4px solid',
                  borderColor: 'primary.light'
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ whiteSpace: 'pre-line', color: 'text.primary' }}
                >
                  {r.message}
                </Typography>
              </Paper>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    ) : (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <ChatBubbleOutlineIcon color="disabled" sx={{ fontSize: 48, mb: 1 }} />
        <Typography variant="body2" color="text.secondary">
          — No remarks —
        </Typography>
      </Box>
    )}
  </Paper>
)}


   <Box
  sx={{
    mt: 4,
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    justifyContent: 'space-between',
    alignItems: { xs: 'flex-start', md: 'center' },
    gap: 2,
    flexWrap: 'wrap'
  }}
>
  {/* Guidance message */}
  <Stack direction="row" spacing={1} alignItems="center" sx={{ maxWidth: 520 }}>
    <InfoOutlinedIcon
      fontSize="small"
      color={allTabsVisited ? 'success' : 'warning'}
    />
    <Typography
      variant="caption"
      sx={{ fontWeight: 600 }}
      color={allTabsVisited ? 'success.main' : 'warning.main'}
    >
      {allTabsVisited
        ? 'All sections reviewed. You can now approve or reject this application.'
        : 'Please open and review all tabs (Summary, Transaction Items, Attachments, Remarks) before taking action.'}
    </Typography>
  </Stack>

  {/* Action buttons */}
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 2,
      flexWrap: 'wrap'
    }}
  >
    <Tooltip
      title="Reject the application and return it to the client with your remarks."
      arrow
      enterDelay={300}
      placement="top"
    >
      <span>
        <Button
          aria-label="Reject application"
          variant="contained"
          color="error"
          startIcon={<RejectIcon />}
          disabled={!allTabsVisited || proceedBusy || openSuccess}
          onClick={() => {
            setVerifyDlg({ open: true, type: 'reject' });
            setRemarks('');
            setName('');
          }}
        >
          Reject Application
        </Button>
      </span>
    </Tooltip>

    <Tooltip
      title="Approve and forward to URA for processing."
      arrow
      enterDelay={300}
      placement="top"
    >
      <span>
        <Button
          aria-label="Approve and forward to URA"
          variant="contained"
          color="success"
          sx={{
    bgcolor: '#2E7D32',
    '&:hover': { bgcolor: '#1B5E20' }
  }}
          startIcon={<ApproveIcon />}
          disabled={!allTabsVisited || proceedBusy || openSuccess}
          onClick={() => {
            setVerifyDlg({ open: true, type: 'approve' });
            setRemarks('');
            setName('');
          }}
        >
          Approve &amp; Forward to URA
        </Button>
      </span>
    </Tooltip>
  </Box>
</Box>

            </Box>


            <Dialog
  open={verifyDlg.open}
  onClose={() => setVerifyDlg({ open: false, type: null })}
  maxWidth="sm"
  fullWidth
  TransitionComponent={Slide}
  TransitionProps={{ direction: 'up' }}
  aria-labelledby="verify-title"
  PaperProps={{
    sx: {
      borderRadius: 0,
      boxShadow: '0 8px 32px 0 #1976d222',
      background: 'rgba(255,255,255,0.98)'
    }
  }}
>
 
  <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
    <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
    <DialogTitle
      id="verify-title"
      sx={{ p: 0, fontWeight: 800, fontSize: { xs: 18, sm: 20 }, color: 'primary.main' }}
    >
      {verifyDlg.type === 'approve' ? 'Approve Application' : 'Reject Application'}
    </DialogTitle>
  </Box>

  <Box
    sx={{
      height: 3,
      width: '100%',
      background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)',
      mb: 2,
      borderRadius: 2,
      boxShadow: '0 1px 7px #2196f33c'
    }}
  />

  
    <DialogContent dividers sx={{ pb: 1.5 }}>
    <DialogContentText sx={{ mb: 1.5, fontSize: 13 }}>
      {verifyDlg.type === 'approve'
        ? 'You are about to approve this application and forward it to URA for processing. This action will be recorded in the audit trail together with your remarks (if provided).'
        : 'You are about to reject this application. The supplier will see your remarks in the portal and the application will not proceed further until they address them.'}
    </DialogContentText>

    <TextField
  label={verifyDlg.type === 'approve' ? 'Remarks (optional)' : 'Rejection Reason *'}
  fullWidth
  multiline
  rows={3}
  value={remarks}
  onChange={e => {
    const value = (e.target.value || '').slice(0, DESC_LIMIT); 
    setRemarks(value);
  }}
  inputProps={{ maxLength: DESC_LIMIT }} 
  required={verifyDlg.type === 'reject'}
  helperText={
    verifyDlg.type === 'reject'
      ? `${trimmedRemarks.length}/${DESC_LIMIT} (min ${REJECT_MIN}) — provide a clear, specific reason to enable Reject`
      : `${remarks.length}/${DESC_LIMIT} characters (optional, for audit trail)`
  }
  error={verifyDlg.type === 'reject' && !rejectValid}
/>


    <TextField
      label="Your name (optional)"
      fullWidth
      sx={{ mt: 1.5 }}
      value={name}
      onChange={e => setName(e.target.value)}
      helperText="If provided, your name will be appended to the remarks for traceability."
    />
  </DialogContent>

  <DialogActions
    sx={{
      py: 2,
      px: 2.5,
      bgcolor: 'grey.50',
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0
    }}
  >
    <Button onClick={() => setVerifyDlg({ open: false, type: null })}>
      Cancel
    </Button>

    <Button
      variant="contained"
      sx={{
    bgcolor: '#2E7D32',
    '&:hover': { bgcolor: '#1B5E20' }
  }}
      color={verifyDlg.type === 'approve' ? 'success' : 'error'}
      disabled={submitting || (verifyDlg.type === 'reject' && !rejectValid)}
      startIcon={
        submitting ? <HourglassEmptyIcon /> :
        verifyDlg.type === 'approve' ? <CheckCircleIcon /> : <CancelIcon />
      }
      onClick={async () => {
        await handleSubmitVerify(verifyDlg.type === 'approve');
      }}
    >
      {submitting
        ? 'Submitting…'
        : verifyDlg.type === 'approve'
          ? 'Confirm Approval'
          : 'Confirm Rejection'}
    </Button>
  </DialogActions>


  
  {verifyDlg.justDone && (
    <Fade in>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          bgcolor: 'rgba(255,255,255,0.8)',
          zIndex: 1200
        }}
      >
        {verifyDlg.type === 'approve' ? (
          <CheckCircleIcon sx={{ fontSize: 72, color: 'success.main' }} />
        ) : (
          <CancelIcon sx={{ fontSize: 72, color: 'error.main' }} />
        )}
      </Box>
    </Fade>
  )}
</Dialog>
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
      <Grid container spacing={1.5}>
       
        {previewOnlyKeys?.length > 0 &&
          previewOnlyKeys.map((k) => (
            <DisplayPair key={`preview-${k}`} label={toHeaderLabel(k)} value={fmt(currentItem[k])} />
          ))}

    
        {amount && <DisplayPair label="AMOUNT" value={amount} />}
        {'unitPrice' in currentItem && <DisplayPair label="UNIT PRICE" value={unitPrice} />}

       
        {entries
  .filter(([k]) => {
    if (k === 'efrisCode' && !showEfrisColumn) return false;
    return !['description','amount','unitPrice', 'benefits', 'hsCode'].includes(k);
  })
  .map(([k, v]) => (
    <DisplayPair key={k} label={labelise(k)} value={k === 'hsCode' ? v : fmt(v)} />
  ))}


       
        {/* {'hsCode' in currentItem && (
          <DisplayPair label="CODE DESCRIPTION" value={currentItem.hsCode} full />
        )} */}

       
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

      
        {Array.isArray(currentItem.benefits) && currentItem.benefits.length > 0 && (
          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
              BENEFITS
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap' }}>
              {currentItem.benefits.map((b) => (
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

 
 <DialogActions
  sx={{
    py: 2,
    px: 2.5,
    bgcolor: 'grey.50',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0
  }}
>
  <Button onClick={() => setVerifyDlg({ open: false, type: null })}>
    Cancel
  </Button>

  <Button
    variant="outlined"
    disabled={submitting}
    onClick={goToList}
  >
    Return to List
  </Button>

  <Button
    variant="contained"
    color={verifyDlg.type === 'approve' ? 'success' : 'error'}
    disabled={submitting || (verifyDlg.type === 'reject' && !rejectValid)}
    startIcon={
      submitting ? <HourglassEmptyIcon /> :
      verifyDlg.type === 'approve' ? <CheckCircleIcon /> : <CancelIcon />
    }
    onClick={async () => {
      await handleSubmitVerify(verifyDlg.type === 'approve');
    }}
  >
    {submitting
      ? 'Submitting…'
      : verifyDlg.type === 'approve'
        ? 'Confirm Approval'
        : 'Confirm Rejection'}
  </Button>
</DialogActions>
</Dialog>


<Dialog
  open={proceedBusy || openSuccess}
  TransitionComponent={Slide}
  keepMounted
  disableEscapeKeyDown
  fullWidth={false}
  aria-labelledby="result-dialog-title"
  aria-describedby="result-dialog-desc"
  PaperProps={{
    sx: {
      width: { xs: '92vw', sm: 420 },
      borderRadius: 3,
      borderTop: '6px solid',
      borderColor: proceedBusy ? 'primary.main' : outcomeColor,
      p: { xs: 2, sm: 3 },
      textAlign: 'center',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      background: (theme) => alpha(theme.palette.background.paper, 0.9),
      border: (theme) => `1px solid ${alpha(theme.palette.divider, 0.5)}`,
      boxShadow: '0 18px 60px rgba(0,0,0,.25)'
    }
  }}
  BackdropProps={{
    sx: {
      backdropFilter: 'blur(2px)',
      WebkitBackdropFilter: 'blur(2px)',
      backgroundColor: (theme) => alpha(theme.palette.common.black, 0.35)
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
      letterSpacing: 0.2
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
      animation: 'pulseBar 2.2s ease-in-out infinite'
    }}
  />

  <DialogContent id="result-dialog-desc" sx={{ p: 0 }}>
    {proceedBusy ? (
      <Stack alignItems="center" spacing={2}>
        <Box sx={{ position: 'relative', width: 84, height: 84 }}>
          <CircularProgress size={84} thickness={4} />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <HourglassEmptyIcon
              sx={{ fontSize: 36, color: 'primary.main', opacity: 0.9 }}
            />
          </Box>
        </Box>

        <Typography
          variant="subtitle1"
          fontWeight={700}
          sx={{ letterSpacing: 0.3, color: 'primary.main' }}
        >
          Submitting decision to URA…
        </Typography>

        <Typography
          variant="body2"
          sx={{ fontWeight: 500, color: 'text.primary' }}
        >
          We are securely recording your verification decision and updating the
          worklist.
        </Typography>

        <Typography variant="caption" color="text.secondary">
          Please do not close or refresh this window while the submission is in
          progress.
        </Typography>
      </Stack>
    ) : (
      <>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
          {isApproveResult ? (
            <CheckCircleIcon
              sx={{ fontSize: 84, color: 'success.main', opacity: 0.95 }}
            />
          ) : (
            <CancelIcon
              sx={{ fontSize: 84, color: 'error.main', opacity: 0.95 }}
            />
          )}
        </Box>

        <Typography
          variant="h6"
          gutterBottom
          sx={{
            color: outcomeColor,
            fontWeight: 700,
            letterSpacing: 0.2
          }}
        >
          {outcomeTitle}
        </Typography>

        <Stack
          direction="row"
          spacing={1}
          justifyContent="center"
          alignItems="center"
          sx={{ mb: 0.75 }}
        >
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, color: 'text.primary' }}
          >
            Reference:
          </Typography>
          <Typography
            component="span"
            variant="body2"
            sx={{ fontWeight: 800 }}
          >
            {app?.referenceNo ?? '—'}
          </Typography>
          <Chip
            size="small"
            label={outcomeLabel}
            color={isApproveResult ? 'success' : 'error'}
            variant="outlined"
            sx={{ ml: 0.5, fontWeight: 700, borderRadius: 999 }}
          />
        </Stack>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: 'center', mb: 1 }}
        >
          {isApproveResult
            ? 'Your approval has been recorded and forwarded to URA for processing. This application will move off your pending verification worklist.'
            : 'Your rejection decision and remarks have been recorded and will be made available to the supplier. The application will appear in their portal with a REJECTED status and your reason.'}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ textAlign: 'center', display: 'block' }}
        >
          You will be redirected back to the verification worklist automatically
          once the update is complete.
        </Typography>
      </>
    )}
  </DialogContent>
  {!proceedBusy && (
  <DialogActions sx={{ pt: 2, justifyContent: 'center' }}>
    <Button
      variant="contained"
      onClick={goToList}
      sx={{ fontWeight: 800, px: 3, borderRadius: 2 }}
    >
      Back to List
    </Button>
  </DialogActions>
)}
</Dialog>



<style>{`
@keyframes pulseBar {
  0% { opacity: .8; transform: scaleX(.98); }
  50% { opacity: 1; transform: scaleX(1); }
  100% { opacity: .8; transform: scaleX(.98); }
}
`}</style>

   

<Snackbar
  open={snack.show}
  anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
  autoHideDuration={snack.autoHideDuration ?? 3000}
  onClose={() => setSnack({ ...snack, show: false })}
  sx={{
    mt: 1.5,
    '& .MuiPaper-root': {
      borderRadius: 2,
      boxShadow: '0 10px 30px rgba(0,0,0,0.18)'
    }
  }}
>
  <Alert
    severity={snack.type}
    variant="filled"
    sx={{ width: '100%', fontWeight: 700 }}
    iconMapping={{
      success: <CheckCircleIcon fontSize="inherit" />,
      error: <CancelIcon fontSize="inherit" />
    }}
  >
    {snack.message ??
      (snack.type === 'success'
        ? 'Action completed successfully.'
        : 'Something went wrong.')}
  </Alert>
</Snackbar>

        </Box>
    );
}

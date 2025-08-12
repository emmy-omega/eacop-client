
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
    DialogContent,
    DialogActions,
    TextField,
    Divider,
    Snackbar,Stack,
    Alert,
    useTheme,styled,Chip,
    alpha
} from '@mui/material';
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


    // keys we never want to show at all
const HIDDEN_TX_FIELDS = ['instanceId', 'customsDuty', 'itemType', 'reviews'];

/** All keys that appear *and* have a non-empty value anywhere              */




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
            p: 3,
            mb: 3,
            position: 'relative',
            border: '1px solid',
            borderColor: 'grey.200',
            borderRadius: 2,
            backgroundColor: alpha('#fff', 0.9),
            backgroundImage:
                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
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
            <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                {title}
            </Typography>
        </Box>
        {children}
    </Paper>
);
function downloadBase64(base64Data, fileName, mimeType) {
  // build a data: URL from the parts
  const href = `data:${mimeType};base64,${base64Data}`;

  // create a temporary <a> to trigger the download
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;

  // For Firefox it’s necessary to add it into the DOM
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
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
const formatKeyLabel = (str = '') =>
    str.replace(/([A-Z])/g, ' $1')
        .replace(/[_\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();

        const prettyKey = raw => {
          // 1 .  split the path into pieces without the indexes
          const parts = raw
            .replace(/\[(\d+)]/g, (_, n) => `|${+n + 1}`)   //  [0] → |1
            .split(/[.|]/);
        
          // 2 .  camelCase / snake_case → Title Case
          const toTitle = s =>
            s
              .replace(/([a-z0-9])([A-Z])/g, '$1 $2')          // camel → camel split
              .replace(/[_\-]+/g, ' ')                         // snake / kebab
              .replace(/\b\w/g, c => c.toUpperCase())          // Title Case
              .trim();
        
          // 3 .  assemble a concise label
          const labelParts = parts.map(p =>
            /^\d+$/.test(p) ? `Item ${p}` : toTitle(p)
          );
        
          // Common prefixes you don’t want to show to the user
          const blacklist = new Set([
            'Transaction Details',
            'Supplier Details',
            'Client Details',
            'Contract Details'
          ]);
        
          // Drop leading “Transaction Details”, “Supplier Details”, etc.
          while (labelParts.length && blacklist.has(labelParts[0])) labelParts.shift();
        
          return labelParts.join(' – ');
        };
        /** Recursively flattens an object so it can be fed to autoTable */
        const objectToRows = (obj, prefix = '') =>
          Object.entries(obj ?? {}).flatMap(([k, v]) => {
            const key = prefix ? `${prefix}.${k}` : k;
        
            // ── 1.  Arrays ──────────────────────────────────────────────────────────
            if (Array.isArray(v)) {
              if (!v.length) return [[key, '—']];
        
              // ◽ a) all primitives  → one comma-separated line
              if (v.every(item => item === null || typeof item !== 'object')) {
                return [[key, v.map(item => String(item)).join(', ')]];   // "1, 2, 3"
              }
        
              // ◽ b) array of objects → recurse with index notation
              return v.flatMap((item, idx) => objectToRows(item, `${key}[${idx}]`));
            }
        
            // ── 2.  Nested object → recurse
            if (typeof v === 'object' && v !== null) {
              return objectToRows(v, key);
            }
        
            // ── 3.  Primitive value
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
    const [itemOpen, setItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const previewRef = useRef(null);
    const [verifyDlg, setVerifyDlg] = useState({ open: false, type: null });
    const [remarks, setRemarks] = useState('');
    const [name, setName] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [snack, setSnack] = useState({ show: false, type: 'success' });

   
      const uniqueAttachments = useMemo(() => {
        // if app isn't loaded yet, return an empty list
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
      return [...set];                    // → array keeps order of first occurrence
    }, [items]);

    // Anything in CORE_KEYS that is also present
const coreInData = CORE_KEYS.filter(k => presentKeys.includes(k));

// Whatever is left (sorted by first appearance)
const extraKeys  = presentKeys.filter(k => !coreInData.includes(k));

// Final sequence shown in <Table>:  core first, then the rest
const tableKeys  = [...coreInData, ...extraKeys];

const tableColumns = useMemo(
  () =>
    tableKeys.map(k => ({
      key: k,
      label: toHeaderLabel(k)        // re-uses your helper
    })),
  [tableKeys]
);

const previewOnlyKeys = presentKeys.filter(k => !tableKeys.includes(k));
    const submitVerification = async (confirmed) => {
      const newRemarkText = remarks.trim() + (name.trim() ? ` – ${name.trim()}` : '');
      const payload = {
        taskId,
        confirmed,
        remarks: newRemarkText // <-- as string, as backend expects!
      };
      console.log("[submitVerification] Submitting payload:", JSON.stringify(payload, null, 2));
      setSubmitting(true);
      try {
        await confirmApplication(payload);
    
        // Update local UI remarks history for audit trail
        const newRemark = {
          message: newRemarkText,
          author: currentUser,
          applicationStatus: confirmed ? "CONTRACTOR_VERIFIED" : "REJECTED",
          // instanceId: ... // optional
        };
        setApp(prev =>
          prev
            ? { ...prev, remarks: [...(Array.isArray(prev.remarks) ? prev.remarks : []), newRemark] }
            : prev
        );
    
        if (confirmed) {
          setSnack({
            show: true,
            type: 'success',
            message: `Application ${app.referenceNo} has been successfully sent to EACOP for verification.`
          });
        } else {
          setSnack({
            show: true,
            type: 'error',
            message: `Application ${app.referenceNo} was rejected for reason "${remarks.trim()}" and sent back to L2 Supplier.`
          });
        }
        setTimeout(() => nav('/verifications/eacop-verification'), 2500);
      } catch (e) {
        console.error('[submitVerification] Submission failed:', e, payload);
        alert('Submission failed – please try again.');
      } finally {
        setSubmitting(false);
        setVerifyDlg({ open: false, type: null });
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
        
            /* ---------- HEADER / HERO ---------- */
            pdf.addImage(URALogo, 'JPEG', MARGIN, y - 2, 32, 16);
            pdf.setFont('helvetica', 'bold')
               .setFontSize(14)
               .text('EACOP – Transaction Certificate Preview', MARGIN + 38, y + 3);
            y += 18;
            pdf.setDrawColor(100).setLineWidth(0.4)
               .line(MARGIN, y, pageWidth - MARGIN, y);
            y += 6;
        
            /* ---------- TOP-LEVEL FIELDS ---------- */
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
        
            /* helper to add an object section quickly */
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

  /* ---------- TRANSACTION META (everything except items) ---------- */
  // clone without the huge array so objectToRows stays readable
  const { transactionItems, ...txMeta } = app.transactionDetails || {};
  addSection('Transaction Details', txMeta);

  /* ---------- ATTACHMENTS (file names only) ---------- */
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
        
   /* ---------- REMARKS (if any) ---------- */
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
           
        
            /* ---------- FOOTER ---------- */
            pdf.setPage(1);                               // go back to first page
            pdf.setFontSize(8)
               .text(`© ${new Date().getFullYear()} Uganda Revenue Authority`,
                     MARGIN, pageHeight - 8);
        
            pdf.save(`${app.referenceNo || 'preview'}.pdf`);
          } catch (err) {
            console.error(err);
            alert('PDF generation failed – see console for details');
          }
        };
        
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
                    <Box display="flex" alignItems="center" gap={1}>
  
  <Typography variant="h6" fontWeight={700}>
  {app.referenceNo}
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
                    onChange={(_, v) => setTab(v)}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 3 }}
                >
                    <Tab icon={<InfoIcon />} label="Summary" />
                   
                    
                    <Tab icon={<TimelineIcon />} label={`Transaction Items (${items.length})`}  />
                    <Tab icon={<AttachFileIcon />} label={`Attachments (${(app.attachments || []).length})`} />
                    <Tab icon={<InfoIcon />} label="Remarks" />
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
                        <Grid container spacing={2}>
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


            


                {/* {tab === 2 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )} */}


                {/* {tab === 3 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )} */}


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
                        <Box overflow="auto">
                                <TableContainer component={Paper} elevation={1} sx={{ minWidth: 800 }}>
                                    <Table size="small" stickyHeader
                                        sx={{
                                            '& th': { bgcolor: theme.palette.background.default, fontWeight: 'bold', py: 1.5 },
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
    <TableRow key={rec.instanceId ?? rec.id}>
      {/* view-button column */}
      <TableCell align="center">
        <IconButton size="small" onClick={() => { setCurrentItem(rec); setItemOpen(true); }}>
          <VisibilityIcon fontSize="small" />
        </IconButton>
      </TableCell>

      {/* data cells */}
      {tableKeys.map(k => {
        const isMoney = ['amount', 'unitPrice', 'dutiableInvoiceValue'].includes(k);
        const raw      = rec[k];
        const value    = isMoney && raw != null
          ? `${rec.currency || ''} ${Number(raw).toLocaleString()}`
          : raw ?? '';

        return (
          <TableCell
            key={k}
            align={isMoney ? 'right' : 'left'}
            sx={isMoney ? { fontWeight: 600, color: 'primary.main' } : {}}
          >
            {value}
          </TableCell>
        );
      })}
    </TableRow>
  ))}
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
            <Grid container spacing={2}>
              {uniqueAttachments.map((att, i) => (
                <Grid key={i} item xs={12} sm={6}>
                  <Paper
                    variant="outlined"
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      p: 2,
                      borderRadius: 2,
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


{tab === 3 && (
  <Paper sx={{ p: 3, borderRadius: 3 }}>
    {(Array.isArray(app.remarks) ? app.remarks : []).length ? (
      <Timeline sx={{ p: 0 }}>
        {app.remarks.map((r, i) => (
          <TimelineItem key={i} sx={{ '&::before': { flex: 0, p: 0 } }}>
            {/* dot + connector */}
            <TimelineSeparator>
              <TimelineDot
                sx={{
                  bgcolor: 'primary.main',
                  color: '#fff',
                  width: 36,
                  height: 36,
                  fontSize: 16,
                  fontWeight: 700
                }}
              >
                {r.author?.charAt(0).toUpperCase() || '?'}
              </TimelineDot>
              {i < app.remarks.length - 1 && <TimelineConnector />}
            </TimelineSeparator>

            {/* content */}
            <TimelineContent sx={{ pb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mr: 1 }}>
                  {/* {r.author} */}
                  {/* {app.clientDetails.clientLegalName} */}
                 { <Chip
                    label={app.clientDetails.clientLegalName}
                    size="small"
                    color="info"
                    variant="outlined"
                    sx={{ fontWeight: 600, mr: 1 }}
                  />}
                </Typography>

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
  {app.createdOn &&
    new Date(app.createdOn).toLocaleString('en-US', {
      day:    '2-digit',   
      month:  'short',     
      year:   'numeric',   
      hour:   'numeric',   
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
        <ChatBubbleOutlineIcon
          color="disabled"
          sx={{ fontSize: 48, mb: 1 }}
        />
        <Typography variant="body2" color="text.secondary">
          — No remarks —
        </Typography>
      </Box>
    )}
  </Paper>
)}


                <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
                    <Button
                        variant="contained" color="error" startIcon={<RejectIcon />}
                        onClick={() => {
                            setVerifyDlg({ open: true, type: 'reject' });
                            setRemarks(''); setName('');
                        }}
                    >
                        Reject
                    </Button>
                    <Button
                        variant="contained" color="success" startIcon={<ApproveIcon />}
                        onClick={() => {
                            setVerifyDlg({ open: true, type: 'approve' });
                            setRemarks(''); setName('');
                        }}
                    >
                        Approve
                    </Button>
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
  {/* ---- header ---- */}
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

  {/* ---- body ---- */}
  <DialogContent dividers sx={{ pb: 3 }}>
    <TextField
      label={
        verifyDlg.type === 'approve'
          ? 'Remarks (optional)'
          : 'Reason (required) *'
      }
      fullWidth
      multiline
      rows={3}
      value={remarks}
      onChange={e => setRemarks(e.target.value)}
      required={verifyDlg.type === 'reject'}
    />

    <TextField
      label="Your name (optional)"
      fullWidth
      sx={{ mt: 2 }}
      value={name}
      onChange={e => setName(e.target.value)}
    />
  </DialogContent>

  {/* ---- actions ---- */}
  <DialogActions
    sx={{
      py: 2,
      px: 2.5,
      bgcolor: 'grey.50',
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0
    }}
  >
    <Button onClick={() => setVerifyDlg({ open: false, type: null })}>Cancel</Button>

    <Button
      variant="contained"
      color={verifyDlg.type === 'approve' ? 'success' : 'error'}
      disabled={submitting || (verifyDlg.type === 'reject' && !remarks.trim())}
      startIcon={
        submitting ? <HourglassEmptyIcon /> :
        verifyDlg.type === 'approve' ? <CheckCircleIcon /> : <CancelIcon />
      }
      onClick={async () => {
        await submitVerification(verifyDlg.type === 'approve');
        // quick “done” icon/animation, then auto-close
        setVerifyDlg(v => ({ ...v, justDone: true }));
        setTimeout(() => setVerifyDlg({ open: false, type: null }), 1000);
      }}
    >
      {submitting
        ? 'Submitting…'
        : verifyDlg.type === 'approve'
          ? 'Approve'
          : 'Reject'}
    </Button>
  </DialogActions>

  {/* ---- mini success/error overlay ---- */}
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
            <Modal
  open={itemOpen}
  onClose={() => setItemOpen(false)}
  closeAfterTransition
  slots={{ backdrop: Backdrop }}
  slotProps={{ backdrop: { timeout: 400 } }}
>
  
  <Fade in={itemOpen}>
    <CardShell
      sx={{
        width: { xs: '90vw', sm: 520 },
        maxHeight: '85vh',
        overflow: 'hidden',
        borderRadius: 0,
        boxShadow: '0 8px 32px 0 #1976d222',
        bgcolor: 'rgba(255,255,255,0.98)',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* inside the modal body */}
{previewOnlyKeys.map(k => (
  <DisplayPair key={k} label={toHeaderLabel(k)} value={fmt(currentItem[k])} />
))}

      {/* Header … accent bar stays the same */}
      <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
        <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
        <Typography
          variant="h6"
          sx={{ flexGrow: 1, fontWeight: 800, letterSpacing: 0.2, color: 'primary.main' }}
        >
          Item&nbsp;Details
        </Typography>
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

      {/* ---------- Scrollable Body ---------- */}
      <Box sx={{ px: 4, pb: 3, flexGrow: 1, overflowY: 'auto' }}>
        {currentItem && Object.keys(currentItem).length ? (
          <Grid container spacing={2}>
            {/* 1 ▸ Amount / Unit price -------------------------------- */}
            {currentItem.amount && (
              <DisplayPair label="AMOUNT" value={fmt(currentItem.amount)} />
            )}
            {'unitPrice' in currentItem && (
              <DisplayPair label="UNIT PRICE" value={fmt(currentItem.unitPrice)} />
            )}

            {/* 2 ▸ Other simple fields ------------------------------- */}
            {Object.entries(currentItem).filter(
              ([k]) => !['amount', 'unitPrice', 'description', 'benefits', 'hsCode'].includes(k)
            )
            .map(([k, v]) => (
              <DisplayPair
                key={k}
                label={k === 'hsCode' ? 'CODE DESCRIPTION' : labelise(k)}
                value={k === 'hsCode' ? v : fmt(v)}
              />
            ))}

            {/* 3 ▸ User description (full-width) --------------------- */}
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

            {/* 4 ▸ Benefits chips (full-width) ----------------------- */}
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                BENEFITS
              </Typography>
              {Array.isArray(currentItem.benefits) && currentItem.benefits.length ? (
                <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap' }}>
                  {currentItem.benefits.map(b => (
                    <Chip
                      key={b}
                      label={b}
                      size="small"
                      color="success"
                      variant="outlined"
                      sx={{ fontWeight: 600, mb: 0.5 }}
                    />
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  — None —
                </Typography>
              )}
            </Grid>
          </Grid>
        ) : (
          <Typography variant="body2" color="text.secondary">
            — No details available —
          </Typography>
        )}
      </Box>

      <Divider sx={{ m: 0 }} />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          py: 1,
          px: 1,
          bgcolor: 'grey.50'
        }}
      >
        <Button
          onClick={() => setItemOpen(false)}
          variant="contained"
          sx={{
            borderRadius: 2,
            fontWeight: 700,
            minWidth: 98,
            background: 'linear-gradient(93deg,#2463eb 40%,#1976d2 100%)',
            '&:hover': {
              background: 'linear-gradient(93deg,#1976d2 10%,#2463eb 100%)'
            }
          }}
        >
          Close
        </Button>
      </Box>
    </CardShell>
  </Fade>
</Modal>

   

            <Snackbar
                open={snack.show}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                autoHideDuration={2500}
                onClose={() => setSnack({ ...snack, show: false })}
            >
                <Alert
                    severity={snack.type}
                    variant="filled"
                    sx={{ width: '100%' }}
                    icon={snack.type === 'success' ? <ApproveIcon fontSize="inherit" /> : <RejectIcon fontSize="inherit" />}
                >
                    {snack.type === 'success'
                        ? 'Application approved and forwarded to URA.'
                        : 'Application rejected — an email has been sent to the owner.'}
                </Alert>
            </Snackbar>
        </Box>
    );
}


import React, { useEffect, useState, useMemo ,forwardRef } from 'react';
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
    Snackbar,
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
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { useParams, useNavigate } from 'react-router-dom';

import {
    getApplicationByTask,
    confirmApplication
} from '../VerificationApis';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineBg from 'assets/images/eacop_client_background_image.png';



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
    const { taskId } = useParams();
    const nav = useNavigate();
    const theme = useTheme();
    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [tab, setTab] = useState(0);
    const [itemOpen, setItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);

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
   
    
   
    const cols = allCols.filter(c => !['instanceId', 'reviews'].includes(c));
    const tableColumns = [
        { key: 'productType', label: 'PRODUCT TYPE' },
        { key: 'description', label: 'USER DESCRIPTION' },
        { key: 'efrisCode', label: 'EFRIS CODE' },
        { key: 'hsCode', label: 'CODE DESCRIPTION' },
        { key: 'measureUnit', label: 'MEASURE UNIT' },
        { key: 'unitPrice', label: 'UNIT PRICE' },
        { key: 'quantity', label: 'QUANTITY' },
        { key: 'amount', label: 'AMOUNT' },
        { key: 'entryNumber', label: 'MODE OF IMPORTATION' }
    ];
    const columns2 = dataCols.filter(col => col !== 'currency');

    const downloadJSON = () => {
        const blob = new Blob([JSON.stringify(app, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${app.referenceNo}.json`;
        a.click();
    };

    const exportPDF = async () => {
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        doc.setFontSize(14).text('CONTRACTOR VERIFICATION', 40, 50);
        doc.setFontSize(11)
            .text(`Task ID   : ${taskId}`, 40, 80)
            .text(`Reference : ${app.referenceNo}`, 40, 95)
            .text(`Status    : ${app.status}`, 40, 110);
        const node = document.getElementById('summary-pane');
        if (node) {
            const canvas = await html2canvas(node, { scale: 1, backgroundColor: '#fff' });
            const img = canvas.toDataURL('image/png');
            const w = 500;
            const h = (canvas.height / canvas.width) * w;
            doc.addImage(img, 'PNG', 40, 140, w, h);
        }
        doc.save(`task-${taskId}.pdf`);
    };

    const submitVerification = async (confirmed) => {
        const payload = {
            taskId,
            confirmed,
            remarks: remarks.trim() + (name.trim() ? ` – ${name.trim()}` : '')
        };
        setSubmitting(true);
        try {
            await confirmApplication(payload);    // <-- new endpoint
            // dynamic confirmation:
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
            console.error(e);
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
                        p: 2,
                        mb: 3,
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: 3,
                        background: 'linear-gradient(135deg,#2196F3 0%,#FFF59D 100%)',
                        color: '#fff'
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
                        <IconButtonCircle onClick={exportPDF} sx={{ ml: 1 }}>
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
                                txDetails2.map(([k, v]) => <SmartLine key={k} k={k} v={v} />)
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
                                            {items.map(it => (
                                                <TableRow key={it.instanceId} hover>
                                                    <TableCell align="center">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => {
                                                                setCurrentItem(it);
                                                                setItemOpen(true);
                                                            }}
                                                        >
                                                            <VisibilityIcon fontSize="small" />
                                                        </IconButton>
                                                    </TableCell>
                                                    {tableColumns.map(col => {
                                                        if (col.key === 'amount') {
                                                            const currency = it.currency || '';
                                                            const amt = it.amount != null ? Number(it.amount).toLocaleString() : '';
                                                            return (
                                                                <TableCell key={col.key} align="right" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                                                    {currency && amt ? `${currency} ${amt}` : ''}
                                                                </TableCell>
                                                            );
                                                        }
                                                        if (col.key === 'unitPrice') {
                                                            // Concatenate currency for unit price if available, and format
                                                            const currency = it.currency || '';
                                                            const up = it.unitPrice != null ? Number(it.unitPrice).toLocaleString() : '';
                                                            return (
                                                                <TableCell key={col.key}>
                                                                    {currency && up ? `${currency} ${up}` : up}
                                                                </TableCell>
                                                            );
                                                        }
                                                        return (
                                                            <TableCell key={col.key}>
                                                                {it[col.key] ?? ''}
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
                        onClick={() => downloadBase64(att.content, att.fileName, att.mimeType)}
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
                            app.remarks.map((r, i) => (
                                <Box key={i} sx={{ mb: 2 }}>
                                    <Typography variant="subtitle2" fontWeight={600}>
                                        {r.author}&nbsp;—&nbsp;
                                        <Typography component="span" color="text.secondary">
                                            {new Date(r.timestamp).toLocaleString()}
                                        </Typography>
                                    </Typography>
                                    <Typography variant="body2" sx={{ ml: 2 }}>{r.message}</Typography>
                                    {i < app.remarks.length - 1 && <Divider sx={{ my: 2 }} />}
                                </Box>
                            ))
                        ) : (
                            <Typography variant="body2">— No remarks —</Typography>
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


            <Dialog open={verifyDlg.open} onClose={() => setVerifyDlg({ open: false, type: null })} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {verifyDlg.type === 'approve' ? 'Approve Application' : 'Reject Application'}
                </DialogTitle>
                <Divider />
                <DialogContent dividers>
                    <TextField
                        label={verifyDlg.type === 'approve'
                            ? 'Remarks (optional)' : 'Reason (required) *'}
                        fullWidth multiline rows={3}
                        value={remarks}
                        onChange={e => setRemarks(e.target.value)}
                        required={verifyDlg.type === 'reject'}
                    />
                    <TextField
                        label="Your name (optional)"
                        fullWidth sx={{ mt: 2 }}
                        value={name}
                        onChange={e => setName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setVerifyDlg({ open: false, type: null })}>Cancel</Button>
                    <Button
                        variant="contained"
                        color={verifyDlg.type === 'approve' ? 'success' : 'error'}
                        disabled={submitting || (verifyDlg.type === 'reject' && !remarks.trim())}
                        onClick={() => submitVerification(verifyDlg.type === 'approve')}
                    >
                        {submitting
                            ? 'Submitting…'
                            : verifyDlg.type === 'approve'
                                ? 'Approve'
                                : 'Reject'}
                    </Button>
                </DialogActions>
            </Dialog>


            <Modal open={itemOpen} onClose={() => setItemOpen(false)}>
                <CardShell>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" flexGrow={1}>Item Details</Typography>
                        <IconButton size="small" onClick={() => setItemOpen(false)}><CloseIcon /></IconButton>
                    </Box>
                    <Divider />
                    <Box sx={{ maxHeight: 400, overflowY: 'auto', mt: 2 }}>
                        {currentItem && Object.entries(currentItem).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Box>
                </CardShell>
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

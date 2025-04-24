// src/pages/ClientCustomerStep.jsx
import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Snackbar,
    Alert,
    CircularProgress,
    Divider
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import TinValidateApi from '../apis/TinValidationApi'; // adjust path if needed

/* -------------------------------------------------- */
/*  Fixed data for L1 suppliers (auto-populated)      */
/* -------------------------------------------------- */
const L1_PRESET = {
    clientApplicantLevel: 'L1',
    clientTIN: '1000308962',
    clientLegalName: 'EACOP Ltd',
    clientEmailAddress: 'info@eacop.com',
    phoneNumber: '03174749223'
};

const tinRegex = /^\d{10}$/;
const numericRegex = /^\d*$/;

/* ================================================== */
const ClientCustomerStep = ({ formData, setFormData, onNext, onBack }) => {
    const supplierLevel = formData.supplierDetails?.applicantLevel || ''; // comes from previous step

    /* State flags */
    const [tinValidated, setTinValidated] = useState(false);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ open: false, msg: '', sev: 'error' });
    const [openInfo, setOpenInfo] = useState(false);

    /* Client detail shortcut */
    const client = formData.clientDetails ?? {};

    /* ---------- Initialise on supplier level change ------------------- */
    useEffect(() => {
        if (supplierLevel === 'L1') {
            /* Auto-populate, nothing editable */
            setFormData((prev) => ({ ...prev, clientDetails: { ...L1_PRESET } }));
            setTinValidated(true);
        } else if (supplierLevel === 'L2') {
            /* Reset fields for manual TIN entry */
            setFormData((prev) => ({
                ...prev,
                clientDetails: {
                    clientApplicantLevel: 'L1',
                    clientTIN: '',
                    clientLegalName: '',
                    clientEmailAddress: '',
                    phoneNumber: ''
                }
            }));
            setTinValidated(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [supplierLevel]);

    /* ----------------- TIN validation for L2 path --------------------- */
    const handleValidateTin = async () => {
        const tin = client.clientTIN?.trim();
        if (!tinRegex.test(tin)) {
            setAlert({
                open: true,
                sev: 'warning',
                msg: 'Enter a 10-digit TIN before validating.'
            });
            return;
        }
        setLoading(true);
        try {
            const res = await TinValidateApi.getTinDetails(tin);
            if (res.registrationStatus === 'ACTIVE') {
                setFormData((prev) => ({
                    ...prev,
                    clientDetails: {
                        ...prev.clientDetails,
                        clientTIN: res.tin,
                        clientLegalName: res.taxpayerName,
                        clientEmailAddress: res.taxpayerEmail,
                        phoneNumber: res.contact ?? ''
                    }
                }));
                setTinValidated(true);
            } else {
                setAlert({ open: true, sev: 'error', msg: res.message || 'Invalid TIN' });
                setTinValidated(false);
            }
        } catch (err) {
            console.error(err);
            setAlert({ open: true, sev: 'error', msg: 'TIN lookup failed.' });
            setTinValidated(false);
        }
        setLoading(false);
    };

    /* ------------- Validation for “Next” button ----------------------- */
    const phoneOk =
        client.phoneNumber === '' || numericRegex.test(client.phoneNumber);
    const canProceed =
        supplierLevel === 'L1' ? true : tinValidated && phoneOk;

    /* ================================================================ */
    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <GroupIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    Step&nbsp;3:&nbsp;Client / Applicant Details
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Instructions">
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<InfoOutlined />}
                        onClick={() => setOpenInfo(true)}
                    >
                        Info
                    </Button>
                </Tooltip>
            </Box>
            <Box
                sx={{
                    height: '2px',
                    width: '100%',
                    background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)',
                    mb: 2
                }}
            />

            {/* ── L1 suppliers: read-only preview ─────────────────────────── */}
            {supplierLevel === 'L1' && (
                // <PreviewBlock heading="Client (L1 – Auto)" details={client} />
                <PreviewBlock heading="Client (EACOP– Automatically)" details={client} />
            )}

            {/* ── L2 suppliers: enter TIN then preview ───────────────────── */}
            {supplierLevel === 'L2' && (
                <Grid container spacing={2}>
                    {/* TIN input + Validate */}

                    <Grid item xs={12} sm={6}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <TextField
                                label="TIN *"
                                value={client.clientTIN}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        clientDetails: { ...client, clientTIN: e.target.value }
                                    })
                                }
                                inputProps={{ maxLength: 10 }}
                                sx={{ flex: 1 }}
                            />
                            <Button
                                variant="outlined"
                                sx={{ ml: 2, whiteSpace: 'nowrap' }}
                                onClick={handleValidateTin}
                                disabled={loading}
                            >
                                {loading ? (
                                    <CircularProgress size={22} color="inherit" />
                                ) : (
                                    'Validate'
                                )}
                            </Button>
                        </Box>
                    </Grid>

                    {/* Show preview block after successful validation */}
                    {tinValidated && (
                        <>
                            <Grid item xs={12}>
                                <PreviewBlock
                                    details={{
                                        clientTIN: client.clientTIN,

                                        clientLegalName: client.clientLegalName,
                                        clientEmailAddress: client.clientEmailAddress
                                    }}
                                />
                            </Grid>

                            {/* Editable phone number */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Phone Number"
                                    value={client.phoneNumber}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            clientDetails: { ...client, phoneNumber: e.target.value }
                                        })
                                    }
                                    error={!phoneOk}
                                    helperText={!phoneOk ? 'Numeric only' : ''}
                                    fullWidth
                                />
                            </Grid>
                        </>
                    )}
                </Grid>
            )}
            {/* <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto', marginTop: '15px' }}>
                {JSON.stringify(formData, null, 2)}
            </pre> */}
            {/* Navigation buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" disabled={!canProceed} onClick={onNext}>
                    Next
                </Button>
            </Box>

            {/* Info dialog */}
            <InfoDialog open={openInfo} onClose={() => setOpenInfo(false)} />

            {/* Alert */}
            <Snackbar
                open={alert.open}
                autoHideDuration={3000}
                onClose={() => setAlert({ ...alert, open: false })}
            >
                <Alert
                    severity={alert.sev}
                    onClose={() => setAlert({ ...alert, open: false })}
                    sx={{ width: '100%' }}
                >
                    {alert.msg}
                </Alert>
            </Snackbar>
        </Box>
    );
};

/* ── Read-only preview helper ─────────────────────────────────────── */
const PreviewBlock = ({ details, heading }) => (
    <Box
        sx={{
            border: '1px solid',
            borderColor: 'grey.300',
            borderRadius: 1,
            p: 2
        }}
    >
        {heading && (
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                {heading}
            </Typography>
        )}
        {Object.entries(details).map(([k, v]) => (
            <Box
                key={k}
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    py: 0.5
                }}
            >
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {labelMap[k] || k}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {v || '—'}
                </Typography>
            </Box>
        ))}
    </Box>
);
const labelMap = {
    clientTIN: 'TIN',
    clientLegalName: 'Legal Name',
    clientEmailAddress: 'Email',
    phoneNumber: 'Phone Number',
    clientApplicantLevel: 'Supplier Level'
};

/* ── Info dialog ──────────────────────────────────────────────────── */
const InfoDialog = ({ open, onClose }) => (
    <Dialog open={open} onClose={onClose}>
        <DialogTitle>Client / Applicant Instructions</DialogTitle>
        <DialogContent>
            <DialogContentText sx={{ whiteSpace: 'pre-line' }}>
                {`For suppliers with Applicant Level “L1”
• Client details are auto-filled and read-only.

For suppliers with Applicant Level “L2”
• Enter the client’s 10-digit TIN, then press “Validate”.
• Legal Name & Email will auto-populate and lock.
• You may edit the Phone Number (numeric only).

The Client Applicant Level is fixed to “L1”.`}
            </DialogContentText>
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose}>Close</Button>
        </DialogActions>
    </Dialog>
);

export default ClientCustomerStep;

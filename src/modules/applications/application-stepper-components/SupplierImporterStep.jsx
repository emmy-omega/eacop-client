/* ──────────────────────────────────────────────────────────────────────────
   src/pages/SupplierImporterStep.jsx
   – compact fields, inline loader, single “invalid-fields” card, modern info
   ────────────────────────────────────────────────────────────────────────── */
import React, { useEffect, useState } from 'react';
import {
    Box, Typography, Grid, TextField, FormControl, InputLabel, Select, MenuItem,
    Button, Tooltip, RadioGroup, FormControlLabel, Radio, Paper, Snackbar, Alert, AlertTitle,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
    CircularProgress, Divider, useTheme, useMediaQuery, List, ListItem,
    ListItemIcon, ListItemText, alpha
} from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditNoteIcon from '@mui/icons-material/EditNote';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import { useAuth0 } from 'contexts/Auth0Context';
import TinValidateApi from '../apis/TinValidationApi';


const countryOptions = [
    'Uganda', 'China', 'Tanzania', 'United States', 'India',
    'Germany', 'Kenya', 'South Africa'
];
const tinRegex = /^\d{10}$/;
const brnRegex = /^\d{12}$/;
const numberOnly = /^\d*$/;


const SupplierImporterStep = ({ formData, setFormData, onNext, onBack }) => {
    const { state: { user } } = useAuth0();
    const { supplierDetails } = formData;

    /* pre-fill from Auth0 */
    useEffect(() => {
        if (!user) return;
        const name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
        setFormData(prev => ({
            ...prev,
            supplierDetails: {
                ...prev.supplierDetails,
                legalName: prev.supplierDetails.legalName || name,
                tradingName: prev.supplierDetails.tradingName || name,
                emailAddress: prev.supplierDetails.emailAddress || user.email
            }
        }));
    }, [user]);

    const [tinLoading, setTinLoading] = useState(false);
    const [tinValidated, setTinValidated] = useState(false);
    const [tinMsg, setTinMsg] = useState('');

    const [openInfo, setOpenInfo] = useState(false);
    const [openInvalid, setOpenInvalid] = useState(false);
    const [invalidList, setInvalidList] = useState([]);
    const isLevel = !!supplierDetails.applicantLevel;
    const isTin = tinRegex.test(supplierDetails.tin || '');
    const isBrn = !supplierDetails.brn || brnRegex.test(supplierDetails.brn);
    const isLandline = !supplierDetails.landlineNumber ||
        numberOnly.test(supplierDetails.landlineNumber);

    const isFormValid = isLevel && isTin && tinValidated && isBrn && isLandline;

    const handleValidateTin = async () => {
        if (!supplierDetails.tin) {
            setTinMsg('Enter TIN first'); return;
        }
        if (!isTin) { setTinMsg('TIN must be exactly 10 digits'); return; }

        setTinLoading(true);
        try {
            const r = await TinValidateApi.getTinDetails(supplierDetails.tin);
            if (r.registrationStatus === 'ACTIVE') {
                setFormData(prev => ({
                    ...prev,
                    supplierDetails: {
                        ...prev.supplierDetails,
                        tin: r.tin,
                        legalName: r.taxpayerName,
                        tradingName: r.taxpayerName,
                        emailAddress: r.taxpayerEmail,
                        mobileNumber: r.contact
                    }
                }));
                setTinValidated(true);
                setTinMsg(`TIN valid – ${r.taxpayerName}`);
            } else {
                setTinValidated(false);
                setTinMsg(r.message || 'TIN inactive / not found');
            }
        } catch {
            setTinValidated(false);
            setTinMsg('Service error – try again');
        }
        setTinLoading(false);
    };

    const handleNext = () => {
        if (isFormValid) return onNext();
        const errs = [];
        if (!isLevel) errs.push('Contractor Level is required');
        if (!isTin) errs.push('TIN must be exactly 10 digits');
        if (!tinValidated) errs.push('TIN must be validated');
        if (!isBrn) errs.push('Business Reg. No must be 12 digits');
        if (!isLandline) errs.push('Contact Person Number must be numeric');
        setInvalidList(errs);
        setOpenInvalid(true);
    };
    const theme = useTheme();
    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <BusinessIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    Step&nbsp;2 :&nbsp;Supplier&nbsp;Details
                </Typography>
                <Typography
                    component="span"
                    variant="h6"
                    sx={{
                        fontWeight: 500,
                        px: 1.5,
                        py: 0.5,
                        bgcolor: 'grey.100',
                        color: 'text.primary',
                        borderRadius: 1,
                        boxShadow: 1,
                        letterSpacing: 0.2
                    }}
                >
                    {supplierDetails.legalName || '—'}
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Instructions">
                    <Button size="small" variant="outlined"
                        startIcon={<InfoOutlinedIcon />} onClick={() => setOpenInfo(true)}>
                        Info
                    </Button>
                </Tooltip>
            </Box>
            <Box sx={{
                height: 2, width: '100%',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
            }} />

            <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small" required error={!isLevel}>
                        <InputLabel
                            id="lvl"
                            required
                            sx={{
                                fontWeight: 600,
                                color: 'primary.main',
                                mb: 1,
                                '& .MuiInputLabel-asterisk': {
                                    color: 'error.main'
                                }
                            }}
                        >
                            Contractor Level
                        </InputLabel>

                        <Select labelId="lvl" label="Contractor Level *"
                            value={supplierDetails.applicantLevel || ''}
                            onChange={e => setFormData({
                                ...formData,
                                supplierDetails: { ...supplierDetails, applicantLevel: e.target.value }
                            })}
                        >
                            <MenuItem value="L1">Level&nbsp;1 Contractor</MenuItem>
                            <MenuItem value="L2">Level&nbsp;2 Contractor</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TextField
                            id="tin"
                            size="small"
                            fullWidth
                            label="TIN *"
                            value={supplierDetails.tin || ''}
                            onChange={e => {
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, tin: e.target.value }
                                });
                                setTinValidated(false);
                                setTinMsg('');
                            }}
                            inputProps={{ maxLength: 10 }}
                            error={supplierDetails.tin && !isTin}
                            helperText={supplierDetails.tin && !isTin ? '10 digits' : ''}
                            FormLabelProps={{
                                sx: {
                                    fontWeight: 600,
                                    color: 'primary.main',
                                    '& .MuiFormLabel-asterisk': {
                                        color: 'error.main'
                                    }
                                }
                            }}
                        />
                        <Button variant="outlined" onClick={handleValidateTin}
                            disabled={tinLoading}
                            startIcon={tinLoading ? <CircularProgress size={18} color="inherit" /> : <AutorenewIcon />}
                        >
                            {tinLoading ? 'Validating…' : 'Validate'}
                        </Button>
                    </Box>
                    {tinMsg && (
                        <Typography variant="caption" sx={{
                            color: tinValidated ? 'success.main' : 'error.main', fontWeight: 500
                        }}>{tinMsg}</Typography>
                    )}
                </Grid>

                {tinValidated && (
                    <Grid item xs={12}>

                        <Box
                            sx={{
                                border: '1px solid',
                                borderColor: 'grey.300',
                                borderRadius: 2,
                                p: 2,
                                bgcolor: theme => alpha(theme.palette.info.light, 0.1),
                                borderColor: theme => theme.palette.info.light,
                                backgroundColor: 'grey.50',
                                boxShadow: 1,
                                mb: 2
                            }}
                        >
                            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
                                Supplier TIN Details
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <InfoField label="Legal Name" value={supplierDetails.legalName} />
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <InfoField label="Trading Name" value={supplierDetails.tradingName} />
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <InfoField label="Email" value={supplierDetails.emailAddress} />
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <InfoField label="Mobile" value={supplierDetails.mobileNumber} />
                                </Grid>
                            </Grid>
                        </Box>
                    </Grid>
                )}

                <Grid item xs={12} sm={6}>
                    <TextField size="small" label="Business Registration Number"
                        fullWidth inputProps={{ maxLength: 12 }}
                        value={supplierDetails.brn || ''}
                        onChange={e => setFormData({
                            ...formData,
                            supplierDetails: { ...supplierDetails, brn: e.target.value }
                        })}
                        error={supplierDetails.brn && !isBrn}
                        helperText={supplierDetails.brn && !isBrn ? 'Must be 12 digits' : ''}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small">
                        <InputLabel id="co">Country of Incorporation</InputLabel>
                        <Select labelId="co" label="Country of Incorporation"
                            value={supplierDetails.countryOfIncorporation || ''}
                            onChange={e => setFormData({
                                ...formData,
                                supplierDetails: {
                                    ...supplierDetails,
                                    countryOfIncorporation: e.target.value,
                                    otherCountry: ''
                                }
                            })}
                        >
                            {countryOptions.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                            <MenuItem value="Other">Other (specify)</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField size="small" label="Contact Person Number"
                        fullWidth value={supplierDetails.landlineNumber || ''}
                        onChange={e => setFormData({
                            ...formData,
                            supplierDetails: { ...supplierDetails, landlineNumber: e.target.value }
                        })}
                        error={!isLandline}
                        helperText={!isLandline ? 'Numeric only' : ''}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField size="small" label="Work Location"
                        fullWidth value={supplierDetails.workLocation || ''}
                        onChange={e => setFormData({
                            ...formData,
                            supplierDetails: { ...supplierDetails, workLocation: e.target.value }
                        })}
                    />
                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                <Button variant="contained" disabled={!isFormValid} onClick={handleNext}>
                    Next
                </Button>
            </Box>
            <InfoDialog open={openInfo} onClose={() => setOpenInfo(false)} />

            <Dialog open={openInvalid} onClose={() => setOpenInvalid(false)}>
                <DialogTitle sx={{ bgcolor: 'error.main', color: '#fff' }}>Cannot Continue</DialogTitle>
                <DialogContent dividers>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                        <Typography variant="subtitle2" gutterBottom>
                            Please fix the following:
                        </Typography>
                        <List dense>
                            {invalidList.map((t, i) => (
                                <ListItem key={i}><ListItemIcon sx={{ minWidth: 24 }}><EditNoteIcon color="error" /></ListItemIcon>
                                    <ListItemText primary={t} />
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </DialogContent>
                <DialogActions><Button onClick={() => setOpenInvalid(false)}>OK</Button></DialogActions>
            </Dialog>
        </Box>
    );
};


const InfoField = ({ label, value }) => (
    <Box
        sx={{
            border: '1px solid',
            borderColor: 'grey.300',
            borderRadius: 1,
            backgroundColor: 'white',
            p: 1.5,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0px 1px 3px rgba(0,0,0,0.05)'
        }}
    >
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
            {value || '—'}
        </Typography>
    </Box>
);



const InfoDialog = ({ open, onClose }) => {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <Dialog
            open={open} onClose={onClose} fullScreen={fullScreen}
            PaperProps={{
                sx: {
                    width: { xs: '90vw', sm: 520 }, borderTop: '8px solid',
                    borderColor: 'primary.main', px: { xs: 2, sm: 3 }, py: 2
                }
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <InfoOutlinedIcon color="primary" sx={{ mr: 1 }} />
                <DialogTitle sx={{ p: 0, fontWeight: 700, fontSize: { xs: 18, sm: 20 }, flexGrow: 1 }}>
                    Supplier&nbsp;Details&nbsp;Guide
                </DialogTitle>
            </Box>
            <Box sx={{
                height: 2, width: '100%',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
            }} />
            <DialogContent dividers>
                <DialogContentText component="div" sx={{ fontSize: 12, lineHeight: 1.6 }}>
                    <ul style={{ paddingLeft: '18px', margin: 0 }}>
                        <li><b>Contractor Level</b>: select <em>L1</em> or <em>L2</em> before filling anything else.</li>
                        <li><b>TIN validation</b>: enter the 10-digit TIN then click&nbsp;<em>Validate</em>. Legal and contact fields will lock once confirmed.</li>
                        <li><b>Business Registration No.</b>: must be <b>12 numeric digits</b>.</li>
                        <li>Contact numbers should be digits only; include country code if applicable.</li>
                        <li>All mandatory fields (marked *) must be correct to enable the <em>Next</em> button.</li>
                    </ul>
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ py: 0.5 }}>
                <Button variant="contained" onClick={onClose} fullWidth={fullScreen}>Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default SupplierImporterStep;

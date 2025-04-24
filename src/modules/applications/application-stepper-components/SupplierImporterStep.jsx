// src/pages/SupplierImporterStep.jsx
import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    Tooltip,
    Autocomplete,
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
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import BusinessIcon from '@mui/icons-material/Business';
import { useAuth0 } from 'contexts/Auth0Context';
import TinValidateApi from '../apis/TinValidationApi';

/*--------------------------------------------------------------------*/
const countryOptions = [
    'Uganda',
    'United States',
    'Tanzania',
    'Australia',
    'India',
    'Germany',
    'France',
    'Nigeria',
    'Kenya',
    'South Africa'
];

const SupplierImporterStep = ({ formData, setFormData, onNext, onBack }) => {
    const {
        state: { user }
    } = useAuth0();

    const { supplierDetails } = formData;

    /* Prefill from token once -----------------------------------------*/
    useEffect(() => {
        if (!user) return;
        const fullName = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
        setFormData((prev) => ({
            ...prev,
            supplierDetails: {
                ...prev.supplierDetails,
                legalName: prev.supplierDetails.legalName || fullName,
                tradingName: prev.supplierDetails.tradingName || fullName,
                emailAddress: prev.supplierDetails.emailAddress || user.email
            }
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    /* Local validation -------------------------------------------------*/
    const [tinLoading, setTinLoading] = useState(false);
    const [tinValidated, setTinValidated] = useState(false);
    const [tinValidationMsg, setTinValidationMsg] = useState('');

    const [openInfoModal, setOpenInfoModal] = useState(false);
    const [openErrorModal, setOpenErrorModal] = useState(false);
    const [alertState, setAlertState] = useState({
        open: false,
        message: '',
        severity: 'error'
    });
    const handleCloseAlert = () =>
        setAlertState({ ...alertState, open: false });

    /* Field-level rules */
    const tinRegex = /^\d{10}$/;
    const brnRegex = /^\d{6}$/;
    const landlineRegex = /^\d*$/;

    const isApplicantLevelValid =
        supplierDetails.applicantLevel?.trim() !== '';
    const isTinValid = tinRegex.test(supplierDetails.tin || '');
    const isBrnValid = brnRegex.test(supplierDetails.brn || '');
    const isLandlineValid =
        supplierDetails.landlineNumber
            ? landlineRegex.test(supplierDetails.landlineNumber)
            : true;

    const isFormValid =
        isApplicantLevelValid &&
        isTinValid &&
        tinValidated &&
        isBrnValid &&
        isLandlineValid;

    /*  TIN validation --------------------------------------------------*/
    const handleValidateTin = async () => {
        if (!supplierDetails.tin?.trim()) {
            alert('Please enter a TIN first.');
            return;
        }
        if (!isTinValid) {
            alert('TIN must be exactly 10 digits.');
            return;
        }

        setTinLoading(true);
        try {
            const response = await TinValidateApi.getTinDetails(
                supplierDetails.tin
            );
            if (response.registrationStatus === 'ACTIVE') {
                setFormData((prev) => ({
                    ...prev,
                    supplierDetails: {
                        ...prev.supplierDetails,
                        tin: response.tin,
                        legalName: response.taxpayerName,
                        tradingName: response.taxpayerName,
                        emailAddress: response.taxpayerEmail,
                        mobileNumber: response.contact
                    }
                }));
                setTinValidated(true);
                setTinValidationMsg(
                    `TIN is valid! TaxPayer: ${response.taxpayerName}`
                );
            } else {
                setTinValidated(false);
                setTinValidationMsg(
                    response.message || 'TIN is not valid or is inactive.'
                );
            }
        } catch (e) {
            console.error(e);
            setTinValidationMsg('Error validating TIN. Please try again.');
            setTinValidated(false);
        }
        setTinLoading(false);
    };

    /*  Next  -----------------------------------------------------------*/
    const handleNextClick = () => {
        if (!isFormValid) {
            setOpenErrorModal(true);
            return;
        }
        /* “Other” country override */
        if (
            supplierDetails.countryOfIncorporation === 'Other' &&
            supplierDetails.otherCountry?.trim()
        ) {
            setFormData({
                ...formData,
                supplierDetails: {
                    ...supplierDetails,
                    countryOfIncorporation: supplierDetails.otherCountry
                }
            });
        }
        onNext();
    };

    /*------------------------------------------------------------------*/
    return (
        <Box sx={{ p: 3 }}>
            {/* Banner */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <BusinessIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography
                    variant="h6"
                    sx={{ fontWeight: 'bold', color: 'primary.main' }}
                >
                    Step&nbsp;2:&nbsp;Supplier&nbsp;Details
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
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<InfoOutlined />}
                        onClick={() => setOpenInfoModal(true)}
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

            {/* Form Grid */}
            <Grid container spacing={2}>
                {/* Level selector – must be first */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                        <InputLabel id="supplier-level-label">
                            Contractor Level
                        </InputLabel>
                        <Select
                            labelId="supplier-level-label"
                            label="Contractor Level *"
                            value={supplierDetails.applicantLevel}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: {
                                        ...supplierDetails,
                                        applicantLevel: e.target.value
                                    }
                                })
                            }
                        >
                            <MenuItem value="L1">Level&nbsp;1 Contractor</MenuItem>
                            <MenuItem value="L2">Level&nbsp;2 Contractor</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                {/* TIN input & validate */}
                <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <TextField
                            label="TIN *"
                            value={supplierDetails.tin}
                            onChange={(e) => {
                                setFormData({
                                    ...formData,
                                    supplierDetails: {
                                        ...supplierDetails,
                                        tin: e.target.value
                                    }
                                });
                                setTinValidated(false);
                                setTinValidationMsg('');
                            }}
                            error={supplierDetails.tin?.length > 0 && !isTinValid}
                            helperText={
                                supplierDetails.tin?.length > 0 && !isTinValid
                                    ? 'TIN must be 10 digits'
                                    : ''
                            }
                            sx={{ flex: 1 }}
                            inputProps={{ maxLength: 10 }}
                        />
                        <Button
                            variant="outlined"
                            onClick={handleValidateTin}
                            disabled={tinLoading}
                            sx={{ ml: 2, whiteSpace: 'nowrap' }}
                        >
                            {tinLoading ? (
                                <CircularProgress size={22} color="inherit" />
                            ) : (
                                'Validate'
                            )}
                        </Button>
                    </Box>
                    {tinValidationMsg && (
                        <Typography
                            variant="caption"
                            sx={{
                                color: tinValidated ? 'success.main' : 'error.main',
                                fontWeight: 500
                            }}
                        >
                            {tinValidationMsg}
                        </Typography>
                    )}
                </Grid>

                {/* Auto-populated label/value block – show only after validation */}
                {tinValidated && (
                    <>
                        <Grid item xs={12}>
                            <PaperLikeInfo
                                label="Legal Name"
                                value={supplierDetails.legalName}
                            />

                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <PaperLikeInfo
                                label="Trading Name"
                                value={supplierDetails.tradingName}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <PaperLikeInfo
                                label="Email Address"
                                value={supplierDetails.emailAddress}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <PaperLikeInfo
                                label="Mobile Phone"
                                value={supplierDetails.mobileNumber}
                            />
                        </Grid>
                    </>
                )}

                {/* Business Registration No – numeric 6-digit */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Business Registration Number *"
                        value={supplierDetails.brn}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplierDetails: { ...supplierDetails, brn: e.target.value }
                            })
                        }
                        error={supplierDetails.brn?.length > 0 && !isBrnValid}
                        helperText={
                            supplierDetails.brn?.length > 0 && !isBrnValid
                                ? 'Must be exactly 6 digits'
                                : ''
                        }
                        inputProps={{ maxLength: 6, pattern: '[0-9]*' }}
                        fullWidth
                    />
                </Grid>

                {/* Country of incorporation */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="country-label">
                            Country of Incorporation
                        </InputLabel>
                        <Select
                            labelId="country-label"
                            value={supplierDetails.countryOfIncorporation}
                            label="Country of Incorporation"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: {
                                        ...supplierDetails,
                                        countryOfIncorporation: e.target.value,
                                        otherCountry: ''
                                    }
                                })
                            }
                        >
                            {countryOptions.map((c) => (
                                <MenuItem key={c} value={c}>
                                    {c}
                                </MenuItem>
                            ))}
                            <MenuItem value="Other">Other&nbsp;(Specify)</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                {/* Other country */}
                {supplierDetails.countryOfIncorporation === 'Other' && (
                    <Grid item xs={12} sm={6}>
                        <Autocomplete
                            freeSolo
                            options={countryOptions}
                            value={supplierDetails.otherCountry || ''}
                            onInputChange={(_, val) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, otherCountry: val }
                                })
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Specify Country"
                                    fullWidth
                                />
                            )}
                        />
                    </Grid>
                )}

                {/* Contact person number */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Contact Person Number"
                        value={supplierDetails.landlineNumber}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplierDetails: {
                                    ...supplierDetails,
                                    landlineNumber: e.target.value
                                }
                            })
                        }
                        error={!isLandlineValid}
                        helperText={
                            !isLandlineValid ? 'Number should be numeric' : ''
                        }
                        inputProps={{ pattern: '[0-9]*' }}
                        fullWidth
                    />
                </Grid>

                {/* Work location */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Work Location"
                        value={supplierDetails.workLocation}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplierDetails: {
                                    ...supplierDetails,
                                    workLocation: e.target.value
                                }
                            })
                        }
                        fullWidth
                    />
                </Grid>
            </Grid>
            {/* <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto', marginTop: '15px' }}>
                {JSON.stringify(formData, null, 2)}
            </pre> */}
            {/* Nav buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button
                    variant="contained"
                    disabled={!isFormValid}
                    onClick={handleNextClick}
                >
                    Next
                </Button>
            </Box>

            {/* Info modal */}
            <InfoDialog open={openInfoModal} onClose={() => setOpenInfoModal(false)} />

            {/* Error dialog */}
            <Dialog open={openErrorModal} onClose={() => setOpenErrorModal(false)}>
                <DialogTitle sx={{ bgcolor: 'error.main', color: 'white' }}>
                    Missing / Invalid Fields
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Please ensure all required fields are completed and valid before
                        proceeding.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenErrorModal(false)}>OK</Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={alertState.open}
                autoHideDuration={3000}
                onClose={handleCloseAlert}
            >
                <Alert
                    onClose={handleCloseAlert}
                    severity={alertState.severity}
                    sx={{ width: '100%' }}
                >
                    {alertState.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

/* ─ Helper components ───────────────────────────────────────────────*/
const PaperLikeInfo = ({ label, value }) => (
    <Box
        sx={{
            border: '1px solid',
            borderColor: 'grey.300',
            borderRadius: 1,
            p: 1.5
        }}
    >
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {value || '—'}
        </Typography>
    </Box>
);

const InfoDialog = ({ open, onClose }) => (
    <Dialog open={open} onClose={onClose}>
        <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white' }}>
            Supplier / Importer Instructions
        </DialogTitle>
        <DialogContent sx={{ bgcolor: 'grey.50' }}>
            <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
                <strong>Contractor Level:</strong> Choose <em>L1</em> or <em>L2</em>{' '}
                before entering any other data. <br />
                <br />
                <strong>TIN:</strong> Enter your 10-digit Tax Identification Number and
                click&nbsp;<em>Validate</em>. Legal &amp; contact details will
                auto-populate when the TIN is confirmed.&nbsp;<br />
                <br />
                <strong>Business Registration No:</strong> Must be exactly 6 digits
                (numbers only).<br />
                <br />
                All mandatory fields must be complete before you can proceed to the next
                step.
            </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'grey.50' }}>
            <Button variant="contained" onClick={onClose}>
                Close
            </Button>
        </DialogActions>
    </Dialog>
);

export default SupplierImporterStep;

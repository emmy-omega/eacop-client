import React, { useState } from 'react';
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
    CircularProgress
} from '@mui/material';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import BusinessIcon from '@mui/icons-material/Business';
import MuiPhoneNumber from 'material-ui-phone-number';

// List of country options.
const countryOptions = [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "India",
    "Germany",
    "France",
    "Nigeria",
    "Kenya",
    "South Africa",
    "Uganda",
    "Tanzania"
];

const countryPhoneMap = {
    "Uganda": "ug",
    "Tanzania": "tz",
    "United States": "us",
    "USA": "us"
};

// Import the TIN validation API function.
// Replace this with your actual API implementation.
import TinValidateApi from '../apis/TinValidationApi';

const SupplierImporterStep = ({ formData, setFormData, onNext, onBack }) => {
    // Destructure supplierDetails from formData.
    const { supplierDetails } = formData;

    // States for TIN validation, spinner & read-only flag for auto-populated fields.
    const [tinValidationMsg, setTinValidationMsg] = useState("");
    const [tinLoading, setTinLoading] = useState(false);
    const [tinValidated, setTinValidated] = useState(false);

    // Snackbar for error notifications.
    const [alertState, setAlertState] = useState({ open: false, message: '', severity: 'error' });
    const handleCloseAlert = () => setAlertState({ ...alertState, open: false });
    const [openInfoModal, setOpenInfoModal] = useState(false);

    // Field validations.
    const isApplicantLevelValid = supplierDetails.applicantLevel && supplierDetails.applicantLevel.trim() !== '';
    const tinRegex = /^\d{10}$/;
    const isTinValid = supplierDetails.tin && tinRegex.test(supplierDetails.tin);
    const isLegalNameValid = supplierDetails.legalName && supplierDetails.legalName.trim() !== '';
    const landlineRegex = /^\d*$/;
    const isLandlineValid = supplierDetails.landlineNumber ? landlineRegex.test(supplierDetails.landlineNumber) : true;

    // Overall validity – BRN and email are optional.
    const isValid = isApplicantLevelValid && isTinValid && isLegalNameValid && isLandlineValid;

    // Determine default country code.
    let defaultCountryCode = 'ug';
    if (supplierDetails.countryOfIncorporation === "Tanzania") {
        defaultCountryCode = 'tz';
    } else if (supplierDetails.countryOfIncorporation === "Other" && supplierDetails.otherCountry) {
        defaultCountryCode = countryPhoneMap[supplierDetails.otherCountry] || 'ug';
    } else if (supplierDetails.countryOfIncorporation && countryPhoneMap[supplierDetails.countryOfIncorporation]) {
        defaultCountryCode = countryPhoneMap[supplierDetails.countryOfIncorporation];
    }

    // Handler for TIN validation.
    const handleValidateTin = async () => {
        if (!supplierDetails.tin.trim()) {
            alert("Please enter a TIN first.");
            return;
        }
        setTinLoading(true);
        try {
            // Call your TIN validation API.
            const response = await TinValidateApi.getTinDetails(supplierDetails.tin);
            console.log("TIN Information:", response);
            console.log("TIN JSON Data:", JSON.stringify(response));
            if (response.registrationStatus === "ACTIVE") {
                // Auto-populate fields with data from the API response.
                setFormData({
                    ...formData,
                    supplierDetails: {
                        ...supplierDetails,
                        tin: response.tin,
                        legalName: response.taxpayerName,
                        emailAddress: response.taxpayerEmail,
                        mobileNumber: response.contact
                    }
                });
                setTinValidationMsg(`TIN is valid! TaxPayer: ${response.taxpayerName}.`);
                setTinValidated(true);
            } else {
                setTinValidationMsg(response.message || "TIN is not valid or is inactive.");
            }
        } catch (error) {
            console.error("TIN validation error:", error);
            setTinValidationMsg("Error validating TIN. Please try again.");
        }
        setTinLoading(false);
    };

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <BusinessIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', flex: 1 }}>
                    Step 2: Supplier/Importer Details
                </Typography>
                <Button variant="outlined" size="small" startIcon={<InfoOutlined />} onClick={() => setOpenInfoModal(true)}>
                    Info
                </Button>
            </Box>
            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />

            <Grid container spacing={2}>
                {/* Business Registration Number */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Business Registration Number"
                        fullWidth
                        value={supplierDetails.brn}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplierDetails: { ...supplierDetails, brn: e.target.value }
                            })
                        }
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>

                {/* TIN field with Validate TIN button */}
                <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <TextField
                            label={<span>TIN <span style={{ color: 'red' }}>*</span></span>}
                            fullWidth
                            value={supplierDetails.tin}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, tin: e.target.value }
                                })
                            }
                            error={!isTinValid}
                            helperText={!isTinValid ? 'TIN must be exactly 10 digits' : ''}
                            InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <Button variant="outlined" onClick={handleValidateTin} disabled={tinLoading} sx={{ mr: 2 }}>
                                {tinLoading ? <CircularProgress size={24} color="inherit" /> : "Validate TIN"}
                            </Button>
                            {tinValidationMsg && (
                                <Typography variant="caption" sx={{ color: tinValidationMsg.includes("valid") ? "green" : "red", fontWeight: 'bold' }}>
                                    {tinValidationMsg}
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </Grid>

                {/* Country of Incorporation */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="country-label" sx={{ fontWeight: 'bold' }}>Country of Incorporation *</InputLabel>
                        <Select
                            labelId="country-label"
                            label="Country of Incorporation *"
                            value={supplierDetails.countryOfIncorporation}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, countryOfIncorporation: e.target.value, otherCountry: '' }
                                })
                            }
                        >
                            {countryOptions.map((country) => (
                                <MenuItem key={country} value={country}>
                                    {country}
                                </MenuItem>
                            ))}
                            <MenuItem value="Other">Other (Specify below)</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                {/* Custom Country Input if "Other" */}
                {supplierDetails.countryOfIncorporation === "Other" && (
                    <Grid item xs={12} sm={6}>
                        <Autocomplete
                            freeSolo
                            options={countryOptions}
                            value={supplierDetails.otherCountry || ''}
                            onChange={(event, newValue) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, otherCountry: newValue }
                                })
                            }
                            onInputChange={(event, newInputValue) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, otherCountry: newInputValue }
                                })
                            }
                            renderInput={(params) => (
                                <TextField {...params} label="Enter Country of Incorporation" variant="outlined" InputLabelProps={{ style: { fontWeight: 'bold' } }} />
                            )}
                        />
                    </Grid>
                )}

                {/* Legal Name */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label={<span>Legal Name <span style={{ color: 'red' }}>*</span></span>}
                        fullWidth
                        value={supplierDetails.legalName}
                        onChange={(e) => {
                            if (tinValidated) {
                                setAlertState({ open: true, message: "Legal Name is auto-populated and cannot be modified.", severity: "error" });
                            } else {
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, legalName: e.target.value }
                                });
                            }
                        }}
                        error={!isLegalNameValid}
                        helperText={!isLegalNameValid ? 'Legal Name is required' : tinValidated ? 'Auto-populated from TIN' : ''}
                        InputProps={{ readOnly: tinValidated }}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>

                {/* Trading Name */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Trading Name"
                        fullWidth
                        value={supplierDetails.tradingName}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplierDetails: { ...supplierDetails, tradingName: e.target.value }
                            })
                        }
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>

                {/* Mobile Phone Number */}
                <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="subtitle2" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                            Mobile Phone Number
                        </Typography>
                        <Tooltip title="Select country code then enter phone number" arrow>
                            <Box>
                                <MuiPhoneNumber
                                    defaultCountry={defaultCountryCode}
                                    regions={['africa', 'europe', 'asia', 'north-america', 'south-america']}
                                    value={supplierDetails.mobileNumber}
                                    onChange={(value) => {
                                        const formattedValue = value.replace('+', '');
                                        setFormData({
                                            ...formData,
                                            supplierDetails: { ...supplierDetails, mobileNumber: formattedValue }
                                        });
                                    }}
                                    variant="outlined"
                                    fullWidth
                                />
                            </Box>
                        </Tooltip>
                    </Box>
                </Grid>

                {/* Landline Number */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Landline Number"
                        fullWidth
                        value={supplierDetails.landlineNumber}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplierDetails: { ...supplierDetails, landlineNumber: e.target.value }
                            })
                        }
                        error={!isLandlineValid}
                        helperText={!isLandlineValid ? 'Landline number should be numerical' : ''}
                        InputProps={{ inputProps: { pattern: '[0-9]*' } }}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>

                {/* Email Address */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Email Address"
                        type="email"
                        fullWidth
                        value={supplierDetails.emailAddress}
                        onChange={(e) => {
                            if (tinValidated) {
                                setAlertState({ open: true, message: "Email Address is auto-populated and cannot be modified.", severity: "error" });
                            } else {
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, emailAddress: e.target.value }
                                });
                            }
                        }}
                        InputProps={{ readOnly: tinValidated }}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>

                {/* Work Location */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Work Location"
                        fullWidth
                        value={supplierDetails.workLocation}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplierDetails: { ...supplierDetails, workLocation: e.target.value }
                            })
                        }
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>

                {/* Supplier Level / Applicant Level */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="supplier-level-label">Level</InputLabel>
                        <Select
                            labelId="supplier-level-label"
                            value={supplierDetails.applicantLevel}
                            label="Level"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, applicantLevel: e.target.value }
                                })
                            }
                        >
                            <MenuItem value="L1">Level 1 Contractor</MenuItem>
                            <MenuItem value="L2">Level 2 Contractor</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
            </Grid>

            {/* Enhanced Tooltip for missing mandatory fields */}
            <Tooltip
                title={
                    <Typography variant="caption" sx={{ color: 'white', backgroundColor: 'red', p: 1, borderRadius: 1 }}>
                        All mandatory fields must be filled before proceeding.
                    </Typography>
                }
                arrow
                disableHoverListener={isValid}
            >
                <span></span>
            </Tooltip>

            {/* Navigation Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button
                    variant="contained"
                    onClick={() => {
                        // If countryOfIncorporation is "Other", update its value.
                        if (
                            supplierDetails.countryOfIncorporation === "Other" &&
                            supplierDetails.otherCountry &&
                            supplierDetails.otherCountry.trim() !== ""
                        ) {
                            setFormData({
                                ...formData,
                                supplierDetails: {
                                    ...supplierDetails,
                                    countryOfIncorporation: supplierDetails.otherCountry
                                }
                            });
                        }
                        if (isValid) {
                            onNext();
                            console.log('Form Data:', supplierDetails);
                            console.log('JSON Stringified formData:', JSON.stringify(supplierDetails));
                        }
                    }}
                    disabled={!isValid}
                >
                    Next
                </Button>
            </Box>

            <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto', marginTop: '15px' }}>
                {JSON.stringify(formData, null, 2)}
            </pre>

            {/* Info Modal with professional styling */}
            <Dialog open={openInfoModal} onClose={() => setOpenInfoModal(false)}>
                <DialogTitle sx={{ background: '#2196F3', color: '#fff' }}>Supplier/Importer Instructions</DialogTitle>
                <DialogContent sx={{ background: '#f4f6f8' }}>
                    <DialogContentText sx={{ fontSize: '15px', lineHeight: 1.5 }}>
                        <strong>Applicant Level:</strong> Select the appropriate contractor level (must be selected first).<br /><br />
                        <strong>Business Registration Number:</strong> Enter your registration number (optional).<br /><br />
                        <strong>TIN:</strong> Enter your 10-digit Tax Identification Number. Click "Validate TIN" to auto-populate Legal Name, Email Address and Mobile Number from the revenue authority. Once validated, these fields become read-only.<br /><br />
                        <strong>Country of Incorporation:</strong> Select your country of registration. If "Other" is selected, specify the country below.<br /><br />
                        <strong>Mobile Phone Number:</strong> Choose the correct country code and enter your phone number.<br /><br />
                        Ensure all mandatory fields are filled before proceeding.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ background: '#f4f6f8' }}>
                    <Button onClick={() => setOpenInfoModal(false)} variant="contained" color="primary">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar for notifications */}
            <Snackbar open={alertState.open} autoHideDuration={3000} onClose={handleCloseAlert}>
                <Alert onClose={handleCloseAlert} severity={alertState.severity} sx={{ width: '100%' }}>
                    {alertState.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default SupplierImporterStep;

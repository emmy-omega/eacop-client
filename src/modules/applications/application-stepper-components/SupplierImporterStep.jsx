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


const countryOptions = [
    "Uganda",
    "United States",
    "Tanzania",
    "Australia",
    "India",
    "Germany",
    "France",
    "Nigeria",
    "Kenya",
    "South Africa"

];


import TinValidateApi from '../apis/TinValidationApi';
const SupplierImporterStep = ({ formData, setFormData, onNext, onBack }) => {

    const { supplierDetails } = formData;

    const [tinValidationMsg, setTinValidationMsg] = useState("");
    const [tinLoading, setTinLoading] = useState(false);
    const [tinValidated, setTinValidated] = useState(false);
    const [alertState, setAlertState] = useState({ open: false, message: '', severity: 'error' });
    const handleCloseAlert = () => setAlertState({ ...alertState, open: false });
    const [openInfoModal, setOpenInfoModal] = useState(false);
    const [openErrorModal, setOpenErrorModal] = useState(false);


    const isApplicantLevelValid = supplierDetails.applicantLevel && supplierDetails.applicantLevel.trim() !== '';
    const tinRegex = /^\d{10}$/;
    const isTinValid = supplierDetails.tin && tinRegex.test(supplierDetails.tin);
    const isLegalNameValid = supplierDetails.legalName && supplierDetails.legalName.trim() !== '';
    const landlineRegex = /^\d*$/;
    const isLandlineValid = supplierDetails.landlineNumber ? landlineRegex.test(supplierDetails.landlineNumber) : true;
    const isValid = isApplicantLevelValid && isTinValid && tinValidated && isLegalNameValid && isLandlineValid;


    const handleValidateTin = async () => {
        if (!supplierDetails.tin.trim()) {
            alert("Please enter a TIN first.");
            return;
        }
        setTinLoading(true);
        try {

            const response = await TinValidateApi.getTinDetails(supplierDetails.tin);
            console.log("TIN Information:", response);
            console.log("TIN JSON Data:", JSON.stringify(response));
            if (response.registrationStatus === "ACTIVE") {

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
                setTinValidated(false);
            }
        } catch (error) {
            console.error("TIN validation error:", error);
            setTinValidationMsg("Error validating TIN. Please try again.");
            setTinValidated(false);
        }
        setTinLoading(false);
    };


    const handleNextClick = () => {
        if (!isValid) {
            setOpenErrorModal(true);
            return;
        }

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
        console.log('Form Data:', supplierDetails);
        console.log('JSON Stringified formData:', JSON.stringify(supplierDetails));
        onNext();
    };

    return (
        <Box sx={{ p: 3 }}>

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


                <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <TextField
                            label={<span>TIN <span style={{ color: 'red' }}>*</span></span>}
                            fullWidth
                            value={supplierDetails.tin}
                            onChange={(e) => {
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, tin: e.target.value }
                                });

                                setTinValidated(false);
                                setTinValidationMsg("");
                            }}
                            error={!isTinValid}
                            helperText={!isTinValid ? 'TIN must be exactly 10 digits' : ''}
                            InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <Button variant="outlined" onClick={handleValidateTin} disabled={tinLoading} sx={{ mr: 2 }}>
                                {tinLoading ? <CircularProgress size={24} color="inherit" /> : "Validate TIN"}
                            </Button>
                            {tinValidationMsg && (
                                <Typography
                                    variant="caption"
                                    sx={{ color: tinValidationMsg.includes("valid") ? "green" : "red", fontWeight: 'bold' }}
                                >
                                    {tinValidationMsg}
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </Grid>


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
                                    supplierDetails: {
                                        ...supplierDetails,
                                        countryOfIncorporation: e.target.value,
                                        otherCountry: ''
                                    }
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


                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Mobile Phone Number"
                        fullWidth
                        value={supplierDetails.mobileNumber}
                        onChange={(e) => {
                            setFormData({
                                ...formData,
                                supplierDetails: { ...supplierDetails, mobileNumber: e.target.value }
                            });
                        }}
                        variant="outlined"
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        inputProps={{ pattern: "[0-9]*" }}
                    />
                </Grid>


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


                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="supplier-level-label">Level <span style={{ color: 'red' }}>*</span></InputLabel>
                        <Select
                            labelId="supplier-level-label"
                            value={supplierDetails.applicantLevel}
                            label="Level *"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, applicantLevel: e.target.value }
                                })
                            }
                        >
                            <MenuItem value=""><em>Select Level</em></MenuItem>
                            <MenuItem value="L1">Level 1 Contractor</MenuItem>
                            <MenuItem value="L2">Level 2 Contractor</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
            </Grid>


            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" onClick={handleNextClick} disabled={!isValid}>
                    Next
                </Button>
            </Box>

            {/* <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto', marginTop: '15px' }}>
                {JSON.stringify(formData, null, 2)}
            </pre> */}


            <Dialog open={openInfoModal} onClose={() => setOpenInfoModal(false)}>
                <DialogTitle sx={{ background: '#2196F3', color: '#fff' }}>Supplier/Importer Instructions</DialogTitle>
                <DialogContent sx={{ background: '#f4f6f8' }}>
                    <DialogContentText sx={{ fontSize: '15px', lineHeight: 1.5 }}>
                        <strong>Applicant Level:</strong> Select the appropriate contractor level (mandatory).<br /><br />
                        <strong>Business Registration Number:</strong> Enter your registration number (optional).<br /><br />
                        <strong>TIN:</strong> Enter your 10-digit Tax Identification Number. Click "Validate TIN" to auto-populate Legal Name, Email Address, and Mobile Phone Number. Once validated, the Legal Name and Email Address become read-only.<br /><br />
                        <strong>Country of Incorporation:</strong> Select your registration country. If "Other" is chosen, specify the country below.<br /><br />
                        <strong>Mobile Phone Number:</strong> Enter your phone number (auto-populated from TIN but editable).<br /><br />
                        Ensure all mandatory fields (Level, TIN, and Legal Name) are filled before proceeding.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ background: '#f4f6f8' }}>
                    <Button onClick={() => setOpenInfoModal(false)} variant="contained" color="primary">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openErrorModal} onClose={() => setOpenErrorModal(false)}>
                <DialogTitle sx={{ background: 'red', color: '#fff' }}>Mandatory Fields Missing</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Fill all mandatory fields before proceeding.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenErrorModal(false)} variant="contained" color="primary">
                        OK
                    </Button>
                </DialogActions>
            </Dialog>


            <Snackbar open={alertState.open} autoHideDuration={3000} onClose={handleCloseAlert}>
                <Alert onClose={handleCloseAlert} severity={alertState.severity} sx={{ width: '100%' }}>
                    {alertState.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default SupplierImporterStep;

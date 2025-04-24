import React, { useState, useEffect } from 'react';
import GroupIcon from '@mui/icons-material/Group';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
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
    Alert
} from '@mui/material';


const autoClientDetails = {
    clientTIN: "1000308962",
    clientLegalName: "EACOP Ltd",
    phoneNumber: "03174749223",
    clientEmailAddress: "info@eacop.com",
    clientApplicantLevel: "EACOP"
};


const tinRegex = /^\d{10}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const numericRegex = /^\d+$/;

const ClientCustomerStep = ({ formData, setFormData, onNext, onBack }) => {

    const supplierApplicantLevel = formData.supplierDetails?.applicantLevel || "";
    const isAutoPopulated = supplierApplicantLevel === "L1";
    const clientDetails = formData.clientDetails || {};

    useEffect(() => {
        if (isAutoPopulated) {
            setFormData({
                ...formData,
                clientDetails: { ...autoClientDetails }
            });
        } else if (supplierApplicantLevel === "L2") {
            setFormData({
                ...formData,
                clientDetails: {
                    clientTIN: "",
                    clientLegalName: "",
                    phoneNumber: "",
                    clientEmailAddress: "",
                    clientApplicantLevel: "L1"
                }
            });
        }
    }, [supplierApplicantLevel]);


    const tinValue = clientDetails.clientTIN || "";
    const legalNameValue = clientDetails.clientLegalName || "";
    const phoneValue = clientDetails.phoneNumber || "";
    const emailValue = clientDetails.clientEmailAddress || "";
    const isTinValid = tinRegex.test(tinValue);
    const isLegalNameValid = legalNameValue.trim().length >= 3;
    const isPhoneValid = phoneValue.trim() === "" || numericRegex.test(phoneValue);
    const isEmailValid = emailRegex.test(emailValue);
    const isValid = isAutoPopulated || (isTinValid && isLegalNameValid && isPhoneValid && isEmailValid);
    const [openInfoModal, setOpenInfoModal] = useState(false);
    const [alertState, setAlertState] = useState({ open: false, message: '', severity: 'error' });
    const handleCloseAlert = () => setAlertState({ ...alertState, open: false });

    return (
        <Box>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <GroupIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', flex: 1 }}>
                    Step 3: Client/Customer Details
                </Typography>
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={<InfoOutlined />}
                    onClick={() => setOpenInfoModal(true)}
                >
                    Info
                </Button>
            </Box>
            <Box
                sx={{
                    height: '2px',
                    width: '100%',
                    background: 'linear-gradient(to right, #2196F3, #21CBF3)',
                    mb: 2
                }}
            />

            <Grid container spacing={2}>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label={<span>TIN <span style={{ color: 'red' }}>*</span></span>}
                        fullWidth
                        value={tinValue}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                clientDetails: { ...clientDetails, clientTIN: e.target.value }
                            })
                        }
                        error={!isTinValid && !isAutoPopulated}
                        helperText={!isTinValid && !isAutoPopulated ? "TIN must be exactly 10 digits" : ""}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        InputProps={{ readOnly: isAutoPopulated }}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label={<span>Legal Name <span style={{ color: 'red' }}>*</span></span>}
                        fullWidth
                        value={legalNameValue}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                clientDetails: { ...clientDetails, clientLegalName: e.target.value }
                            })
                        }
                        error={!isLegalNameValid && !isAutoPopulated}
                        helperText={!isLegalNameValid && !isAutoPopulated ? "Legal Name must be at least 3 characters" : ""}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        InputProps={{ readOnly: isAutoPopulated }}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label={<span>Phone Number <span style={{ color: 'red' }}>*</span></span>}
                        fullWidth
                        value={phoneValue}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                clientDetails: { ...clientDetails, phoneNumber: e.target.value }
                            })
                        }
                        error={!isPhoneValid && !isAutoPopulated}
                        helperText={!isPhoneValid && !isAutoPopulated ? "Phone number should be numerical" : ""}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        InputProps={{ readOnly: isAutoPopulated }}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label={<span>Email Address <span style={{ color: 'red' }}>*</span></span>}
                        type="email"
                        fullWidth
                        value={emailValue}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                clientDetails: { ...clientDetails, clientEmailAddress: e.target.value }
                            })
                        }
                        error={!isEmailValid && !isAutoPopulated}
                        helperText={!isEmailValid && !isAutoPopulated ? "Enter a valid email address" : ""}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        InputProps={{ readOnly: isAutoPopulated }}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label={<span>Applicant Level <span style={{ color: 'red' }}>*</span></span>}
                        fullWidth
                        value={clientDetails.clientApplicantLevel}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        InputProps={{ readOnly: true }}
                    />
                </Grid>
            </Grid>


            {/* <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto', marginTop: '15px' }}>
                {JSON.stringify(formData, null, 2)}
            </pre> */}


            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Tooltip
                    title={!isValid ? "All mandatory fields must be filled before proceeding." : ""}
                    arrow
                    disableHoverListener={isValid}
                >
                    <span>
                        <Button
                            variant="contained"
                            onClick={() => {
                                if (!isValid) {
                                    setAlertState({ open: true, message: "Mandatory fields are missing or invalid.", severity: "warning" });
                                } else {
                                    onNext();
                                }
                            }}
                            disabled={!isValid}
                        >
                            Next
                        </Button>
                    </span>
                </Tooltip>
            </Box>


            <Snackbar open={alertState.open} autoHideDuration={3000} onClose={handleCloseAlert}>
                <Alert onClose={handleCloseAlert} severity={alertState.severity} sx={{ width: '100%' }}>
                    {alertState.message}
                </Alert>
            </Snackbar>

            {/* Info Modal */}
            <Dialog open={openInfoModal} onClose={() => setOpenInfoModal(false)}>
                <DialogTitle>Client/Customer Details Instructions</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {`In this step, you are required to provide details for the client/customer.
            
For suppliers with an applicant level of "L1": 
• Client details are automatically filled with pre-configured data and are read-only.

For suppliers with an applicant level of "L2": 
• The fields are editable. Please enter:
   - TIN (exactly 10 digits)
   - Legal Name (at least 3 characters)
   - Phone Number (numerical)
   - Email Address (must be valid)
   
The Client Applicant Level is defaulted to "L1".`}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenInfoModal(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ClientCustomerStep;

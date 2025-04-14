import React, { useState } from 'react';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Divider
} from '@mui/material';

const TransactionDetailsTemporaryImportRenewal = ({ formData, setFormData, onNext, onBack }) => {
    // Destructure transactionDetails from the form data.
    const { transactionDetails } = formData;

    // Local state for the info modal.
    const [openInfoDialog, setOpenInfoDialog] = useState(false);

    // Validity check: required fields (original certificate number, start date, end date, description)
    // For renewal we assume vehicle details are also required.
    const isValid =
        transactionDetails.originalCertificateNumber.trim() !== '' &&
        transactionDetails.transactionStartDate !== '' &&
        transactionDetails.transactionEndDate !== '' &&
        transactionDetails.description.trim() !== '' &&
        transactionDetails.vehicleOwner &&
        transactionDetails.vehicleMake &&
        transactionDetails.vehicleChassis &&
        transactionDetails.vehicleEngine &&
        transactionDetails.vehicleYear &&
        transactionDetails.vehicleCurrency &&
        transactionDetails.vehicleInvoiceValue &&
        transactionDetails.vehicleDuty;

    return (
        <Box>
            {/* Header with Info Icon */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DirectionsCarIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2', flex: 1 }}>
                    Step 5: Transaction Details : Temporary Importation - Renewal
                </Typography>
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={<InfoOutlinedIcon />}
                    onClick={() => setOpenInfoDialog(true)}
                >
                    Info
                </Button>
            </Box>
            <Divider
                sx={{
                    height: '2px',
                    width: '100%',
                    background: 'linear-gradient(to right, #2196F3, #21CBF3)',
                    mb: 2
                }}
            />

            <Grid container spacing={2}>
                {/* Original Certificate Number */}
                <Grid item xs={12}>
                    <TextField
                        label="Original EACOP Transaction Certificate Number"
                        fullWidth
                        value={transactionDetails.originalCertificateNumber || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    originalCertificateNumber: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Transaction Start Date */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Start Date (yyyy-mm-dd)"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={transactionDetails.transactionStartDate}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    transactionStartDate: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Transaction End Date */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="End Date (yyyy-mm-dd)"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={transactionDetails.transactionEndDate}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    transactionEndDate: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Description */}
                <Grid item xs={12}>
                    <TextField
                        label="Description (Tax exclusive amounts)"
                        fullWidth
                        multiline
                        rows={3}
                        value={transactionDetails.description || ""}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    description: e.target.value
                                }
                            })
                        }
                    />
                </Grid>

                {/* Header for Vehicle Details */}
                <Grid item xs={12}>
                    <Typography variant="subtitle1" sx={{ mt: 2 }}>
                        Vehicle Details
                    </Typography>
                </Grid>

                {/* Registered Owner Name */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Registered Owner Name"
                        fullWidth
                        value={transactionDetails.vehicleOwner || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    vehicleOwner: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Vehicle Make */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Vehicle Make"
                        fullWidth
                        value={transactionDetails.vehicleMake || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    vehicleMake: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Chassis Number */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Chassis Number"
                        fullWidth
                        value={transactionDetails.vehicleChassis || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    vehicleChassis: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Engine Number */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Engine Number"
                        fullWidth
                        value={transactionDetails.vehicleEngine || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    vehicleEngine: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Year of Manufacture */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Year of Manufacture"
                        type="number"
                        fullWidth
                        inputProps={{ min: 1900, max: new Date().getFullYear(), step: 1 }}
                        value={transactionDetails.vehicleYear || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    vehicleYear: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Currency */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Currency"
                        fullWidth
                        value={transactionDetails.vehicleCurrency || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    vehicleCurrency: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Dutiable Value/Invoice Value */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Dutiable Value/Invoice Value"
                        fullWidth
                        value={transactionDetails.vehicleInvoiceValue || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    vehicleInvoiceValue: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Duty on the Vehicle */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Duty on the Vehicle"
                        fullWidth
                        value={transactionDetails.vehicleDuty || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: {
                                    ...transactionDetails,
                                    vehicleDuty: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
            </Grid>

            {/* Navigation Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button
                    variant="contained"
                    onClick={() => {
                        console.log("Form Data at Temporary Import Renewal Step:", formData);
                        onNext();
                    }}
                    disabled={!isValid}
                >
                    Next
                </Button>
            </Box>

            {/* Info Dialog */}
            <Dialog open={openInfoDialog} onClose={() => setOpenInfoDialog(false)}>
                <DialogTitle>Transaction Renewal Instructions</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Please ensure you fill out the original certificate number and provide accurate
                        start and end dates for the renewal period. Also, enter all vehicle details as they appear
                        on the original certificate. These details are required for the renewal process.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenInfoDialog(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default TransactionDetailsTemporaryImportRenewal;

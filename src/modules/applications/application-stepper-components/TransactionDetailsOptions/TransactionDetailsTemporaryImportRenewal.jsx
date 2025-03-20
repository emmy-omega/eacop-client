import React from 'react';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { Box, Typography, Grid, TextField, Button } from '@mui/material';

const TransactionDetailsTemporaryImportRenewal = ({ formData, setFormData, onNext, onBack }) => {
    const { transaction } = formData;
    const isValid =
        transaction.originalCertificateNumber.trim() !== '' &&
        transaction.durationStart !== '' &&
        transaction.durationEnd !== '' &&
        transaction.description.trim() !== '';

    return (
        <Box>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DirectionsCarIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 5: Transaction Details : Temporary Importation - Renewal
                </Typography>
            </Box>


            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <TextField
                        label="Original EACOP Transaction Certificate Number"
                        fullWidth
                        value={transaction.originalCertificateNumber || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, originalCertificateNumber: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Start Date (dd/mm/yyyy)"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={transaction.durationStart}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, durationStart: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="End Date (dd/mm/yyyy)"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={transaction.durationEnd}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, durationEnd: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12}>
                    <TextField
                        label="Description (Tax exclusive amounts)"
                        fullWidth
                        multiline
                        rows={3}
                        value={transaction.description}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, description: e.target.value }
                            })
                        }
                    />
                </Grid>
                {/* Vehicle Details */}
                <Grid item xs={12}>
                    <Typography variant="subtitle1">Vehicle Details</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Registered Owner Name"
                        fullWidth
                        value={transaction.vehicleOwner || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, vehicleOwner: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Vehicle Make"
                        fullWidth
                        value={transaction.vehicleMake || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, vehicleMake: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Chassis Number"
                        fullWidth
                        value={transaction.vehicleChassis || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, vehicleChassis: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Engine Number"
                        fullWidth
                        value={transaction.vehicleEngine || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, vehicleEngine: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Year of Manufacture"
                        fullWidth
                        value={transaction.vehicleYear || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, vehicleYear: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Currency"
                        fullWidth
                        value={transaction.vehicleCurrency || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, vehicleCurrency: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Dutiable Value/Invoice Value"
                        fullWidth
                        value={transaction.vehicleInvoiceValue || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, vehicleInvoiceValue: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Duty on the Vehicle"
                        fullWidth
                        value={transaction.vehicleDuty || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, vehicleDuty: e.target.value }
                            })
                        }
                    />
                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" onClick={onNext} disabled={!isValid}>
                    Next
                </Button>
            </Box>
        </Box>
    );
};

export default TransactionDetailsTemporaryImportRenewal;

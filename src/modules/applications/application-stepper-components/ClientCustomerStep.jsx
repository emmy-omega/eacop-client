import React from 'react';
import GroupIcon from '@mui/icons-material/Group';
import { Box, Typography, Grid, TextField, Button } from '@mui/material';

const ClientCustomerStep = ({ formData, setFormData, onNext, onBack }) => {
    const { client } = formData;
    const isValid = client.businessReg.trim() !== '' && client.tin.trim() !== '';
    return (
        <Box>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <GroupIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 3: Client/Customer Details
                </Typography>
            </Box>

            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />
            <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Business Registration Number"
                        fullWidth
                        value={client.businessReg}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                client: { ...client, businessReg: e.target.value }
                            })
                        }
                        error={client.businessReg.trim() === ''}
                        helperText={client.businessReg.trim() === '' ? 'Required' : ''}
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="TIN"
                        fullWidth
                        value={client.tin}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                client: { ...client, tin: e.target.value }
                            })
                        }
                        error={client.tin.trim() === ''}
                        helperText={client.tin.trim() === '' ? 'Required' : ''}
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Legal Name"
                        fullWidth
                        value={client.legalName}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                client: { ...client, legalName: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Phone Number"
                        fullWidth
                        value={client.phone}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                client: { ...client, phone: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Email Address"
                        type="email"
                        fullWidth
                        value={client.email}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                client: { ...client, email: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Level (Auto-filled)"
                        fullWidth
                        value={client.level}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                client: { ...client, level: e.target.value }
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

export default ClientCustomerStep;

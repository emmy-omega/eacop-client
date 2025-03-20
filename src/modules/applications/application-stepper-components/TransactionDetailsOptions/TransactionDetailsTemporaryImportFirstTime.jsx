import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    Divider
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';

const vehicleDutyOptions = [
    "Import duty",
    "Excise duty",
    "Value Added Tax",
    "Withholding tax",
    "Environmental levy",
    "Infrastructure Levy"
];

const currencyOptions = [
    { value: "UGX", label: "UGX" },
    { value: "USD", label: "USD" },
    { value: "TZS", label: "TzShs" }
];

const TransactionDetailsTemporaryImportFirstTime = ({ formData, setFormData, onNext, onBack }) => {
    const { transaction } = formData;

    const vehicleRecords = transaction.vehicleRecords || [];


    const [vehicleForm, setVehicleForm] = useState({
        vehicleOwner: '',
        vehicleMake: '',
        vehicleChassis: '',
        vehicleEngine: '',
        vehicleYear: '',
        vehicleCurrency: '',
        vehicleInvoiceValue: '',
        vehicleDuty: ''
    });


    const [editingIndex, setEditingIndex] = useState(-1);


    const [deleteIndex, setDeleteIndex] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);


    const stepValid =
        transaction.durationStart !== '' &&
        transaction.durationEnd !== '' &&
        transaction.description.trim() !== '' &&
        vehicleRecords.length > 0;


    const handleAddOrUpdateVehicle = () => {

        if (
            vehicleForm.vehicleOwner.trim() === '' ||
            vehicleForm.vehicleMake.trim() === '' ||
            vehicleForm.vehicleChassis.trim() === '' ||
            vehicleForm.vehicleEngine.trim() === '' ||
            vehicleForm.vehicleYear.trim() === '' ||
            vehicleForm.vehicleCurrency === '' ||
            vehicleForm.vehicleInvoiceValue.trim() === '' ||
            vehicleForm.vehicleDuty === ''
        ) {
            alert('Please fill in all vehicle details.');
            return;
        }

        if (isNaN(vehicleForm.vehicleYear) || vehicleForm.vehicleYear.length < 4) {
            alert('Please enter a valid year.');
            return;
        }

        let newRecords = [...vehicleRecords];
        if (editingIndex === -1) {

            newRecords.push({ ...vehicleForm });
        } else {

            newRecords[editingIndex] = { ...vehicleForm };
            setEditingIndex(-1);
        }

        setFormData({
            ...formData,
            transaction: { ...transaction, vehicleRecords: newRecords }
        });

        setVehicleForm({
            vehicleOwner: '',
            vehicleMake: '',
            vehicleChassis: '',
            vehicleEngine: '',
            vehicleYear: '',
            vehicleCurrency: '',
            vehicleInvoiceValue: '',
            vehicleDuty: ''
        });
    };


    const handleEditRecord = (index) => {
        const record = vehicleRecords[index];
        setVehicleForm({ ...record });
        setEditingIndex(index);
    };


    const handleDeleteRecord = (index) => {
        setDeleteIndex(index);
        setOpenDeleteDialog(true);
    };


    const confirmDeleteRecord = () => {
        let newRecords = [...vehicleRecords];
        newRecords.splice(deleteIndex, 1);
        setFormData({
            ...formData,
            transaction: { ...transaction, vehicleRecords: newRecords }
        });
        setOpenDeleteDialog(false);
        setDeleteIndex(null);
    };


    const renderVehicleTable = () => {
        if (vehicleRecords.length === 0) return null;
        return (
            <Box sx={{ mt: 4 }}>
                <Typography variant="subtitle1" gutterBottom>
                    Added Vehicle Records
                </Typography>
                <TableContainer component={Paper}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>S/N</TableCell>
                                <TableCell>Owner Name</TableCell>
                                <TableCell>Make</TableCell>
                                <TableCell>Chassis #</TableCell>
                                <TableCell>Engine #</TableCell>
                                <TableCell>Year</TableCell>
                                <TableCell>Currency</TableCell>
                                <TableCell>Invoice Value</TableCell>
                                <TableCell>Duty</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {vehicleRecords.map((record, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell>{record.vehicleOwner}</TableCell>
                                    <TableCell>{record.vehicleMake}</TableCell>
                                    <TableCell>{record.vehicleChassis}</TableCell>
                                    <TableCell>{record.vehicleEngine}</TableCell>
                                    <TableCell>{record.vehicleYear}</TableCell>
                                    <TableCell>{record.vehicleCurrency}</TableCell>
                                    <TableCell>{record.vehicleInvoiceValue}</TableCell>
                                    <TableCell>{record.vehicleDuty}</TableCell>
                                    <TableCell align="center">
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => handleEditRecord(idx)}
                                            sx={{ mr: 1 }}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="error"
                                            onClick={() => handleDeleteRecord(idx)}
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        );
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DirectionsCarIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 5: Transaction Details : Temporary Importation - First Time
                </Typography>
            </Box>


            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />


            <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Transaction Start Date"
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
                        label="Transaction End Date"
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
            </Grid>


            <Box sx={{ mt: 4, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                    <DirectionsCarIcon sx={{ mr: 1, color: '#2196f3' }} />
                    Add Vehicle Details
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Registered Owner Name"
                            fullWidth
                            value={vehicleForm.vehicleOwner}
                            onChange={(e) =>
                                setVehicleForm({ ...vehicleForm, vehicleOwner: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Vehicle Make"
                            fullWidth
                            value={vehicleForm.vehicleMake}
                            onChange={(e) =>
                                setVehicleForm({ ...vehicleForm, vehicleMake: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Chassis Number"
                            fullWidth
                            value={vehicleForm.vehicleChassis}
                            onChange={(e) =>
                                setVehicleForm({ ...vehicleForm, vehicleChassis: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Engine Number"
                            fullWidth
                            value={vehicleForm.vehicleEngine}
                            onChange={(e) =>
                                setVehicleForm({ ...vehicleForm, vehicleEngine: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Year of Manufacture"
                            type="number"
                            fullWidth
                            inputProps={{ min: 1900, max: new Date().getFullYear(), step: 1 }}
                            value={vehicleForm.vehicleYear}
                            onChange={(e) =>
                                setVehicleForm({ ...vehicleForm, vehicleYear: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel id="currency-label">Currency</InputLabel>
                            <Select
                                labelId="currency-label"
                                label="Currency"
                                value={vehicleForm.vehicleCurrency}
                                onChange={(e) =>
                                    setVehicleForm({ ...vehicleForm, vehicleCurrency: e.target.value })
                                }
                            >
                                {currencyOptions.map((option) => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Dutiable Value/Invoice Value"
                            fullWidth
                            type="number"
                            value={vehicleForm.vehicleInvoiceValue}
                            onChange={(e) =>
                                setVehicleForm({ ...vehicleForm, vehicleInvoiceValue: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel id="duty-label">Duty on the Vehicle</InputLabel>
                            <Select
                                labelId="duty-label"
                                label="Duty on the Vehicle"
                                value={vehicleForm.vehicleDuty}
                                onChange={(e) =>
                                    setVehicleForm({ ...vehicleForm, vehicleDuty: e.target.value })
                                }
                            >
                                {vehicleDutyOptions.map((duty) => (
                                    <MenuItem key={duty} value={duty}>
                                        {duty}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button variant="contained" onClick={handleAddOrUpdateVehicle}>
                        {editingIndex === -1 ? 'Add Vehicle' : 'Update Vehicle'}
                    </Button>
                </Box>
            </Box>


            {renderVehicleTable()}


            <Dialog
                open={openDeleteDialog}
                onClose={() => setOpenDeleteDialog(false)}
            >
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this vehicle record?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteRecord}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>


            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" onClick={onNext} disabled={!stepValid}>
                    Next
                </Button>
            </Box>
        </Box>
    );
};

export default TransactionDetailsTemporaryImportFirstTime;

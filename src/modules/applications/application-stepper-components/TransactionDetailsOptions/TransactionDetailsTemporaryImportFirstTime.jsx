import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    InputLabel,
    TextField,
    Button,
    Divider,
    FormControl,
    Select,
    MenuItem,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Snackbar,
    Alert
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';

// Currency options.
const currencyOptions = [
    { value: "UGX", label: "UGX" },
    { value: "USD", label: "USD" },
    { value: "TZS", label: "TzShs" }
];

// Tax options mapping (BenefitType values as expected by backend).
const taxOptions = [
    { label: "Import duty", value: "IMPORT_DUTY" },
    { label: "Excise duty", value: "EXCISE_DUTY" },
    { label: "Value Added Tax", value: "VAT" },
    { label: "Withholding tax", value: "WHT" },
    { label: "Environmental levy", value: "ENVIRONMENTAL_LEVY" },
    { label: "Infrastructure Levy", value: "INFRASTRUCTURE_LEVY" }
];

/*
  EACOPDocument class – wraps a file and converts its content into a Base64 string.
  This implementation ensures the file is read as an ArrayBuffer and encoded.
*/
class EACOPDocument {
    #file;
    constructor(file, attachmentType) {
        this.fileName = file.name;
        this.attachmentType = attachmentType;
        this.fileContent = null;
        this.fileType = file.name.split('.').pop().toLowerCase();
        this.#file = file;
    }
    async loadFileContent() {
        this.fileContent = await this._fileToBinary();
    }
    _fileToBinary() {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const arrayBuffer = reader.result;
                const uint8Array = new Uint8Array(arrayBuffer);
                const binary = Array.from(uint8Array)
                    .map(byte => String.fromCharCode(byte))
                    .join('');
                const base64 = btoa(binary);
                resolve(base64);
            };
            reader.onerror = error => reject(error);
            reader.readAsArrayBuffer(this.#file);
        });
    }
}

const TransactionDetailsTemporaryImportFirstTime = ({ formData, setFormData, onNext, onBack }) => {
    const { transactionDetails } = formData;
    const vehicleRecords = transactionDetails.transactionItems || [];

    // Generate allowed years (current year to current year -15).
    const currentYear = new Date().getFullYear();
    const allowedYears = [];
    for (let y = currentYear; y >= currentYear - 15; y--) {
        allowedYears.push(y);
    }

    // Vehicle form state.
    const [vehicleForm, setVehicleForm] = useState({
        vehicleOwner: '',
        vehicleMake: '',
        vehicleEngine: '',
        vehicleChassis: '',
        vehicleYear: '', // will be selected from dropdown
        vehicleCurrency: '',
        vehicleInvoiceValue: '', // stored as plain number string; displayed with commas on blur.
        dutyOnVehicle: '',       // same treatment as above.
        taxes: []                // each tax is { taxHead, amount }
    });

    // Tax input state.
    const [taxInput, setTaxInput] = useState({
        taxHead: '',
        taxAmount: ''
    });

    const [editingIndex, setEditingIndex] = useState(-1);
    const [deleteIndex, setDeleteIndex] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [viewRecord, setViewRecord] = useState(null);
    const [openViewModal, setOpenViewModal] = useState(false);
    const [openInfoModal, setOpenInfoModal] = useState(false);

    // Snackbar alert state.
    const [alertState, setAlertState] = useState({ open: false, message: '', severity: 'error' });
    const handleCloseAlert = () => setAlertState({ ...alertState, open: false });

    // Step validity: transaction dates, description and at least one vehicle record.
    const stepValid =
        transactionDetails.transactionStartDate !== '' &&
        transactionDetails.transactionEndDate !== '' &&
        transactionDetails.description &&
        transactionDetails.description.trim() !== '' &&
        vehicleRecords.length > 0;

    // --- TAX DISTRIBUTION FUNCTIONS ---

    const handleAddTax = () => {
        if (!taxInput.taxHead || taxInput.taxAmount === '') {
            setAlertState({ open: true, message: 'Please select a tax head and enter tax amount.', severity: 'error' });
            return;
        }
        const taxAmt = Number(taxInput.taxAmount);
        if (isNaN(taxAmt) || taxAmt <= 0) {
            setAlertState({ open: true, message: 'Please enter a valid tax amount.', severity: 'error' });
            return;
        }
        // Duty must be entered.
        const dutyVal = Number(vehicleForm.dutyOnVehicle.replace(/,/g, ''));
        if (!dutyVal) {
            setAlertState({ open: true, message: 'Please enter the Duty on the Vehicle first.', severity: 'error' });
            return;
        }
        // Prevent duplicate tax.
        if (vehicleForm.taxes.some(t => t.taxHead === taxInput.taxHead)) {
            setAlertState({ open: true, message: 'This tax has already been added.', severity: 'error' });
            return;
        }
        // Check new total will not exceed duty.
        const currentTaxSum = vehicleForm.taxes.reduce((acc, tax) => acc + Number(tax.amount), 0);
        if (currentTaxSum + taxAmt > dutyVal) {
            setAlertState({ open: true, message: 'Total tax amounts cannot exceed Duty on the Vehicle.', severity: 'error' });
            return;
        }
        // Add tax distribution.
        setVehicleForm({
            ...vehicleForm,
            taxes: [...vehicleForm.taxes, { taxHead: taxInput.taxHead, amount: taxAmt }]
        });
        setTaxInput({ taxHead: '', taxAmount: '' });
        setAlertState({ open: true, message: 'Tax added successfully.', severity: 'success' });
    };

    const handleRemoveTax = (index) => {
        const newTaxes = [...vehicleForm.taxes];
        newTaxes.splice(index, 1);
        setVehicleForm({ ...vehicleForm, taxes: newTaxes });
        setAlertState({ open: true, message: 'Tax removed.', severity: 'info' });
    };

    // --- DUTY ON VEHICLE AND DUTIABLE VALUE HANDLING ---
    // For these two fields, we use type="text" to prevent spinners.
    const handleInvoiceValueChange = (e) => {
        let value = e.target.value.replace(/,/g, '');
        if (!/^\d*$/.test(value)) return;
        setVehicleForm({ ...vehicleForm, vehicleInvoiceValue: value });
    };
    const handleInvoiceValueBlur = (e) => {
        let value = e.target.value.replace(/,/g, '');
        if (value !== '') {
            setVehicleForm({ ...vehicleForm, vehicleInvoiceValue: Number(value).toLocaleString() });
        }
    };

    const handleDutyOnVehicleChange = (e) => {
        let value = e.target.value.replace(/,/g, '');
        if (!/^\d*$/.test(value)) return;
        setVehicleForm({ ...vehicleForm, dutyOnVehicle: value });
    };
    const handleDutyOnVehicleBlur = (e) => {
        let value = e.target.value.replace(/,/g, '');
        if (value !== '') {
            setVehicleForm({ ...vehicleForm, dutyOnVehicle: Number(value).toLocaleString() });
        }
    };
    const handleDutyOnVehicleFocus = () => {
        if (!vehicleForm.vehicleInvoiceValue) {
            setAlertState({ open: true, message: 'Please enter Dutiable Value/Invoice Value first.', severity: 'warning' });
        }
    };

    // --- VEHICLE RECORD HANDLING ---
    // Disable "Add Vehicle" if total tax does not match duty.
    const totalTaxEntered = vehicleForm.taxes.reduce((acc, tax) => acc + Number(tax.amount), 0);
    const addVehicleDisabled =
        !vehicleForm.vehicleOwner ||
        !vehicleForm.vehicleMake ||
        !vehicleForm.vehicleEngine ||
        !vehicleForm.vehicleChassis ||
        !vehicleForm.vehicleYear ||
        !vehicleForm.vehicleCurrency ||
        !vehicleForm.vehicleInvoiceValue ||
        !vehicleForm.dutyOnVehicle ||
        totalTaxEntered !== Number(vehicleForm.dutyOnVehicle.replace(/,/g, ''));

    const handleAddOrUpdateVehicle = () => {
        if (
            vehicleForm.vehicleOwner.trim() === '' ||
            vehicleForm.vehicleMake.trim() === '' ||
            vehicleForm.vehicleEngine.trim() === '' ||
            vehicleForm.vehicleChassis.trim() === '' ||
            vehicleForm.vehicleYear === '' ||
            vehicleForm.vehicleCurrency === '' ||
            vehicleForm.vehicleInvoiceValue.trim() === '' ||
            vehicleForm.dutyOnVehicle === '' ||
            vehicleForm.taxes.length === 0
        ) {
            setAlertState({ open: true, message: 'Please fill in all required vehicle details, duty and tax distribution.', severity: 'error' });
            return;
        }
        // Validate Year of Manufacture: must be in allowedYears.
        const selectedYear = Number(vehicleForm.vehicleYear);
        if (selectedYear > currentYear || selectedYear < currentYear - 15) {
            setAlertState({ open: true, message: 'Year of Manufacture must be within the last 15 years and not exceed the current year.', severity: 'error' });
            return;
        }
        const dutyVal = Number(vehicleForm.dutyOnVehicle.replace(/,/g, ''));
        if (dutyVal !== totalTaxEntered) {
            setAlertState({ open: true, message: `The total tax amount (${totalTaxEntered}) must equal Duty on the Vehicle (${dutyVal}).`, severity: 'error' });
            return;
        }
        const newRecord = {
            itemType: "Vehicle",
            approved: true,
            productType: "GOODS",
            description: "",
            efrisCode: "",
            hsCode: "",
            measureUnit: "",
            currency: vehicleForm.vehicleCurrency,
            unitPrice: 0,
            quantity: 0,
            amount: 0,
            customsDuty: 0,
            entryNumber: "",
            registeredOwnerName: vehicleForm.vehicleOwner,
            vehicleMake: vehicleForm.vehicleMake,
            vehicleEngineNumber: vehicleForm.vehicleEngine,
            vehicleChasisNumber: vehicleForm.vehicleChassis,
            manufactureYear: vehicleForm.vehicleYear,
            dutiableInvoiceValue: Number(vehicleForm.vehicleInvoiceValue.replace(/,/g, '')),
            dutyOnVehicle: dutyVal,
            verifierRemarks: "",
            rejectionType: "",
            otherRejection: "",
            benefitsBreakDown: vehicleForm.taxes.map(tax => ({
                benefit: tax.taxHead,
                amount: Number(tax.amount),
                taxHead: tax.taxHead
            })),
            reviews: []
        };

        let newRecords = [...vehicleRecords];
        if (editingIndex === -1) {
            newRecords.push(newRecord);
        } else {
            newRecords[editingIndex] = newRecord;
            setEditingIndex(-1);
        }
        setFormData({
            ...formData,
            transactionDetails: {
                ...transactionDetails,
                transactionItems: newRecords
            }
        });
        setAlertState({ open: true, message: 'Vehicle record added successfully.', severity: 'success' });
        setVehicleForm({
            vehicleOwner: '',
            vehicleMake: '',
            vehicleEngine: '',
            vehicleChassis: '',
            vehicleYear: '',
            vehicleCurrency: '',
            vehicleInvoiceValue: '',
            dutyOnVehicle: '',
            taxes: []
        });
    };

    const handleEditRecord = (index) => {
        const record = vehicleRecords[index];
        setVehicleForm({
            vehicleOwner: record.registeredOwnerName || '',
            vehicleMake: record.vehicleMake || '',
            vehicleEngine: record.vehicleEngineNumber || '',
            vehicleChassis: record.vehicleChasisNumber || '',
            vehicleYear: record.manufactureYear || '',
            vehicleCurrency: record.currency || '',
            vehicleInvoiceValue: record.dutiableInvoiceValue ? record.dutiableInvoiceValue.toString() : '',
            dutyOnVehicle: record.dutyOnVehicle ? record.dutyOnVehicle.toString() : '',
            taxes: record.benefitsBreakDown ? record.benefitsBreakDown.map(t => ({ taxHead: t.taxHead, amount: t.amount })) : []
        });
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
            transactionDetails: {
                ...transactionDetails,
                transactionItems: newRecords
            }
        });
        setOpenDeleteDialog(false);
        setDeleteIndex(null);
        setAlertState({ open: true, message: 'Vehicle record deleted.', severity: 'info' });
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
                                <TableCell>Vehicle Make</TableCell>
                                <TableCell>Engine #</TableCell>
                                <TableCell>Year</TableCell>
                                <TableCell>Currency</TableCell>
                                <TableCell>Dutiable Value</TableCell>
                                <TableCell>Duty</TableCell>
                                <TableCell>Taxes</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {vehicleRecords.map((record, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell>{record.registeredOwnerName}</TableCell>
                                    <TableCell>{record.vehicleMake}</TableCell>
                                    <TableCell>{record.vehicleEngineNumber}</TableCell>
                                    <TableCell>{record.vehicleChasisNumber}</TableCell>
                                    <TableCell>{record.manufactureYear}</TableCell>
                                    <TableCell>{record.currency}</TableCell>
                                    <TableCell>{Number(record.dutiableInvoiceValue).toLocaleString()}</TableCell>
                                    <TableCell>{Number(record.dutyOnVehicle).toLocaleString()}</TableCell>
                                    <TableCell>
                                        {record.benefitsBreakDown && record.benefitsBreakDown.map((tax, i) => (
                                            <Box key={i} sx={{ display: 'flex', alignItems: 'center' }}>
                                                <MonetizationOnIcon sx={{ mr: 1, color: '#2196f3' }} />
                                                <Typography variant="body2">
                                                    {tax.taxHead}: {Number(tax.amount).toLocaleString()}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </TableCell>
                                    <TableCell align="center">
                                        <Button size="small" variant="outlined" onClick={() => handleEditRecord(idx)} sx={{ mr: 1 }}>
                                            Edit
                                        </Button>
                                        <Button size="small" variant="outlined" color="error" onClick={() => handleDeleteRecord(idx)}>
                                            Delete
                                        </Button>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="primary"
                                            onClick={() => { setViewRecord(record); setOpenViewModal(true); }}
                                            sx={{ ml: 1 }}
                                        >
                                            View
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

    const renderViewModal = () => {
        if (!viewRecord) return null;
        return (
            <Dialog open={openViewModal} onClose={() => setOpenViewModal(false)} fullWidth maxWidth="md">
                <DialogTitle>Vehicle Record Details</DialogTitle>
                <DialogContent dividers>
                    <Typography variant="body1"><strong>Owner Name:</strong> {viewRecord.registeredOwnerName}</Typography>
                    <Typography variant="body1"><strong>Vehicle Make:</strong> {viewRecord.vehicleMake}</Typography>
                    <Typography variant="body1"><strong>Engine Number:</strong> {viewRecord.vehicleEngineNumber}</Typography>
                    <Typography variant="body1"><strong>Chassis Number:</strong> {viewRecord.vehicleChasisNumber}</Typography>
                    <Typography variant="body1"><strong>Year:</strong> {viewRecord.manufactureYear}</Typography>
                    <Typography variant="body1"><strong>Currency:</strong> {viewRecord.currency}</Typography>
                    <Typography variant="body1"><strong>Dutiable Value:</strong> {Number(viewRecord.dutiableInvoiceValue).toLocaleString()}</Typography>
                    <Typography variant="body1"><strong>Duty on Vehicle:</strong> {Number(viewRecord.dutyOnVehicle).toLocaleString()}</Typography>
                    <Typography variant="body1"><strong>Taxes Distribution:</strong></Typography>
                    {viewRecord.benefitsBreakDown && viewRecord.benefitsBreakDown.map((tax, i) => (
                        <Box key={i} sx={{ display: 'flex', alignItems: 'center', pl: 2 }}>
                            <RequestQuoteIcon sx={{ mr: 1, color: '#2196f3' }} />
                            <Typography variant="body2">{tax.taxHead}: {Number(tax.amount).toLocaleString()}</Typography>
                        </Box>
                    ))}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenViewModal(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        );
    };

    const renderInfoModal = () => (
        <Dialog open={openInfoModal} onClose={() => setOpenInfoModal(false)} fullWidth maxWidth="sm">
            <DialogTitle>Page Instructions</DialogTitle>
            <DialogContent dividers>
                <DialogContentText>
                    <strong>Dutiable Value/Invoice Value</strong> is the gross value of the vehicle. Enter a numerical value (displayed with commas).
                    <br /><br />
                    <strong>Duty on the Vehicle</strong> is the tax payable on the vehicle. It cannot exceed the Dutiable Value.
                    <br /><br />
                    Please distribute the Duty amount into the various tax categories using the Tax Distribution section.
                    The total tax amounts must exactly match the Duty on the Vehicle.
                    <br /><br />
                    For <strong>Year of Manufacture</strong>, select from the dropdown. Allowed years are from the current year down to 15 years before.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setOpenInfoModal(false)}>Close</Button>
            </DialogActions>
        </Dialog>
    );

    // Snackbar for alerts.
    const renderSnackbar = () => (
        <Snackbar open={alertState.open} autoHideDuration={3000} onClose={handleCloseAlert}>
            <Alert onClose={handleCloseAlert} severity={alertState.severity} sx={{ width: '100%' }}>
                {alertState.message}
            </Alert>
        </Snackbar>
    );

    // Step is valid if transaction info exists and at least one vehicle record is added.
    const overallStepValid =
        transactionDetails.transactionStartDate &&
        transactionDetails.transactionEndDate &&
        transactionDetails.description &&
        vehicleRecords.length > 0;

    return (
        <Box>
            {/* Header with Info Icon */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DirectionsCarIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2', flex: 1 }}>
                    Step 5: Transaction Details : Temporary Importation - First Time
                </Typography>
                <Button variant="outlined" size="small" startIcon={<InfoOutlinedIcon />} onClick={() => setOpenInfoModal(true)}>
                    Info
                </Button>
            </Box>
            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />

            {/* Transaction Dates and Description */}
            <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Transaction Start Date"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={transactionDetails.transactionStartDate}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: { ...transactionDetails, transactionStartDate: e.target.value }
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
                        value={transactionDetails.transactionEndDate}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: { ...transactionDetails, transactionEndDate: e.target.value }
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
                        value={transactionDetails.description || ""}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transactionDetails: { ...transactionDetails, description: e.target.value }
                            })
                        }
                    />
                </Grid>
            </Grid>

            {/* Vehicle Details Form */}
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
                            onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleOwner: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Vehicle Make"
                            fullWidth
                            value={vehicleForm.vehicleMake}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleMake: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Engine Number"
                            fullWidth
                            value={vehicleForm.vehicleEngine}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleEngine: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Chasis Number"
                            fullWidth
                            value={vehicleForm.vehicleChassis}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleChassis: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel id="year-label">Year of Manufacture</InputLabel>
                            <Select
                                labelId="year-label"
                                label="Year of Manufacture"
                                value={vehicleForm.vehicleYear}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleYear: e.target.value })}
                            >
                                {allowedYears.map(year => (
                                    <MenuItem key={year} value={year}>{year}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel id="currency-label">Currency</InputLabel>
                            <Select
                                labelId="currency-label"
                                label="Currency"
                                value={vehicleForm.vehicleCurrency}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleCurrency: e.target.value })}
                            >
                                {currencyOptions.map(option => (
                                    <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Dutiable Value/Invoice Value"
                            fullWidth
                            type="text"
                            value={vehicleForm.vehicleInvoiceValue}
                            onChange={handleInvoiceValueChange}
                            onBlur={handleInvoiceValueBlur}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Duty on the Vehicle"
                            fullWidth
                            type="text"
                            value={vehicleForm.dutyOnVehicle}
                            onFocus={handleDutyOnVehicleFocus}
                            onChange={handleDutyOnVehicleChange}
                            onBlur={handleDutyOnVehicleBlur}
                        />
                    </Grid>
                </Grid>

                {/* Taxes Distribution Section */}
                <Box sx={{ mt: 4, p: 2, border: '1px solid #2196f3', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <RequestQuoteIcon sx={{ mr: 1, color: '#2196f3' }} />
                        <b>Taxes Distribution</b>

                    </Box>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel id="tax-head-label">Tax Head</InputLabel>
                                <Select
                                    labelId="tax-head-label"
                                    label="Tax Head"
                                    value={taxInput.taxHead}
                                    onChange={(e) => setTaxInput({ ...taxInput, taxHead: e.target.value })}
                                >
                                    {taxOptions
                                        .filter(option => !vehicleForm.taxes.some(t => t.taxHead === option.value))
                                        .map(tax => (
                                            <MenuItem key={tax.value} value={tax.value}>
                                                {tax.label}
                                            </MenuItem>
                                        ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Tax Amount"
                                fullWidth
                                type="number"
                                value={taxInput.taxAmount}
                                onChange={(e) => setTaxInput({ ...taxInput, taxAmount: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Button variant="contained" onClick={handleAddTax}>
                                Add Tax
                            </Button>
                        </Grid>
                    </Grid>
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="body1">
                            Total Taxes Entered: {vehicleForm.taxes.reduce((acc, tax) => acc + Number(tax.amount), 0)}
                        </Typography>
                        <Typography variant="body2">
                            Duty on Vehicle: {vehicleForm.dutyOnVehicle}
                        </Typography>
                    </Box>
                    {vehicleForm.taxes.length > 0 && (
                        <TableContainer component={Paper} sx={{ mt: 2 }}>
                            <Table size="small">
                                <TableHead sx={{ backgroundColor: '#2196f3' }}>
                                    <TableRow>
                                        <TableCell sx={{ color: '#fff' }}>S/N</TableCell>
                                        <TableCell sx={{ color: '#fff' }}>Tax Head</TableCell>
                                        <TableCell sx={{ color: '#fff' }}>Tax Amount</TableCell>
                                        <TableCell align="center" sx={{ color: '#fff' }}>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {vehicleForm.taxes.map((tax, idx) => (
                                        <TableRow key={idx}>
                                            <TableCell>{idx + 1}</TableCell>
                                            <TableCell>{tax.taxHead}</TableCell>
                                            <TableCell>{Number(tax.amount).toLocaleString()}</TableCell>
                                            <TableCell align="center">
                                                <Button size="small" variant="outlined" onClick={() => handleRemoveTax(idx)}>
                                                    Remove
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Box>

                {/* "Add Vehicle" Button – Enabled only when all required fields are valid and total tax equals duty */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button
                        variant="contained"
                        onClick={handleAddOrUpdateVehicle}
                        disabled={addVehicleDisabled}
                    >
                        {editingIndex === -1 ? 'Add Vehicle' : 'Update Vehicle'}
                    </Button>
                </Box>
            </Box>

            {/* Render Vehicle Records Table */}
            {renderVehicleTable()}

            {/* Delete Confirmation Dialog */}
            <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this vehicle record?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteRecord}>Delete</Button>
                </DialogActions>
            </Dialog>

            {/* View Record Modal */}
            {renderViewModal()}

            {/* Info Modal for Page Instructions */}
            {renderInfoModal()}

            {/* Snackbar for Alerts */}
            {renderSnackbar()}

            {/* Navigation Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button
                    variant="contained"
                    onClick={() => {
                        console.log("Request body (formData) at TransactionDetailsTemporaryImportFirstTime:", JSON.stringify(formData, null, 2));
                        onNext();
                    }}
                    disabled={!overallStepValid}
                >
                    Next
                </Button>
            </Box>
            <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto' }}>
                {JSON.stringify(formData, null, 2)}
            </pre>
        </Box>
    );
};

export default TransactionDetailsTemporaryImportFirstTime;

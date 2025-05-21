import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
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
    Divider,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormLabel,
    Checkbox,
    OutlinedInput,
    Chip
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const usageAndPerformanceOptions = [
    'Uganda',
    'Tanzania',
    'Uganda and Tanzania'
];

const currencyOptions = [
    { value: 'UGX', label: 'UGX' },
    { value: 'TZS', label: 'TZS' },
    { value: 'USD', label: 'USD' }
];

const taxOptions = ['VAT', 'EXCISE_DUTY', 'WHT0', 'WHT5', 'WHT10'];

const TransactionDetailsLocalSuppliesAmendment = ({
    formData,
    setFormData,
    onNext,
    onBack,
    navigateToBulkUpload
}) => {
    const { transactionDetails } = formData;
    const [referenceNo, setReferenceNo] = useState(transactionDetails?.referenceNo || '');
    const [refNoError, setRefNoError] = useState('');

    const [startDate, setStartDate] = useState(transactionDetails.transactionStartDate || '');
    const [endDate, setEndDate] = useState(transactionDetails.transactionEndDate || '');
    const [description, setDescription] = useState(transactionDetails.description || '');
    const [countryOfUsage, setCountryOfUsage] = useState(transactionDetails.countryOfUsage || '');
    const [countryOfPerformance, setCountryOfPerformance] = useState(
        transactionDetails.countryOfPerformance || ''
    );
    const [isFirstTimeImport, setIsFirstTimeImport] = useState(
        transactionDetails.isFirstTimeImport || 'Y'
    );

    const itemsRecords = transactionDetails.transactionItems || [];
    const [itemRecords, setItemRecords] = useState(itemsRecords);

    const [itemForm, setItemForm] = useState({
        description: '',
        measureUnit: '',
        hsCodeRequired: false,
        efrisCode: '',
        unitPrice: '',
        quantity: '',
        currency: '',
        taxTypes: []
    });

    const [computedAmount, setComputedAmount] = useState(0);
    const [itemEditIndex, setItemEditIndex] = useState(-1);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [deleteIndex, setDeleteIndex] = useState(null);
    const [openViewDialog, setOpenViewDialog] = useState(false);
    const [viewItem, setViewItem] = useState(null);
    const [openProceedDialog, setOpenProceedDialog] = useState(false);

    useEffect(() => {
        const price = parseFloat(itemForm.unitPrice);
        const qty = parseFloat(itemForm.quantity);
        if (!isNaN(price) && !isNaN(qty)) {
            setComputedAmount(price * qty);
        } else {
            setComputedAmount(0);
        }
    }, [itemForm.unitPrice, itemForm.quantity]);

    const isMainValid =
        referenceNo.trim() !== '' && startDate !== '' && endDate !== '' && description.trim() !== '';


    const fetchApplicationByRefNo = async () => {
        try {
            setRefNoError('');


            const filteredApps = await ApplicationsApis.getAllApplicationsbyRefNo(referenceNo);

            if (!filteredApps || filteredApps.length === 0) {

                setRefNoError('EACOP reference number does not exist.');
                return;
            }


            const foundRecord = filteredApps[0];
            const { transactionDetails: fetchedTD = {} } = foundRecord;

            setStartDate(fetchedTD.transactionStartDate || '');
            setEndDate(fetchedTD.transactionEndDate || '');
            setDescription(fetchedTD.description || '');
            setCountryOfUsage(fetchedTD.countryOfUsage || '');
            setCountryOfPerformance(fetchedTD.countryOfPerformance || '');
            setIsFirstTimeImport(fetchedTD.isFirstTimeImport || 'N');
            setItemRecords(fetchedTD.transactionItems || []);

            const updatedTD = {
                ...transactionDetails,
                referenceNo,
                transactionStartDate: fetchedTD.transactionStartDate || '',
                transactionEndDate: fetchedTD.transactionEndDate || '',
                description: fetchedTD.description || '',
                countryOfUsage: fetchedTD.countryOfUsage || '',
                countryOfPerformance: fetchedTD.countryOfPerformance || '',
                isFirstTimeImport: fetchedTD.isFirstTimeImport || 'N',
                transactionItems: fetchedTD.transactionItems || []
            };
            setFormData({
                ...formData,
                transactionDetails: updatedTD
            });

        } catch (error) {
            console.error('Error fetching data by refNo:', error);
            setRefNoError('EACOP reference number does not exist or an error occurred.');
        }
    };

    const handleAddOrUpdateItem = () => {
        if (
            itemForm.description.trim() === '' ||
            itemForm.measureUnit.trim() === '' ||
            itemForm.currency === '' ||
            itemForm.unitPrice === '' ||
            itemForm.quantity === '' ||
            itemForm.taxTypes.length === 0
        ) {
            alert('Please fill in all required fields for the good/service record and select at least one tax type.');
            return;
        }
        if (isNaN(itemForm.unitPrice) || isNaN(itemForm.quantity)) {
            alert('Unit Price and Quantity must be numerical.');
            return;
        }

        const newItem = {
            itemType: 'Product',
            approved: true,
            productType: 'GOODS',
            description: itemForm.description,
            measureUnit: itemForm.measureUnit,
            efrisCode: itemForm.hsCodeRequired ? itemForm.efrisCode : '',
            hsCode: itemForm.hsCodeRequired ? itemForm.efrisCode : '',
            currency: itemForm.currency,
            unitPrice: parseFloat(itemForm.unitPrice),
            quantity: parseFloat(itemForm.quantity),
            amount: parseFloat(itemForm.unitPrice) * parseFloat(itemForm.quantity),
            benefitsBreakDown: itemForm.taxTypes.map((tax) => ({
                benefit: tax,
                amount: 0
            })),
            customsDuty: 0,
            entryNumber: '',
            registeredOwnerName: '',
            vehicleMake: '',
            vehicleChassisNumber: '',
            vehicleEngineNumber: '',
            manufactureYear: '',
            dutiableInvoiceValue: 0,
            dutyOnVehicle: 0,
            verifierRemarks: '',
            rejectionType: '',
            otherRejection: '',
            reviews: []
        };

        let newRecords = [...itemRecords];
        if (itemEditIndex === -1) {
            newRecords.push(newItem);
        } else {
            newRecords[itemEditIndex] = newItem;
            setItemEditIndex(-1);
        }
        setItemRecords(newRecords);

        const updatedTransactionDetails = {
            ...transactionDetails,
            referenceNo,
            transactionItems: newRecords
        };

        setFormData({ ...formData, transactionDetails: updatedTransactionDetails });
        setItemForm({
            description: '',
            measureUnit: '',
            hsCodeRequired: false,
            efrisCode: '',
            unitPrice: '',
            quantity: '',
            currency: '',
            taxTypes: []
        });
        setComputedAmount(0);
    };


    const handleEditItem = (index) => {
        const item = itemRecords[index];
        setItemForm({
            description: item.description,
            measureUnit: item.measureUnit,
            hsCodeRequired: !!item.efrisCode,
            efrisCode: item.efrisCode,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            currency: item.currency,
            taxTypes: item.benefitsBreakDown ? item.benefitsBreakDown.map((b) => b.benefit) : []
        });
        setItemEditIndex(index);
    };

    const handleDeleteItem = (index) => {
        setDeleteIndex(index);
        setOpenDeleteDialog(true);
    };

    const confirmDeleteItem = () => {
        let newRecords = [...itemRecords];
        newRecords.splice(deleteIndex, 1);
        setItemRecords(newRecords);

        const updatedTransactionDetails = {
            ...transactionDetails,
            referenceNo,
            transactionItems: newRecords
        };

        setFormData({ ...formData, transactionDetails: updatedTransactionDetails });
        setOpenDeleteDialog(false);
        setDeleteIndex(null);
    };

    const handleViewItem = (index) => {
        setViewItem(itemRecords[index]);
        setOpenViewDialog(true);
    };

    const handleNext = () => {
        if (itemRecords.length === 0) {
            alert('Please add at least one good or service record before proceeding.');
            return;
        }
        const updatedTransactionDetails = {
            ...transactionDetails,
            referenceNo,
            transactionStartDate: startDate,
            transactionEndDate: endDate,
            description: description,
            countryOfUsage: countryOfUsage,
            countryOfPerformance: countryOfPerformance,
            isFirstTimeImport: isFirstTimeImport,
            transactionItems: itemRecords
        };
        setFormData({ ...formData, transactionDetails: updatedTransactionDetails });
        setOpenProceedDialog(true);
    };

    const confirmProceed = () => {
        setOpenProceedDialog(false);
        console.log('Form Data:', formData);
        console.log('JSON Stringified formData:', JSON.stringify(formData));
        onNext();
    };

    return (
        <Box sx={{ p: 3 }}>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <LocalShippingIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', flex: 1 }}>
                    Transaction Details: Local Supplies / Goods - Amendment
                </Typography>
                <Button variant="outlined" size="small" startIcon={<InfoOutlinedIcon />} onClick={() => { }}>
                    Info
                </Button>
            </Box>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Original EACOP Transaction Certificate Number (ReferenceNo) *"
                        fullWidth
                        value={referenceNo}
                        onChange={(e) => setReferenceNo(e.target.value)}
                        error={!!refNoError}
                        helperText={refNoError}
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Button
                        variant="contained"
                        sx={{ mt: { xs: 2, sm: 0 } }}
                        onClick={fetchApplicationByRefNo}
                    >
                        Fetch Application
                    </Button>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                    <TextField
                        label="Start Date"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <TextField
                        label="End Date"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <TextField
                        label="Description (Tax exclusive amounts)"
                        fullWidth
                        multiline
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                        <InputLabel id="usage-label">Country of Usage *</InputLabel>
                        <Select
                            labelId="usage-label"
                            label="Country of Usage *"
                            value={countryOfUsage}
                            onChange={(e) => setCountryOfUsage(e.target.value)}
                        >
                            {usageAndPerformanceOptions.map((opt) => (
                                <MenuItem key={opt} value={opt}>
                                    {opt}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                        <InputLabel id="performance-label">Country of Performance *</InputLabel>
                        <Select
                            labelId="performance-label"
                            label="Country of Performance *"
                            value={countryOfPerformance}
                            onChange={(e) => setCountryOfPerformance(e.target.value)}
                        >
                            {usageAndPerformanceOptions.map((opt) => (
                                <MenuItem key={opt} value={opt}>
                                    {opt}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <FormControl component="fieldset">
                        <FormLabel component="legend">Is First Time Import?</FormLabel>
                        <RadioGroup
                            row
                            value={isFirstTimeImport}
                            onChange={(e) => setIsFirstTimeImport(e.target.value)}
                        >
                            <FormControlLabel value="Y" control={<Radio />} label="Yes" />
                            <FormControlLabel value="N" control={<Radio />} label="No" />
                        </RadioGroup>
                    </FormControl>
                </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ p: 2, border: '1px solid #ddd', borderRadius: 1, mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Add / Edit Good/Service Record
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                        <TextField
                            label="Description"
                            fullWidth
                            value={itemForm.description}
                            onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Measure Unit"
                            fullWidth
                            value={itemForm.measureUnit}
                            onChange={(e) => setItemForm({ ...itemForm, measureUnit: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <FormControl fullWidth>
                            <InputLabel id="item-currency-label">Currency</InputLabel>
                            <Select
                                labelId="item-currency-label"
                                label="Currency"
                                value={itemForm.currency}
                                onChange={(e) => setItemForm({ ...itemForm, currency: e.target.value })}
                            >
                                {currencyOptions.map((option) => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Unit Price"
                            fullWidth
                            type="number"
                            value={itemForm.unitPrice}
                            onChange={(e) => setItemForm({ ...itemForm, unitPrice: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Quantity"
                            fullWidth
                            type="number"
                            value={itemForm.quantity}
                            onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Amount"
                            fullWidth
                            value={computedAmount}
                            InputProps={{ readOnly: true }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={itemForm.hsCodeRequired}
                                    onChange={(e) => setItemForm({ ...itemForm, hsCodeRequired: e.target.checked })}
                                />
                            }
                            label="Include HS Code?"
                        />
                    </Grid>
                    {itemForm.hsCodeRequired && (
                        <Grid item xs={12} sm={2}>
                            <TextField
                                label="HS Code / EFRIS Code"
                                fullWidth
                                value={itemForm.efrisCode}
                                onChange={(e) => setItemForm({ ...itemForm, efrisCode: e.target.value })}
                            />
                        </Grid>
                    )}
                    <Grid item xs={12} sm={4}>
                        <FormControl fullWidth>
                            <InputLabel id="tax-types-label">Tax Types (Select 1 or more)</InputLabel>
                            <Select
                                labelId="tax-types-label"
                                multiple
                                value={itemForm.taxTypes}
                                onChange={(e) => {
                                    const {
                                        target: { value }
                                    } = e;
                                    setItemForm({
                                        ...itemForm,
                                        taxTypes: typeof value === 'string' ? value.split(',') : value
                                    });
                                }}
                                input={<OutlinedInput label="Tax Types (Select 1 or more)" />}
                                renderValue={(selected) => (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value) => (
                                            <Chip key={value} label={value} />
                                        ))}
                                    </Box>
                                )}
                            >
                                {taxOptions.map((tax) => (
                                    <MenuItem key={tax} value={tax}>
                                        {tax}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button variant="contained" onClick={handleAddOrUpdateItem}>
                        {itemEditIndex === -1 ? 'Add Record' : 'Update Record'}
                    </Button>
                </Box>
            </Box>

            {itemRecords.length > 0 && (
                <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        Transaction Items Records
                    </Typography>
                    <TableContainer component={Paper}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>S/N</TableCell>
                                    <TableCell>Description</TableCell>
                                    <TableCell>Measure Unit</TableCell>
                                    <TableCell>Currency</TableCell>
                                    <TableCell>Unit Price</TableCell>
                                    <TableCell>Quantity</TableCell>
                                    <TableCell>Amount</TableCell>
                                    <TableCell>Tax Types</TableCell>
                                    <TableCell align="center">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {itemRecords.map((record, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell>{idx + 1}</TableCell>
                                        <TableCell>{record.description}</TableCell>
                                        <TableCell>{record.measureUnit}</TableCell>
                                        <TableCell>{record.currency}</TableCell>
                                        <TableCell>{record.unitPrice}</TableCell>
                                        <TableCell>{record.quantity}</TableCell>
                                        <TableCell>{record.amount}</TableCell>
                                        <TableCell>
                                            {(record.benefitsBreakDown || []).map((b) => b.benefit).join(', ')}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                onClick={() => handleEditItem(idx)}
                                                sx={{ mr: 0.5 }}
                                            >
                                                <EditIcon fontSize="small" />
                                            </Button>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="error"
                                                onClick={() => handleDeleteItem(idx)}
                                                sx={{ mr: 0.5 }}
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </Button>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                onClick={() => handleViewItem(idx)}
                                            >
                                                <VisibilityIcon fontSize="small" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={navigateToBulkUpload}>
                    Bulk Upload Items
                </Button>
            </Box>

            <pre
                style={{
                    backgroundColor: '#f6f8fa',
                    padding: '10px',
                    borderRadius: '5px',
                    width: '100%',
                    overflowX: 'auto',
                    marginTop: '15px'
                }}
            >
                {JSON.stringify(formData, null, 2)}
            </pre>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" onClick={handleNext} disabled={!isMainValid}>
                    Next
                </Button>
            </Box>

            <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this record?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteItem}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)}>
                <DialogTitle>Record Details</DialogTitle>
                <DialogContent>
                    {viewItem && (
                        <Box>
                            <Typography variant="body1">
                                <strong>Description:</strong> {viewItem.description}
                            </Typography>
                            <Typography variant="body1">
                                <strong>Measure Unit:</strong> {viewItem.measureUnit}
                            </Typography>
                            <Typography variant="body1">
                                <strong>Currency:</strong> {viewItem.currency}
                            </Typography>
                            <Typography variant="body1">
                                <strong>Unit Price:</strong> {viewItem.unitPrice}
                            </Typography>
                            <Typography variant="body1">
                                <strong>Quantity:</strong> {viewItem.quantity}
                            </Typography>
                            <Typography variant="body1">
                                <strong>Amount:</strong> {viewItem.amount}
                            </Typography>
                            <Typography variant="body1">
                                <strong>Tax Types:</strong>{' '}
                                {(viewItem.benefitsBreakDown || [])
                                    .map((b) => b.benefit)
                                    .join(', ')}
                            </Typography>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenViewDialog(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* ---------- confirm-proceed dialog ---------- */}
            <Dialog
                open={openProceedDialog}
                onClose={() => setOpenProceedDialog(false)}
                maxWidth="xs"
                fullWidth
                aria-labelledby="proceed-dialog-title"
            >
                {/* header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
                    <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />
                    <DialogTitle
                        id="proceed-dialog-title"
                        sx={{ p: 0, fontWeight: 'bold', fontSize: { xs: 18, sm: 20 } }}
                    >
                        Confirm Proceed
                    </DialogTitle>
                </Box>

                {/* decorative divider */}
                <Box
                    sx={{
                        height: 2,
                        width: '100%',
                        background: 'linear-gradient(135deg,#2196F3 0%, #FFF9C4 100%)',
                        mb: 2
                    }}
                />

                {/* body */}
                <DialogContent dividers>
                    <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
                        Are you sure you want to proceed?&nbsp;Once confirmed, the information will be
                        submitted.
                    </DialogContentText>
                </DialogContent>

                {/* actions */}
                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button onClick={() => setOpenProceedDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={confirmProceed}>
                        Proceed
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
};

export default TransactionDetailsLocalSuppliesAmendment;

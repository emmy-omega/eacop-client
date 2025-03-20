import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    Divider,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

// Predefined options
const performanceOptions = ["Uganda", "Tanzania", "Other"];
const currencyOptions = [
    { value: "UGX", label: "UGX" },
    { value: "USD", label: "USD" },
    { value: "TZS", label: "TzShs" }
];
const dutyOptions = [
    "Value Added Tax",
    "Excise Duty",
    "WHT"
];

const TransactionDetailsLocalSuppliesAmendment = ({ formData, setFormData, onNext, onBack }) => {
    const { transaction } = formData;

    // Main fields validation
    const isMainValid =
        transaction.durationStart !== '' &&
        transaction.durationEnd !== '' &&
        transaction.description.trim() !== '' &&
        transaction.performance.trim() !== '' &&
        transaction.usage.trim() !== '' &&
        transaction.taxTypes.trim() !== '' &&
        transaction.blockFigure !== '';

    // --- Services Records Section ---
    const servicesRecords = transaction.servicesRecords || [];
    const [serviceForm, setServiceForm] = useState({
        category: '',
        description: '',
        efrisCode: '',
        currency: '',
        amount: ''
    });
    const [serviceEditIndex, setServiceEditIndex] = useState(-1);
    const [openServiceDeleteDialog, setOpenServiceDeleteDialog] = useState(false);
    const [serviceDeleteIndex, setServiceDeleteIndex] = useState(null);

    const handleAddOrUpdateService = () => {
        // Basic validation: all fields required
        if (
            serviceForm.category.trim() === '' ||
            serviceForm.description.trim() === '' ||
            serviceForm.efrisCode.trim() === '' ||
            serviceForm.currency === '' ||
            serviceForm.amount.trim() === ''
        ) {
            alert("Please fill in all Services details.");
            return;
        }
        const newRecords = [...servicesRecords];
        if (serviceEditIndex === -1) {
            newRecords.push({ ...serviceForm });
        } else {
            newRecords[serviceEditIndex] = { ...serviceForm };
            setServiceEditIndex(-1);
        }
        setFormData({
            ...formData,
            transaction: { ...transaction, servicesRecords: newRecords }
        });
        setServiceForm({
            category: '',
            description: '',
            efrisCode: '',
            currency: '',
            amount: ''
        });
    };

    const handleEditService = (index) => {
        setServiceForm({ ...servicesRecords[index] });
        setServiceEditIndex(index);
    };

    const handleDeleteService = (index) => {
        setServiceDeleteIndex(index);
        setOpenServiceDeleteDialog(true);
    };

    const confirmDeleteService = () => {
        const newRecords = [...servicesRecords];
        newRecords.splice(serviceDeleteIndex, 1);
        setFormData({
            ...formData,
            transaction: { ...transaction, servicesRecords: newRecords }
        });
        setOpenServiceDeleteDialog(false);
        setServiceDeleteIndex(null);
    };

    const renderServicesTable = () => {
        if (servicesRecords.length === 0) return null;
        return (
            <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                    Services Records
                </Typography>
                <TableContainer component={Paper}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>S/N</TableCell>
                                <TableCell>Category</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>EFRIS Code</TableCell>
                                <TableCell>Currency</TableCell>
                                <TableCell>Amount</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {servicesRecords.map((record, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell>{record.category}</TableCell>
                                    <TableCell>{record.description}</TableCell>
                                    <TableCell>{record.efrisCode}</TableCell>
                                    <TableCell>{record.currency}</TableCell>
                                    <TableCell>{record.amount}</TableCell>
                                    <TableCell align="center">
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => handleEditService(idx)}
                                            sx={{ mr: 0.5 }}
                                        >
                                            <EditIcon fontSize="small" />
                                        </Button>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="error"
                                            onClick={() => handleDeleteService(idx)}
                                        >
                                            <DeleteIcon fontSize="small" />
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

    // --- Goods Records Section ---
    const goodsRecords = transaction.goodsRecords || [];
    const [goodsForm, setGoodsForm] = useState({
        category: '',
        description: '',
        efrisCode: '',
        unitOfMeasure: '',
        quantity: '',
        currency: '',
        unitPrice: '',
        amount: ''
    });
    const [goodsEditIndex, setGoodsEditIndex] = useState(-1);
    const [openGoodsDeleteDialog, setOpenGoodsDeleteDialog] = useState(false);
    const [goodsDeleteIndex, setGoodsDeleteIndex] = useState(null);

    const handleAddOrUpdateGoods = () => {
        if (
            goodsForm.category.trim() === '' ||
            goodsForm.description.trim() === '' ||
            goodsForm.efrisCode.trim() === '' ||
            goodsForm.unitOfMeasure.trim() === '' ||
            goodsForm.quantity.trim() === '' ||
            goodsForm.currency === '' ||
            goodsForm.unitPrice.trim() === '' ||
            goodsForm.amount.trim() === ''
        ) {
            alert("Please fill in all Goods details.");
            return;
        }
        // Validate quantity and prices as numbers if needed
        const newRecords = [...goodsRecords];
        if (goodsEditIndex === -1) {
            newRecords.push({ ...goodsForm });
        } else {
            newRecords[goodsEditIndex] = { ...goodsForm };
            setGoodsEditIndex(-1);
        }
        setFormData({
            ...formData,
            transaction: { ...transaction, goodsRecords: newRecords }
        });
        setGoodsForm({
            category: '',
            description: '',
            efrisCode: '',
            unitOfMeasure: '',
            quantity: '',
            currency: '',
            unitPrice: '',
            amount: ''
        });
    };

    const handleEditGoods = (index) => {
        setGoodsForm({ ...goodsRecords[index] });
        setGoodsEditIndex(index);
    };

    const handleDeleteGoods = (index) => {
        setGoodsDeleteIndex(index);
        setOpenGoodsDeleteDialog(true);
    };

    const confirmDeleteGoods = () => {
        const newRecords = [...goodsRecords];
        newRecords.splice(goodsDeleteIndex, 1);
        setFormData({
            ...formData,
            transaction: { ...transaction, goodsRecords: newRecords }
        });
        setOpenGoodsDeleteDialog(false);
        setGoodsDeleteIndex(null);
    };

    const renderGoodsTable = () => {
        if (goodsRecords.length === 0) return null;
        return (
            <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                    Goods Records
                </Typography>
                <TableContainer component={Paper}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>S/N</TableCell>
                                <TableCell>Category</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>EFRIS Code</TableCell>
                                <TableCell>Unit</TableCell>
                                <TableCell>Quantity</TableCell>
                                <TableCell>Currency</TableCell>
                                <TableCell>Unit Price</TableCell>
                                <TableCell>Amount</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {goodsRecords.map((record, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell>{record.category}</TableCell>
                                    <TableCell>{record.description}</TableCell>
                                    <TableCell>{record.efrisCode}</TableCell>
                                    <TableCell>{record.unitOfMeasure}</TableCell>
                                    <TableCell>{record.quantity}</TableCell>
                                    <TableCell>{record.currency}</TableCell>
                                    <TableCell>{record.unitPrice}</TableCell>
                                    <TableCell>{record.amount}</TableCell>
                                    <TableCell align="center">
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => handleEditGoods(idx)}
                                            sx={{ mr: 0.5 }}
                                        >
                                            <EditIcon fontSize="small" />
                                        </Button>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="error"
                                            onClick={() => handleDeleteGoods(idx)}
                                        >
                                            <DeleteIcon fontSize="small" />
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

    // Check overall step validity (main fields + at least one record from either section)
    const hasRecords = servicesRecords.length > 0 || goodsRecords.length > 0;
    const isStepValid = isMainValid && hasRecords;

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <LocalShippingIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 5: Transaction Details : Local Supplies and Payments (Amendment)
                </Typography>
            </Box>


            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />


            {/* Main Fields */}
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
                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                        <InputLabel id="performance-country-label">Country of Performance / Usage</InputLabel>
                        <Select
                            labelId="performance-country-label"
                            label="Country of Performance / Usage"
                            value={transaction.performanceCountry || ''}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    transaction: { ...transaction, performanceCountry: e.target.value }
                                })
                            }
                        >
                            {performanceOptions.map((opt) => (
                                <MenuItem key={opt} value={opt}>
                                    {opt}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <TextField
                        label="Performance"
                        fullWidth
                        value={transaction.performance || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, performance: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <TextField
                        label="Usage"
                        fullWidth
                        value={transaction.usage || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, usage: e.target.value }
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
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Tax Types for Benefit/Reduced Rate"
                        fullWidth
                        value={transaction.taxTypes || ''}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                transaction: { ...transaction, taxTypes: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="block-figure-label">Apply Block Figure</InputLabel>
                        <Select
                            labelId="block-figure-label"
                            label="Apply Block Figure"
                            value={transaction.blockFigure || ''}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    transaction: { ...transaction, blockFigure: e.target.value }
                                })
                            }
                        >
                            <MenuItem value="Yes">Yes</MenuItem>
                            <MenuItem value="No">No</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
            </Grid>

            {/* Services Records Section */}
            <Box sx={{ mt: 4, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center' }} gutterBottom>
                    <LocalShippingIcon sx={{ mr: 1, color: '#2196f3' }} />
                    Add Services Record
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={3}>
                        <TextField
                            label="Category"
                            fullWidth
                            value={serviceForm.category}
                            onChange={(e) =>
                                setServiceForm({ ...serviceForm, category: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                        <TextField
                            label="Description"
                            fullWidth
                            value={serviceForm.description}
                            onChange={(e) =>
                                setServiceForm({ ...serviceForm, description: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="EFRIS Code"
                            fullWidth
                            value={serviceForm.efrisCode}
                            onChange={(e) =>
                                setServiceForm({ ...serviceForm, efrisCode: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <FormControl fullWidth>
                            <InputLabel id="service-currency-label">Currency</InputLabel>
                            <Select
                                labelId="service-currency-label"
                                label="Currency"
                                value={serviceForm.currency}
                                onChange={(e) =>
                                    setServiceForm({ ...serviceForm, currency: e.target.value })
                                }
                            >
                                {currencyOptions.map((opt) => (
                                    <MenuItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Amount"
                            fullWidth
                            type="number"
                            value={serviceForm.amount}
                            onChange={(e) =>
                                setServiceForm({ ...serviceForm, amount: e.target.value })
                            }
                        />
                    </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button variant="contained" onClick={handleAddOrUpdateService}>
                        {serviceEditIndex === -1 ? 'Add Record' : 'Update Record'}
                    </Button>
                </Box>
            </Box>
            {renderServicesTable()}

            {/* Goods Records Section */}
            <Box sx={{ mt: 4, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center' }} gutterBottom>
                    <LocalShippingIcon sx={{ mr: 1, color: '#2196f3' }} />
                    Add Goods Record
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Category"
                            fullWidth
                            value={goodsForm.category}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, category: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Description"
                            fullWidth
                            value={goodsForm.description}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, description: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="EFRIS Code"
                            fullWidth
                            value={goodsForm.efrisCode}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, efrisCode: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Unit of Measure"
                            fullWidth
                            value={goodsForm.unitOfMeasure}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, unitOfMeasure: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={1}>
                        <TextField
                            label="Qty"
                            fullWidth
                            type="number"
                            value={goodsForm.quantity}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, quantity: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={1}>
                        <FormControl fullWidth>
                            <InputLabel id="goods-currency-label">Currency</InputLabel>
                            <Select
                                labelId="goods-currency-label"
                                label="Currency"
                                value={goodsForm.currency}
                                onChange={(e) =>
                                    setGoodsForm({ ...goodsForm, currency: e.target.value })
                                }
                            >
                                {currencyOptions.map((opt) => (
                                    <MenuItem key={opt.value} value={opt.value}>
                                        {opt.label}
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
                            value={goodsForm.unitPrice}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, unitPrice: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="Amount"
                            fullWidth
                            type="number"
                            value={goodsForm.amount}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, amount: e.target.value })
                            }
                        />
                    </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button variant="contained" onClick={handleAddOrUpdateGoods}>
                        {goodsEditIndex === -1 ? 'Add Goods' : 'Update Goods'}
                    </Button>
                </Box>
            </Box>
            {renderGoodsTable()}

            {/* Delete Confirmation Dialogs */}
            <Dialog open={openServiceDeleteDialog} onClose={() => setOpenServiceDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this Services record?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenServiceDeleteDialog(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteService}>Delete</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openGoodsDeleteDialog} onClose={() => setOpenGoodsDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this Goods record?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenGoodsDeleteDialog(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteGoods}>Delete</Button>
                </DialogActions>
            </Dialog>

            {/* Navigation Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                <Button variant="contained" onClick={onNext} disabled={!isStepValid}>Next</Button>
            </Box>
        </Box>
    );
};

export default TransactionDetailsLocalSuppliesAmendment;

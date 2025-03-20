import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    Divider,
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
    DialogActions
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

// --- Main Component ---
const TransactionDetailsLocalSuppliesFirstTime = ({ formData, setFormData, onNext, onBack }) => {
    const { transaction } = formData;

    // Main field validations: require duration dates and description.
    const isMainValid =
        transaction.durationStart !== '' &&
        transaction.durationEnd !== '' &&
        transaction.description.trim() !== '';

    // --- Local Supplies, Payments Records ---
    const suppliesRecords = transaction.suppliesRecords || [];
    const [supplyForm, setSupplyForm] = useState({
        category: '',
        description: '',
        efrisCode: '',
        currency: '',
        amount: ''
    });
    const [supplyEditIndex, setSupplyEditIndex] = useState(-1);
    const [supplyDeleteIndex, setSupplyDeleteIndex] = useState(null);
    const [openSupplyDeleteDialog, setOpenSupplyDeleteDialog] = useState(false);

    const handleAddOrUpdateSupply = () => {
        if (
            supplyForm.category.trim() === '' ||
            supplyForm.description.trim() === '' ||
            supplyForm.efrisCode.trim() === '' ||
            supplyForm.currency === '' ||
            supplyForm.amount.trim() === ''
        ) {
            alert("Please fill in all Local Supplies details.");
            return;
        }
        let newRecords = [...suppliesRecords];
        if (supplyEditIndex === -1) {
            newRecords.push({ ...supplyForm });
        } else {
            newRecords[supplyEditIndex] = { ...supplyForm };
            setSupplyEditIndex(-1);
        }
        setFormData({
            ...formData,
            transaction: { ...transaction, suppliesRecords: newRecords }
        });
        setSupplyForm({
            category: '',
            description: '',
            efrisCode: '',
            currency: '',
            amount: ''
        });
    };

    const handleEditSupply = (index) => {
        setSupplyForm({ ...suppliesRecords[index] });
        setSupplyEditIndex(index);
    };

    const handleDeleteSupply = (index) => {
        setSupplyDeleteIndex(index);
        setOpenSupplyDeleteDialog(true);
    };

    const confirmDeleteSupply = () => {
        let newRecords = [...suppliesRecords];
        newRecords.splice(supplyDeleteIndex, 1);
        setFormData({
            ...formData,
            transaction: { ...transaction, suppliesRecords: newRecords }
        });
        setOpenSupplyDeleteDialog(false);
        setSupplyDeleteIndex(null);
    };

    const renderSuppliesTable = () => {
        if (suppliesRecords.length === 0) return null;
        return (
            <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                    Local Supplies Records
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
                            {suppliesRecords.map((record, idx) => (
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
                                            onClick={() => handleEditSupply(idx)}
                                            sx={{ mr: 0.5 }}
                                        >
                                            <EditIcon fontSize="small" />
                                        </Button>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="error"
                                            onClick={() => handleDeleteSupply(idx)}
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
    const [goodsDeleteIndex, setGoodsDeleteIndex] = useState(null);
    const [openGoodsDeleteDialog, setOpenGoodsDeleteDialog] = useState(false);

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
        let newRecords = [...goodsRecords];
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
        let newRecords = [...goodsRecords];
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

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <LocalShippingIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 5: Transaction Details : Local Supplies and Payments - First Time
                </Typography>
            </Box>


            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />


            {/* Main Transaction Fields */}
            <Grid container spacing={2}>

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
                                <MenuItem key={opt} value={opt}>{opt}</MenuItem>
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

            {/* Supplies Records Section */}
            <Box sx={{ mt: 4, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center' }} gutterBottom>
                    <LocalShippingIcon sx={{ mr: 1, color: '#2196f3' }} />
                    Add Local Supplies Record
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                        <TextField
                            label="Category"
                            fullWidth
                            value={supplyForm.category}
                            onChange={(e) =>
                                setSupplyForm({ ...supplyForm, category: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <TextField
                            label="Description"
                            fullWidth
                            value={supplyForm.description}
                            onChange={(e) =>
                                setSupplyForm({ ...supplyForm, description: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <TextField
                            label="EFRIS Code"
                            fullWidth
                            value={supplyForm.efrisCode}
                            onChange={(e) =>
                                setSupplyForm({ ...supplyForm, efrisCode: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={1}>
                        <FormControl fullWidth>
                            <InputLabel id="supply-currency-label">Currency</InputLabel>
                            <Select
                                labelId="supply-currency-label"
                                label="Currency"
                                value={supplyForm.currency}
                                onChange={(e) =>
                                    setSupplyForm({ ...supplyForm, currency: e.target.value })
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
                    <Grid item xs={12} sm={1}>
                        <TextField
                            label="Amount"
                            fullWidth
                            type="number"
                            value={supplyForm.amount}
                            onChange={(e) =>
                                setSupplyForm({ ...supplyForm, amount: e.target.value })
                            }
                        />
                    </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button variant="contained" onClick={handleAddOrUpdateSupply}>
                        {supplyEditIndex === -1 ? 'Add Record' : 'Update Record'}
                    </Button>
                </Box>
            </Box>
            {renderSuppliesTable()}

            {/* Goods Records Section */}
            <Box sx={{ mt: 4, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center' }} gutterBottom>
                    <LocalShippingIcon sx={{ mr: 1, color: '#2196f3' }} />
                    Add Goods Record
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={3}>
                        <TextField
                            label="Category"
                            fullWidth
                            value={goodsForm.category}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, category: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={3}>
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
            <Dialog open={openSupplyDeleteDialog} onClose={() => setOpenSupplyDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this Local Supplies record?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenSupplyDeleteDialog(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteSupply}>Delete</Button>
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
                <Button variant="contained" onClick={onNext} disabled={!isMainValid}>Next</Button>
            </Box>
        </Box>
    );
};

export default TransactionDetailsLocalSuppliesFirstTime;

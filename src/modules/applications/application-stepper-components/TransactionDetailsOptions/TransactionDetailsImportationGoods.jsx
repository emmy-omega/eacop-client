import React, { useState } from 'react';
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
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';


const dutyOptions = [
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

const TransactionDetailsImportationGoods = ({ formData, setFormData, onNext, onBack }) => {
    const { transaction } = formData;


    const goodsRecords = transaction.goodsRecords || [];


    const [goodsForm, setGoodsForm] = useState({
        goodsQuantity: '',
        goodsUnitPrice: '',
        goodsTotal: '',
        goodsCurrency: '',
        goodsDuty: ''
    });


    const [editingIndex, setEditingIndex] = useState(-1);

    const [deleteIndex, setDeleteIndex] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    const isMainValid =
        transaction.durationStart !== '' &&
        transaction.durationEnd !== '' &&
        transaction.description.trim() !== '' &&
        goodsRecords.length > 0;

    const handleAddOrUpdateGoods = () => {

        if (
            goodsForm.goodsQuantity.trim() === '' ||
            goodsForm.goodsUnitPrice.trim() === '' ||
            goodsForm.goodsTotal.trim() === '' ||
            goodsForm.goodsCurrency === '' ||
            goodsForm.goodsDuty === ''
        ) {
            alert("Please fill in all goods details.");
            return;
        }


        let newRecords = [...goodsRecords];
        if (editingIndex === -1) {
            newRecords.push({ ...goodsForm });
        } else {
            newRecords[editingIndex] = { ...goodsForm };
            setEditingIndex(-1);
        }
        setFormData({
            ...formData,
            transaction: { ...transaction, goodsRecords: newRecords }
        });

        setGoodsForm({
            goodsQuantity: '',
            goodsUnitPrice: '',
            goodsTotal: '',
            goodsCurrency: '',
            goodsDuty: ''
        });
    };


    const handleEditGoods = (index) => {
        const record = goodsRecords[index];
        setGoodsForm({ ...record });
        setEditingIndex(index);
    };


    const handleDeleteGoods = (index) => {
        setDeleteIndex(index);
        setOpenDeleteDialog(true);
    };


    const confirmDeleteGoods = () => {
        let newRecords = [...goodsRecords];
        newRecords.splice(deleteIndex, 1);
        setFormData({
            ...formData,
            transaction: { ...transaction, goodsRecords: newRecords }
        });
        setOpenDeleteDialog(false);
        setDeleteIndex(null);
    };


    const renderGoodsTable = () => {
        if (goodsRecords.length === 0) return null;
        return (
            <Box sx={{ mt: 4 }}>
                <Typography variant="subtitle1" gutterBottom>
                    Added Goods Records
                </Typography>
                <TableContainer component={Paper}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>S/N</TableCell>
                                <TableCell>Quantity</TableCell>
                                <TableCell>Unit Price</TableCell>
                                <TableCell>Total</TableCell>
                                <TableCell>Currency</TableCell>
                                <TableCell>Duty</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {goodsRecords.map((record, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell>{record.goodsQuantity}</TableCell>
                                    <TableCell>{record.goodsUnitPrice}</TableCell>
                                    <TableCell>{record.goodsTotal}</TableCell>
                                    <TableCell>{record.goodsCurrency}</TableCell>
                                    <TableCell>{record.goodsDuty}</TableCell>
                                    <TableCell align="center">
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => handleEditGoods(idx)}
                                            sx={{ mr: 1 }}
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
                    Step 5: Importation of Goods
                </Typography>
            </Box>


            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />



            <Grid container spacing={2}>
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
            </Grid>


            <Box sx={{ mt: 4, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center' }} gutterBottom>
                    <LocalShippingIcon sx={{ mr: 1, color: '#2196f3' }} />
                    Add Goods Details
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Goods Quantity"
                            fullWidth
                            type="number"
                            value={goodsForm.goodsQuantity}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, goodsQuantity: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Unit Price"
                            fullWidth
                            type="number"
                            value={goodsForm.goodsUnitPrice}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, goodsUnitPrice: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Total Amount"
                            fullWidth
                            type="number"
                            value={goodsForm.goodsTotal}
                            onChange={(e) =>
                                setGoodsForm({ ...goodsForm, goodsTotal: e.target.value })
                            }
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel id="goods-currency-label">Currency</InputLabel>
                            <Select
                                labelId="goods-currency-label"
                                label="Currency"
                                value={goodsForm.goodsCurrency}
                                onChange={(e) =>
                                    setGoodsForm({ ...goodsForm, goodsCurrency: e.target.value })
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
                        <FormControl fullWidth>
                            <InputLabel id="goods-duty-label">Duty on Good</InputLabel>
                            <Select
                                labelId="goods-duty-label"
                                label="Duty on Good"
                                value={goodsForm.goodsDuty}
                                onChange={(e) =>
                                    setGoodsForm({ ...goodsForm, goodsDuty: e.target.value })
                                }
                            >
                                {dutyOptions.map((duty) => (
                                    <MenuItem key={duty} value={duty}>
                                        {duty}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button variant="contained" onClick={handleAddOrUpdateGoods}>
                        {editingIndex === -1 ? 'Add Goods' : 'Update Goods'}
                    </Button>
                </Box>
            </Box>


            {renderGoodsTable()}


            <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this goods record?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteGoods}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>


            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" onClick={onNext} disabled={!isMainValid}>
                    Next
                </Button>
            </Box>
        </Box>
    );
};

export default TransactionDetailsImportationGoods;

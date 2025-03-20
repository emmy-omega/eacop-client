import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    Tooltip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import InfoOutlined from '@mui/icons-material/InfoOutlined';

const ContractDetailsStep = ({ formData, setFormData, onNext, onBack }) => {
    const { contract, supplier } = formData;
    const [modalOpen, setModalOpen] = useState(false);

    // Validate amount: should be numbers that may be comma separated (e.g., "1,000" or "1000")
    const amountRegex = /^(\d{1,3}(,\d{3})*(\.\d+)?|\d+(\.\d+)?)$/;
    const amountIsValid = amountRegex.test(contract.amount);

    // Determine contract category flags
    const isContract = contract.category === 'Contract';
    const isPurchaseOrder = contract.category === 'Purchase Order';
    const isOthers = contract.category === 'Others';

    // Overall validation based on selected category
    let isValid = false;
    if (isContract) {
        isValid =
            contract.contractNumber.trim() !== '' &&
            contract.description.trim() !== '' &&
            amountIsValid;
    } else if (isPurchaseOrder) {
        isValid =
            contract.purchaseOrderNumber.trim() !== '' &&
            contract.purchaseOrderDescription.trim() !== '' &&
            amountIsValid;
    } else if (isOthers) {
        isValid =
            contract.contractNumber.trim() !== '' &&
            contract.description.trim() !== '' &&
            amountIsValid;
    }

    // Currency options dropdown
    const currencyOptions = [
        { value: 'UGX', label: 'UGX' },
        { value: 'USD', label: 'USD' },
        { value: 'TZS', label: 'TZS' },
        { value: 'EURO', label: 'EURO' }
    ];

    // Modal handlers
    const handleOpenModal = () => {
        setModalOpen(true);
    };
    const handleCloseModal = () => {
        setModalOpen(false);
    };

    return (
        <Box sx={{ p: 3 }}>
            {/* Header with title and information icon */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 1
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />
                    <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 'bold', color: '#1976d2' }}
                    >
                        Step 4: Contract Details
                    </Typography>
                </Box>
                <Tooltip title="Click here for more information">
                    <IconButton onClick={handleOpenModal}>
                        <InfoOutlined sx={{ color: '#1976d2' }} />
                    </IconButton>
                </Tooltip>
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
                {/* Contract Category Dropdown */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="contract-category-label" sx={{ fontWeight: 'bold' }}>
                            Contract Category
                        </InputLabel>
                        <Select
                            labelId="contract-category-label"
                            value={contract.category}
                            label="Contract Category"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    contract: { ...contract, category: e.target.value }
                                })
                            }
                        >
                            <MenuItem value="Contract">Contract</MenuItem>
                            <MenuItem value="Purchase Order">Purchase Order</MenuItem>
                            <MenuItem value="Others">Others</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                {/* Conditional Fields Based on Contract Category */}
                {isContract && (
                    <>
                        {/* Contract Number */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Contract Number"
                                fullWidth
                                value={contract.contractNumber}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contract: { ...contract, contractNumber: e.target.value }
                                    })
                                }
                                error={contract.contractNumber.trim() === ''}
                                helperText={
                                    contract.contractNumber.trim() === '' ? 'Required' : ''
                                }
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        {/* Contract Description */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Contract Description"
                                fullWidth
                                value={contract.description}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contract: { ...contract, description: e.target.value }
                                    })
                                }
                                error={contract.description.trim() === ''}
                                helperText={
                                    contract.description.trim() === '' ? 'Required' : ''
                                }
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        {/* Call-off Order Number */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Call-off Order Number"
                                fullWidth
                                value={contract.callOffNumber}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contract: { ...contract, callOffNumber: e.target.value }
                                    })
                                }
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        {/* Call-off Order Description */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Call-off Order Description"
                                fullWidth
                                value={contract.callOffDescription}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contract: { ...contract, callOffDescription: e.target.value }
                                    })
                                }
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                    </>
                )}

                {isPurchaseOrder && (
                    <>
                        {/* Purchase Order Number */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Purchase Order Number"
                                fullWidth
                                value={contract.purchaseOrderNumber}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contract: {
                                            ...contract,
                                            purchaseOrderNumber: e.target.value
                                        }
                                    })
                                }
                                error={contract.purchaseOrderNumber.trim() === ''}
                                helperText={
                                    contract.purchaseOrderNumber.trim() === '' ? 'Required' : ''
                                }
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        {/* Purchase Order Description */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Purchase Order Description"
                                fullWidth
                                value={contract.purchaseOrderDescription}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contract: {
                                            ...contract,
                                            purchaseOrderDescription: e.target.value
                                        }
                                    })
                                }
                                error={contract.purchaseOrderDescription.trim() === ''}
                                helperText={
                                    contract.purchaseOrderDescription.trim() === '' ? 'Required' : ''
                                }
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                    </>
                )}

                {isOthers && (
                    <>
                        {/* Other Number */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Other Number"
                                fullWidth
                                value={contract.contractNumber}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contract: { ...contract, contractNumber: e.target.value }
                                    })
                                }
                                error={contract.contractNumber.trim() === ''}
                                helperText={
                                    contract.contractNumber.trim() === '' ? 'Required' : ''
                                }
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        {/* Other Description */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Other Description"
                                fullWidth
                                value={contract.description}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contract: { ...contract, description: e.target.value }
                                    })
                                }
                                error={contract.description.trim() === ''}
                                helperText={
                                    contract.description.trim() === '' ? 'Required' : ''
                                }
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                    </>
                )}

                {/* Common Fields */}
                {/* Currency */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="currency-label" sx={{ fontWeight: 'bold' }}>
                            Currency
                        </InputLabel>
                        <Select
                            labelId="currency-label"
                            value={contract.currency}
                            label="Currency"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    contract: { ...contract, currency: e.target.value }
                                })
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
                {/* Amount */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Amount"
                        fullWidth
                        value={contract.amount}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                contract: { ...contract, amount: e.target.value }
                            })
                        }
                        error={!amountIsValid}
                        helperText={
                            !amountIsValid ? 'Enter a valid number (e.g., 1,000 or 1000)' : ''
                        }
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>
                {/* Conditional Field for Level 2 Contractor */}
                {supplier.level === 'Level 2 Contractor' && (
                    <Grid item xs={12}>
                        <TextField
                            label="EACOP Transaction Certificate Reference Number"
                            fullWidth
                            value={contract.transactionCertificateRef}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    contract: {
                                        ...contract,
                                        transactionCertificateRef: e.target.value
                                    }
                                })
                            }
                            InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        />
                    </Grid>
                )}
                {/* Contract Duration Start */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Contract Duration Start"
                        type="date"
                        fullWidth
                        InputLabelProps={{
                            shrink: true,
                            style: { fontWeight: 'bold' }
                        }}
                        value={contract.contractDurationStart}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                contract: {
                                    ...contract,
                                    contractDurationStart: e.target.value
                                }
                            })
                        }
                    />
                </Grid>
                {/* Contract Duration End */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Contract Duration End"
                        type="date"
                        fullWidth
                        InputLabelProps={{
                            shrink: true,
                            style: { fontWeight: 'bold' }
                        }}
                        value={contract.contractDurationEnd}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                contract: {
                                    ...contract,
                                    contractDurationEnd: e.target.value
                                }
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

            {/* Information Modal */}
            <Dialog open={modalOpen} onClose={handleCloseModal}>
                <DialogTitle sx={{ fontWeight: 'bold' }}>
                    Contract Details - Step 4 Information
                </DialogTitle>
                <DialogContent dividers>
                    <Typography gutterBottom>
                        Please provide the details of the contract based on the selected
                        category:
                    </Typography>
                    <Typography gutterBottom>
                        <strong>Contract:</strong> Enter the Contract Number, Contract
                        Description, Call-off Order Number, and Call-off Order Description.
                    </Typography>
                    <Typography gutterBottom>
                        <strong>Purchase Order:</strong> Enter the Purchase Order Number and
                        Purchase Order Description.
                    </Typography>
                    <Typography gutterBottom>
                        <strong>Others:</strong> Enter the relevant Number and Description.
                    </Typography>
                    <Typography gutterBottom>
                        Additionally, ensure the following:
                    </Typography>
                    <Typography gutterBottom component="div">
                        - The <strong>Currency</strong> and <strong>Amount</strong> fields
                        must be correctly filled.
                    </Typography>
                    <Typography gutterBottom component="div">
                        - If you are a <strong>Level 2 Contractor</strong>, please provide
                        the EACOP Transaction Certificate Reference Number.
                    </Typography>
                    <Typography gutterBottom component="div">
                        - Provide the contract duration by selecting the <strong>Start</strong>{' '}
                        and <strong>End</strong> dates.
                    </Typography>
                    <Typography gutterBottom component="div">
                        Fields marked in bold are mandatory.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseModal} variant="contained">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ContractDetailsStep;

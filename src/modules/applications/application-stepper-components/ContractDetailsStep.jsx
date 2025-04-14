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
    DialogActions,
    Radio,
    RadioGroup,
    FormControlLabel
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import InfoOutlined from '@mui/icons-material/InfoOutlined';

const ContractDetailsStep = ({ formData, setFormData, onNext, onBack }) => {
    // Extract contractDetails and supplier from formData (with defaults)
    const { contractDetails = {}, supplier = {} } = formData;
    const [modalOpen, setModalOpen] = useState(false);

    // Amount value and validation for numeric format allowing commas/decimals
    const amountValue = contractDetails.value || "";
    const amountRegex = /^(\d{1,3}(,\d{3})*(\.\d+)?|\d+(\.\d+)?)$/;
    const amountIsValid = amountRegex.test(amountValue.toString());

    // Determine which category is selected
    const isContract = contractDetails.contractCategory === 'CONTRACT';
    const isPurchaseOrder = contractDetails.contractCategory === 'PURCHASE_ORDER';
    const isOthers = contractDetails.contractCategory === 'OTHERS';

    // --- Overall Validity Calculation ---
    let isValid = false;
    if (isContract) {
        // For CONTRACT: require number, description and valid amount.
        isValid =
            (contractDetails.number || "").trim() !== '' &&
            (contractDetails.description || "").trim() !== '' &&
            amountIsValid;
    } else if (isPurchaseOrder) {
        // For Purchase Order:
        // - Purchase Order Number and Purchase Order Description must be present.
        // - The radio group answer (hasPOContractNumber) must be selected.
        // - If 'yes' is selected, then the Contract Number (stored in "number") must be provided.
        const poNumberValid = (contractDetails.purchaseOrderNumber || "").trim() !== '';
        const poDescValid = (contractDetails.purchaseOrderDescription || "").trim() !== '';
        const radioSelected = !!contractDetails.hasPOContractNumber;
        let contractNumberValid = true;
        if (contractDetails.hasPOContractNumber === "yes") {
            contractNumberValid = (contractDetails.number || "").trim() !== '';
        }
        isValid = poNumberValid && poDescValid && radioSelected && contractNumberValid && amountIsValid;
    } else if (isOthers) {
        // For Others: use number and description fields
        isValid =
            (contractDetails.number || "").trim() !== '' &&
            (contractDetails.description || "").trim() !== '' &&
            amountIsValid;
    }

    // Currency options available
    const currencyOptions = [
        { value: 'UGX', label: 'UGX' },
        { value: 'USD', label: 'USD' },
        { value: 'TZS', label: 'TZS' },
        { value: 'EURO', label: 'EURO' }
    ];

    const handleOpenModal = () => setModalOpen(true);
    const handleCloseModal = () => setModalOpen(false);

    // Log the entire formData just before proceeding
    const handleNextClick = () => {
        console.log("Request body (formData) at ContractDetailsStep:", formData);
        onNext();
    };

    return (
        <Box sx={{ p: 3 }}>
            {/* Header Section with Info Icon */}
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
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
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
                {/* Contract Category */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="contract-category-label" sx={{ fontWeight: 'bold' }}>
                            Select the Contract Category
                        </InputLabel>
                        <Select
                            labelId="contract-category-label"
                            value={contractDetails.contractCategory || ""}
                            label="Contract Category"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    contractDetails: {
                                        ...contractDetails,
                                        contractCategory: e.target.value,
                                        // Reset dependent fields when category changes.
                                        number: "",
                                        description: "",
                                        purchaseOrderNumber: "",
                                        purchaseOrderDescription: "",
                                        hasPOContractNumber: ""
                                    }
                                })
                            }
                        >
                            <MenuItem value="CONTRACT">Contract</MenuItem>
                            <MenuItem value="PURCHASE_ORDER">Purchase Order</MenuItem>
                            <MenuItem value="OTHERS">Others</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                {/* Fields for CONTRACT category */}
                {isContract && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Contract Number"
                                fullWidth
                                value={contractDetails.number || ""}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contractDetails: { ...contractDetails, number: e.target.value }
                                    })
                                }
                                error={(contractDetails.number || "").trim() === ''}
                                helperText={(contractDetails.number || "").trim() === '' ? 'Required' : ''}
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Contract Description"
                                fullWidth
                                value={contractDetails.description || ""}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contractDetails: { ...contractDetails, description: e.target.value }
                                    })
                                }
                                error={(contractDetails.description || "").trim() === ''}
                                helperText={(contractDetails.description || "").trim() === '' ? 'Required' : ''}
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                    </>
                )}

                {/* Fields for PURCHASE ORDER category */}
                {isPurchaseOrder && (
                    <>
                        {/* Purchase Order Number */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Purchase Order Number"
                                fullWidth
                                value={contractDetails.purchaseOrderNumber || ""}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contractDetails: { ...contractDetails, purchaseOrderNumber: e.target.value }
                                    })
                                }
                                error={(contractDetails.purchaseOrderNumber || "").trim() === ''}
                                helperText={(contractDetails.purchaseOrderNumber || "").trim() === '' ? 'Required' : ''}
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        {/* Purchase Order Description */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Purchase Order Description"
                                fullWidth
                                value={contractDetails.purchaseOrderDescription || ""}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contractDetails: { ...contractDetails, purchaseOrderDescription: e.target.value }
                                    })
                                }
                                error={(contractDetails.purchaseOrderDescription || "").trim() === ''}
                                helperText={(contractDetails.purchaseOrderDescription || "").trim() === '' ? 'Required' : ''}
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        {/* Radio group for contract number availability */}
                        <Grid item xs={12}>
                            <FormControl component="fieldset">
                                <Typography sx={{ fontWeight: 'bold' }}>
                                    Does this Purchase Order have a contract number?
                                </Typography>
                                <RadioGroup
                                    row
                                    name="hasPOContractNumber"
                                    value={contractDetails.hasPOContractNumber || ""}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            contractDetails: {
                                                ...contractDetails,
                                                hasPOContractNumber: e.target.value
                                            }
                                        })
                                    }
                                >
                                    <FormControlLabel value="yes" control={<Radio />} label="Yes" />
                                    <FormControlLabel value="no" control={<Radio />} label="No" />
                                </RadioGroup>
                            </FormControl>
                        </Grid>
                        {/* If Yes is selected, show additional Contract Number field */}
                        {contractDetails.hasPOContractNumber === "yes" && (
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Contract Number"
                                    fullWidth
                                    value={contractDetails.number || ""}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            contractDetails: { ...contractDetails, number: e.target.value }
                                        })
                                    }
                                    error={(contractDetails.number || "").trim() === ''}
                                    helperText={(contractDetails.number || "").trim() === '' ? 'Required' : ''}
                                    InputLabelProps={{ style: { fontWeight: 'bold' } }}
                                />
                            </Grid>
                        )}
                    </>
                )}

                {/* Fields for OTHERS category */}
                {isOthers && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Other Number"
                                fullWidth
                                value={contractDetails.number || ""}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contractDetails: { ...contractDetails, number: e.target.value }
                                    })
                                }
                                error={(contractDetails.number || "").trim() === ''}
                                helperText={(contractDetails.number || "").trim() === '' ? 'Required' : ''}
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Other Description"
                                fullWidth
                                value={contractDetails.description || ""}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        contractDetails: { ...contractDetails, description: e.target.value }
                                    })
                                }
                                error={(contractDetails.description || "").trim() === ''}
                                helperText={(contractDetails.description || "").trim() === '' ? 'Required' : ''}
                                InputLabelProps={{ style: { fontWeight: 'bold' } }}
                            />
                        </Grid>
                    </>
                )}

                {/* Call-off Order Fields (always available) */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Call-off Order Number"
                        fullWidth
                        value={contractDetails.callOffOrderNumber || ""}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                contractDetails: { ...contractDetails, callOffOrderNumber: e.target.value }
                            })
                        }
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Call-off Order Description"
                        fullWidth
                        value={contractDetails.callOffOrderDescription || ""}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                contractDetails: { ...contractDetails, callOffOrderDescription: e.target.value }
                            })
                        }
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>

                {/* Currency */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="currency-label" sx={{ fontWeight: 'bold' }}>
                            Currency
                        </InputLabel>
                        <Select
                            labelId="currency-label"
                            value={contractDetails.currency || ""}
                            label="Currency"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    contractDetails: { ...contractDetails, currency: e.target.value }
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
                        value={contractDetails.value || ""}
                        onChange={(e) => {
                            const parsedValue = parseFloat(e.target.value.replace(/,/g, ''));
                            setFormData({
                                ...formData,
                                contractDetails: {
                                    ...contractDetails,
                                    value: isNaN(parsedValue) ? '' : parsedValue
                                }
                            });
                        }}
                        error={!amountIsValid}
                        helperText={!amountIsValid ? 'Enter a valid number (e.g., 1,000 or 1000)' : ''}
                        InputLabelProps={{ style: { fontWeight: 'bold' } }}
                    />
                </Grid>

                {/* Transaction Certificate Reference (only for Level 2 Contractor) */}
                {supplier.level === 'Level 2 Contractor' && (
                    <Grid item xs={12}>
                        <TextField
                            label="EACOP Transaction Certificate Reference Number"
                            fullWidth
                            value={contractDetails.transactionCertificateRef || ""}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    contractDetails: { ...contractDetails, transactionCertificateRef: e.target.value }
                                })
                            }
                            InputLabelProps={{ style: { fontWeight: 'bold' } }}
                        />
                    </Grid>
                )}

                {/* Contract Duration */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Contract Duration Start"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true, style: { fontWeight: 'bold' } }}
                        value={contractDetails.startDate || ""}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                contractDetails: { ...contractDetails, startDate: e.target.value }
                            })
                        }
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Contract Duration End"
                        type="date"
                        fullWidth
                        InputLabelProps={{ shrink: true, style: { fontWeight: 'bold' } }}
                        value={contractDetails.endDate || ""}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                contractDetails: { ...contractDetails, endDate: e.target.value }
                            })
                        }
                    />
                </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button
                    variant="contained"
                    onClick={() => {
                        console.log("Request body (formData) at ContractDetailsStep:", formData);
                        handleNextClick();
                    }}
                    disabled={!isValid}
                >
                    Next
                </Button>
            </Box>

            {/* Info Modal */}
            <Dialog open={modalOpen} onClose={handleCloseModal}>
                <DialogTitle sx={{ fontWeight: 'bold' }}>
                    Contract Details - Step 4 Information
                </DialogTitle>
                <DialogContent dividers>
                    <Typography gutterBottom>
                        Please provide the details of the contract based on the selected category:
                    </Typography>
                    <Typography gutterBottom>
                        <strong>Contract:</strong> Enter the Contract Number and Contract Description.
                    </Typography>
                    <Typography gutterBottom>
                        <strong>Purchase Order:</strong> Enter the Purchase Order Number and Purchase Order Description.
                    </Typography>
                    <Typography gutterBottom>
                        Then, indicate whether this Purchase Order also has a contract number.
                    </Typography>
                    <Typography gutterBottom>
                        - If <strong>Yes</strong> is selected, provide the Contract Number additionally.
                    </Typography>
                    <Typography gutterBottom>
                        - If <strong>No</strong> is selected, continue with the Purchase Order details.
                    </Typography>
                    <Typography gutterBottom>
                        <strong>Others:</strong> Enter the relevant Number and Description.
                    </Typography>
                    <Typography gutterBottom>
                        Also, ensure that Currency and Amount are correctly provided.
                    </Typography>
                    <Typography gutterBottom>
                        For Level 2 Contractors, include the EACOP Transaction Certificate Reference Number.
                    </Typography>
                    <Typography gutterBottom>
                        Finally, select the Contract Duration by choosing the Start and End dates.
                    </Typography>
                    <Typography gutterBottom>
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

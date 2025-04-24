// src/pages/ContractDetailsStep.jsx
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
    FormControlLabel,
    Divider
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import InfoOutlined from '@mui/icons-material/InfoOutlined';

/* ----------------------------------------------------------------- */
const currencyOptions = [
    { value: 'UGX', label: 'UGX' },
    { value: 'USD', label: 'USD' },
    { value: 'TZS', label: 'TZS' }
];

const amountRegex = /^(\d{1,3}(,\d{3})*(\.\d+)?|\d+(\.\d+)?)$/;

/* ================================================================= */
const ContractDetailsStep = ({ formData, setFormData, onNext, onBack }) => {
    const { contractDetails = {}, supplier = {} } = formData;
    const [infoOpen, setInfoOpen] = useState(false);

    /* ----------------------------------------------------------------
     *  Derived helpers
     * -------------------------------------------------------------- */
    const isContract = contractDetails.contractCategory === 'CONTRACT';
    const isPO = contractDetails.contractCategory === 'PURCHASE_ORDER';
    const isOthers = contractDetails.contractCategory === 'OTHERS';
    const amountOk = amountRegex.test(
        (contractDetails.value ?? '').toString()
    );
    const currencyOk = (contractDetails.currency ?? '') !== '';

    /* VALIDATIONS – compute isValid */
    let isValid = false;
    if (isContract || isOthers) {
        isValid =
            (contractDetails.number || '').trim() !== '' &&
            (contractDetails.description || '').trim() !== '' &&
            amountOk &&
            currencyOk;
    } else if (isPO) {
        const poNum = (contractDetails.purchaseOrderNumber || '').trim();
        const poDesc = (contractDetails.purchaseOrderDescription || '').trim();
        const radio = !!contractDetails.hasPOContractNumber;
        const contractNum =
            contractDetails.hasPOContractNumber === 'yes'
                ? (contractDetails.number || '').trim()
                : true;
        isValid = poNum && poDesc && radio && contractNum && amountOk && currencyOk;
    }

    /* ----------------- handlers ------------------------- */
    const update = (payload) =>
        setFormData({
            ...formData,
            contractDetails: { ...contractDetails, ...payload }
        });

    const handleNext = () => {
        console.log('Request body @ContractDetails:', formData);
        onNext();
    };

    /* =================================================== */
    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DescriptionIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    Step&nbsp;4:&nbsp;Contract&nbsp;Details
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Instructions">
                    <IconButton onClick={() => setInfoOpen(true)}>
                        <InfoOutlined sx={{ color: 'primary.main' }} />
                    </IconButton>
                </Tooltip>
            </Box>
            <Divider sx={{ mb: 2 }} />

            {/* -------------------------------------------------- */}
            <Grid container spacing={2}>
                {/* 1. Contract category */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="cat-lbl">Contract Category</InputLabel>
                        <Select
                            labelId="cat-lbl"
                            value={contractDetails.contractCategory || ''}
                            label="Contract Category"
                            onChange={(e) =>
                                update({
                                    contractCategory: e.target.value,
                                    /* reset dependent fields */
                                    number: '',
                                    description: '',
                                    purchaseOrderNumber: '',
                                    purchaseOrderDescription: '',
                                    hasPOContractNumber: ''
                                })
                            }
                        >
                            <MenuItem value="CONTRACT">Contract</MenuItem>
                            <MenuItem value="PURCHASE_ORDER">Purchase Order</MenuItem>
                            <MenuItem value="OTHERS">Others</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                {/* 2. Conditional blocks -------------------------------------- */}
                {isContract && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Contract Number *"
                                value={contractDetails.number || ''}
                                onChange={(e) => update({ number: e.target.value })}
                                fullWidth
                                error={(contractDetails.number || '').trim() === ''}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Contract Description *"
                                multiline
                                rows={3}
                                value={contractDetails.description || ''}
                                onChange={(e) => update({ description: e.target.value })}
                                fullWidth
                                error={(contractDetails.description || '').trim() === ''}
                            />
                        </Grid>
                    </>
                )}

                {isPO && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Purchase Order Number *"
                                value={contractDetails.purchaseOrderNumber || ''}
                                onChange={(e) =>
                                    update({ purchaseOrderNumber: e.target.value })
                                }
                                fullWidth
                                error={
                                    (contractDetails.purchaseOrderNumber || '').trim() === ''
                                }
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Purchase Order Description *"
                                multiline
                                rows={3}
                                value={contractDetails.purchaseOrderDescription || ''}
                                onChange={(e) =>
                                    update({ purchaseOrderDescription: e.target.value })
                                }
                                fullWidth
                                error={
                                    (contractDetails.purchaseOrderDescription || '').trim() === ''
                                }
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl component="fieldset">
                                <Typography sx={{ fontWeight: 'bold', mb: 1 }}>
                                    Does this Purchase Order have a contract number?
                                </Typography>
                                <RadioGroup
                                    row
                                    value={contractDetails.hasPOContractNumber || ''}
                                    onChange={(e) =>
                                        update({ hasPOContractNumber: e.target.value, number: '' })
                                    }
                                >
                                    <FormControlLabel value="yes" control={<Radio />} label="Yes" />
                                    <FormControlLabel value="no" control={<Radio />} label="No" />
                                </RadioGroup>
                            </FormControl>
                        </Grid>
                        {contractDetails.hasPOContractNumber === 'yes' && (
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Contract Number *"
                                    value={contractDetails.number || ''}
                                    onChange={(e) => update({ number: e.target.value })}
                                    fullWidth
                                    error={(contractDetails.number || '').trim() === ''}
                                />
                            </Grid>
                        )}
                    </>
                )}

                {isOthers && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Reference Number *"
                                value={contractDetails.number || ''}
                                onChange={(e) => update({ number: e.target.value })}
                                fullWidth
                                error={(contractDetails.number || '').trim() === ''}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Description *"
                                multiline
                                rows={3}
                                value={contractDetails.description || ''}
                                onChange={(e) => update({ description: e.target.value })}
                                fullWidth
                                error={(contractDetails.description || '').trim() === ''}
                            />
                        </Grid>
                    </>
                )}

                {/* 3. Call-off details (optional) ----------------------------- */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Call-off Order Number"
                        value={contractDetails.callOffOrderNumber || ''}
                        onChange={(e) => update({ callOffOrderNumber: e.target.value })}
                        fullWidth
                    />
                </Grid>
                <Grid item xs={12}>
                    <TextField
                        label="Call-off Order Description"
                        multiline
                        rows={3}
                        value={contractDetails.callOffOrderDescription || ''}
                        onChange={(e) =>
                            update({ callOffOrderDescription: e.target.value })
                        }
                        fullWidth
                    />
                </Grid>

                {/* 4. Currency & Amount --------------------------------------- */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth error={!currencyOk}>
                        <InputLabel id="cur-lbl">Currency *</InputLabel>
                        <Select
                            labelId="cur-lbl"
                            value={contractDetails.currency || ''}
                            label="Currency *"
                            onChange={(e) => update({ currency: e.target.value })}
                        >
                            {currencyOptions.map((c) => (
                                <MenuItem key={c.value} value={c.value}>
                                    {c.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Amount *"
                        value={contractDetails.value || ''}
                        onChange={(e) => {
                            const parsed = parseFloat(e.target.value.replace(/,/g, ''));
                            update({ value: isNaN(parsed) ? '' : parsed });
                        }}
                        fullWidth
                        error={!amountOk}
                        helperText={!amountOk ? 'Enter a valid number (e.g. 1,000)' : ''}
                    />
                </Grid>

                {/* 5. Duration ------------------------------------------------- */}
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Start Date"
                        type="date"
                        value={contractDetails.startDate || ''}
                        onChange={(e) => update({ startDate: e.target.value })}
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="End Date"
                        type="date"
                        value={contractDetails.endDate || ''}
                        onChange={(e) => update({ endDate: e.target.value })}
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>

                {/* 6. L2 contractors – EACOP ref ------------------------------ */}
                {supplier.level === 'Level 2 Contractor' && (
                    <Grid item xs={12}>
                        <TextField
                            label="EACOP Transaction Certificate Ref"
                            value={contractDetails.transactionCertificateRef || ''}
                            onChange={(e) =>
                                update({ transactionCertificateRef: e.target.value })
                            }
                            fullWidth
                        />
                    </Grid>
                )}
            </Grid>
            {/* <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto', marginTop: '15px' }}>
                {JSON.stringify(formData, null, 2)}
            </pre> */}
            {/* Nav */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button
                    variant="contained"
                    disabled={!isValid}
                    onClick={handleNext}
                >
                    Next
                </Button>
            </Box>

            {/* Info modal */}
            <Dialog open={infoOpen} onClose={() => setInfoOpen(false)}>
                <DialogTitle sx={{ fontWeight: 'bold' }}>
                    Contract Details – Guidance
                </DialogTitle>
                <DialogContent dividers>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        • Select the <strong>Contract Category</strong> first; fields adapt
                        automatically.
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        • <strong>Currency</strong> and <strong>Amount</strong> are
                        mandatory for every category.
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        • Descriptions allow up to 3 lines of text for clarity.
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        • For <em>Purchase Orders</em>, indicate if a related contract
                        exists; if Yes, provide the contract number.
                    </Typography>
                    <Typography variant="body2">
                        • Level&nbsp;2 contractors must quote the EACOP Transaction
                        Certificate reference.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setInfoOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ContractDetailsStep;

import React, { useState, useMemo, useEffect } from 'react';
import {
    Box, Typography, Grid, TextField, FormControl, InputLabel, Select, MenuItem,
    Button, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, RadioGroup,
    Radio, FormControlLabel, Divider
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import AssignmentIcon from '@mui/icons-material/Assignment';
import PaidIcon from '@mui/icons-material/Paid';

import StarIcon from '@mui/icons-material/Star';
import { Slide } from '@mui/material';

const CURRENCY_OPTS = [
    { value: 'UGX', label: 'UGX' },
    { value: 'USD', label: 'USD' },
    { value: 'TZS', label: 'TZS' }
];
const NUMERIC = /^(\d{1,3}(,\d{3})*(\.\d+)?|\d+(\.\d+)?)$/;

const ContractDetailsStep = ({ formData, setFormData, onNext, onBack }) => {
    const { contractDetails = {}, supplier = {} } = formData;
    const [infoOpen, setInfoOpen] = useState(false);


    const isContract = contractDetails.contractCategory === 'CONTRACT';
    const isPO = contractDetails.contractCategory === 'PURCHASE_ORDER';
    const isOthers = contractDetails.contractCategory === 'OTHERS';

    const amountFilled = contractDetails.value !== '' && contractDetails.value !== undefined;
    const amountValid = amountFilled ? NUMERIC.test(contractDetails.displayValue || '') : !isPO;
    const currencyValid = isPO ? (contractDetails.currency ?? '') !== '' : true;

    const dateValid = useMemo(() => {
        const { startDate, endDate } = contractDetails;
        return !(startDate && endDate) || new Date(endDate) >= new Date(startDate);
    }, [contractDetails]);


    let isValid = !!contractDetails.contractCategory && currencyValid && amountValid && dateValid;

    if (isContract || isOthers) {
        isValid &&= (contractDetails.number || '').trim() && (contractDetails.description || '').trim();
    } else if (isPO) {
        const poNum = (contractDetails.purchaseOrderNumber || '').trim();
        const poDesc = (contractDetails.purchaseOrderDescription || '').trim();
        const radio = !!contractDetails.hasPOContractNumber;
        const contractNumOk =
            contractDetails.hasPOContractNumber === 'yes'
                ? (contractDetails.number || '').trim()
                : true;
        isValid &&= poNum && poDesc && radio && contractNumOk;
    }

    const update = (obj) => setFormData({
        ...formData, contractDetails: { ...contractDetails, ...obj }
    });

    const pretty = (v) => v === '' || v === undefined ? '' : Number(v).toLocaleString('en-US');
    const handleAmtChange = (e) => {
        const raw = e.target.value.replace(/,/g, '');
        if (raw === '' || NUMERIC.test(raw)) {
            update({ value: raw === '' ? '' : Number(raw), displayValue: e.target.value });
        }
    };
    const handleAmtBlur = () => amountFilled && update({ displayValue: pretty(contractDetails.value) });

    useEffect(() => {
        if (amountFilled && contractDetails.displayValue === undefined) {
            update({ displayValue: pretty(contractDetails.value) });
        }

    }, []);

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DescriptionIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Step&nbsp;4:&nbsp;Contract&nbsp;Details</Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Instructions">
                    <Button size="small" variant="outlined"
                        startIcon={<InfoOutlined />} onClick={() => setInfoOpen(true)}>
                        Info
                    </Button>
                </Tooltip>
            </Box>
            <Box sx={{
                height: 2, width: '100%',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
            }} />


            <Grid container spacing={1.5}>

                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small" error={!contractDetails.contractCategory}>
                        <InputLabel id="cat-lbl">Contract Category *</InputLabel>
                        <Select
                            labelId="cat-lbl" label="Contract Category *"
                            value={contractDetails.contractCategory || ''}
                            onChange={(e) => update({
                                contractCategory: e.target.value,
                                number: '', description: '', purchaseOrderNumber: '',
                                purchaseOrderDescription: '', hasPOContractNumber: '',
                                value: '', displayValue: '', currency: ''
                            })}
                        >
                            <MenuItem value="CONTRACT">Contract</MenuItem>
                            <MenuItem value="PURCHASE_ORDER">Purchase Order</MenuItem>
                            <MenuItem value="OTHERS">Others</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>


                {isContract && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <TextField size="small" label="Contract Number *" fullWidth
                                value={contractDetails.number || ''}
                                onChange={(e) => update({ number: e.target.value })}
                                error={!(contractDetails.number || '').trim()} />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField size="small" label="Contract Description *" fullWidth multiline rows={2}
                                value={contractDetails.description || ''}
                                onChange={(e) => update({ description: e.target.value })}
                                error={!(contractDetails.description || '').trim()} />
                        </Grid>
                    </>
                )}

                {isPO && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <TextField size="small" label="Purchase Order Number *" fullWidth
                                value={contractDetails.purchaseOrderNumber || ''}
                                onChange={(e) => update({ purchaseOrderNumber: e.target.value })}
                                error={!(contractDetails.purchaseOrderNumber || '').trim()} />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField size="small" label="Purchase Order Description *" fullWidth multiline rows={2}
                                value={contractDetails.purchaseOrderDescription || ''}
                                onChange={(e) => update({ purchaseOrderDescription: e.target.value })}
                                error={!(contractDetails.purchaseOrderDescription || '').trim()} />
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl component="fieldset">
                                <Typography sx={{ fontWeight: 'bold', mb: .5 }}>
                                    Does this Purchase Order have a contract number?
                                </Typography>
                                <RadioGroup row value={contractDetails.hasPOContractNumber || ''}
                                    onChange={(e) => update({ hasPOContractNumber: e.target.value, number: '' })}>
                                    <FormControlLabel value="yes" control={<Radio size="small" />} label="Yes" />
                                    <FormControlLabel value="no" control={<Radio size="small" />} label="No" />
                                </RadioGroup>
                            </FormControl>
                        </Grid>
                        {contractDetails.hasPOContractNumber === 'yes' && (
                            <Grid item xs={12} sm={6}>
                                <TextField size="small" label="Contract Number *" fullWidth
                                    value={contractDetails.number || ''}
                                    onChange={(e) => update({ number: e.target.value })}
                                    error={!(contractDetails.number || '').trim()} />
                            </Grid>
                        )}
                    </>
                )}

                {isOthers && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <TextField size="small" label="Reference Number *" fullWidth
                                value={contractDetails.number || ''}
                                onChange={(e) => update({ number: e.target.value })}
                                error={!(contractDetails.number || '').trim()} />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField size="small" label="Description *" fullWidth multiline rows={2}
                                value={contractDetails.description || ''}
                                onChange={(e) => update({ description: e.target.value })}
                                error={!(contractDetails.description || '').trim()} />
                        </Grid>
                    </>
                )}


                <Grid item xs={12} sm={6}>
                    <TextField size="small" label="Call-off Order Number" fullWidth
                        value={contractDetails.callOffOrderNumber || ''}
                        onChange={(e) => update({ callOffOrderNumber: e.target.value })} />
                </Grid>
                <Grid item xs={12}>
                    <TextField size="small" label="Call-off Order Description" fullWidth multiline rows={2}
                        value={contractDetails.callOffOrderDescription || ''}
                        onChange={(e) => update({ callOffOrderDescription: e.target.value })} />
                </Grid>


                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small" error={!currencyValid}>
                        <InputLabel id="cur-lbl">Currency {isPO && '*'}</InputLabel>
                        <Select labelId="cur-lbl"
                            label={`Currency ${isPO ? '*' : ''}`}
                            value={contractDetails.currency || ''}
                            onChange={(e) => update({ currency: e.target.value })}>
                            {CURRENCY_OPTS.map(o => (
                                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField size="small"
                        label={`Amount ${isPO ? '*' : ''}`}
                        value={contractDetails.displayValue || ''}
                        onChange={handleAmtChange}
                        onBlur={handleAmtBlur}
                        fullWidth
                        error={!amountValid}
                        helperText={!amountValid ? (isPO ? 'Required & numeric' : 'Numeric value') : ''} />
                </Grid>


                <Grid item xs={12} sm={6}>
                    <TextField size="small" type="date" label="Start Date" fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={contractDetails.startDate || ''}
                        onChange={(e) => update({ startDate: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField size="small" type="date" label="End Date" fullWidth
                        InputLabelProps={{ shrink: true }}
                        value={contractDetails.endDate || ''}
                        onChange={(e) => update({ endDate: e.target.value })}
                        error={!dateValid}
                        helperText={!dateValid ? 'End date cannot be before start date' : ''} />
                </Grid>


                {supplier.level === 'Level 2 Contractor' && (
                    <Grid item xs={12}>
                        <TextField size="small" label="EACOP Transaction Certificate Ref"
                            fullWidth value={contractDetails.transactionCertificateRef || ''}
                            onChange={(e) => update({ transactionCertificateRef: e.target.value })} />
                    </Grid>
                )}
            </Grid>


            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                <Button variant="contained" disabled={!isValid} onClick={onNext}>Next</Button>
            </Box>
            <Divider
                sx={{
                    my: 2,
                    height: '3px',
                    background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
                }}
            />
            <Dialog
                open={infoOpen}
                onClose={() => setInfoOpen(false)}
                TransitionComponent={Slide}
                TransitionProps={{ direction: 'up' }}
                PaperProps={{
                    sx: {
                        borderRadius: 4,
                        boxShadow: '0 8px 32px 0 #1976d220',
                        minWidth: { xs: '92vw', sm: 520 },
                        background: 'rgba(255,255,255,0.99)'
                    }
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, mt: 2, px: 3 }}>
                    <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 30 }} />
                    <DialogTitle
                        sx={{
                            p: 0,
                            fontWeight: 800,
                            fontSize: { xs: 18, sm: 22 },
                            color: 'primary.main',
                            letterSpacing: 0.2,
                        }}
                    >
                        Contract Details – Guide
                    </DialogTitle>
                </Box>

                <Box
                    sx={{
                        height: 3,
                        width: '100%',
                        background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)',
                        mb: 2,
                        borderRadius: 2,
                        boxShadow: '0 1px 7px #2196f33c'
                    }}
                />

                <DialogContent dividers sx={{ pb: 2.5 }}>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        Please follow the instructions carefully when filling the <strong>Contract Details</strong> section:
                    </Typography>

                    {/* 1. Contract Category */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                        <AssignmentIcon color="primary" sx={{ mt: '3px', mr: 1 }} />
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                1. Contract Category
                            </Typography>
                            <Typography variant="body2">
                                • You must first select a <strong>Contract Category</strong> (<b>Contract</b>, <b>Purchase Order</b>, or <b>Others</b>).<br />
                                • Based on the selected category, different fields will appear.<br />
                                • <em>This selection is mandatory for the user to proceed.</em>
                            </Typography>
                        </Box>
                    </Box>

                    {/* 2. Fields for Purchase Orders */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                        <PaidIcon color="success" sx={{ mt: '3px', mr: 1 }} />
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                2. Fields for Purchase Orders
                            </Typography>
                            <Typography variant="body2">
                                • <strong>Currency</strong> and <strong>Amount</strong> are <em>mandatory</em> for Purchase Orders.<br />

                                • You will also be asked if the Purchase Order is linked to a Contract. If yes, provide the contract number.<br />
                                <span style={{ color: '#d32f2f', fontWeight: 700 }}>
                                    • Ensure the amount is <strong>tax-exclusive</strong>.
                                </span>
                            </Typography>

                        </Box>

                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                        <DescriptionIcon color="action" sx={{ mt: '3px', mr: 1 }} />
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                3. Contract or Other Types
                            </Typography>
                            <Typography variant="body2">
                                • For standard Contracts or Other categories:<br />
                                - A <strong>Reference Number</strong> and a <strong>clear Description</strong> are required.<br />
                                - Descriptions allow up to two lines for better clarity.
                            </Typography>
                        </Box>
                    </Box>

                    {/* 4. Special Note for Level 2 Contractors */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                        <StarIcon sx={{ color: '#ff0000 ', mt: '3px', mr: 1 }} />
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                4. Special Note for Level 2 Contractors
                            </Typography>
                            <Typography variant="body2">
                                • If you are a <strong>Level 2 Contractor</strong>, you must quote your associated
                                <strong> EACOP Transaction Certificate reference</strong> from your Level 1 contractor.<br />
                                • This is mandatory for tracking transaction lineage.
                            </Typography>
                        </Box>
                    </Box>

                    <Typography variant="body2" sx={{ mt: 3 }}>
                        Please ensure all mandatory fields are properly filled before proceeding to avoid validation errors.
                    </Typography>
                </DialogContent>

                <DialogActions sx={{ py: 1.5, bgcolor: 'grey.50', borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }}>
                    <Button
                        variant="contained"
                        onClick={() => setInfoOpen(false)}
                        sx={{
                            borderRadius: 2,
                            fontWeight: 700,
                            fontSize: 16,
                            boxShadow: '0 2px 8px #1976d218'
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
};

export default ContractDetailsStep;

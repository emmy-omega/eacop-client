// src/pages/NewApplication.jsx

import React, { useState, useEffect, useCallback } from 'react';
import {
    Paper,
    Typography,
    Stepper,
    Step,
    StepLabel,
    StepConnector,
    Button,
    Box,
    Snackbar,
    Alert
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { stepConnectorClasses } from '@mui/material/StepConnector';

import ApplicationPurposeStep from '../application-stepper-components/ApplicationPurposeStep';
import SupplierImporterStep from '../application-stepper-components/SupplierImporterStep';
import ClientCustomerStep from '../application-stepper-components/ClientCustomerStep';
import ContractDetailsStep from '../application-stepper-components/ContractDetailsStep';
import TransactionDetailsStep from '../application-stepper-components/TransactionDetailsStep';
import TransactionBulkUpload from '../application-stepper-components/TransactionDetailsOptions/TransactionBulkUpload';
import AttachmentsStep from '../application-stepper-components/AttachmentsStep';
import PreviewSubmitStep from '../application-stepper-components/PreviewSubmitStep';
import ApplicationConsent from './ApplicationConsent';

import ApplicationsApis from '../apis/ApplicationsApis';
import { defaultFormData } from 'api/defaultFormData';
import pipelineMap from 'assets/images/eacop_client_background_image.png';

const DRAFT_KEY = 'eacop-application-draft-v2';

const StyledConnector = styled(StepConnector)(({ theme }) => ({
    [`&.${stepConnectorClasses.alternativeLabel}`]: { top: 22 },
    [`& .${stepConnectorClasses.line}`]: {
        height: 3,
        border: 0,
        backgroundColor: theme.palette.grey[300],
        borderRadius: 1
    }
}));

const StepIconRoot = styled('div')(({ theme, ownerState }) => ({
    backgroundColor: ownerState.active
        ? theme.palette.primary.main
        : theme.palette.grey[300],
    color: '#fff',
    width: 32,
    height: 32,
    display: 'flex',
    borderRadius: '50%',
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: ownerState.active ? theme.shadows[2] : 'none'
}));

function ColorStepIcon(props) {
    const { active, className, icon } = props;
    return (
        <StepIconRoot ownerState={{ active }} className={className}>
            {icon}
        </StepIconRoot>
    );
}

export default function NewApplication() {
    const [consented, setConsented] = useState(false);
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState(defaultFormData);
    const [bulkUploadMode, setBulkUploadMode] = useState(false);
    const [draftRef, setDraftRef] = useState('');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info'
    });

    const steps = [
        'Application Purpose',
        'Supplier Details',
        'Applicant/Client',
        'Contract Details',
        'Transaction Details',
        'Attachments',
        'Preview & Submit'
    ];

    // Load local draft on consent
    useEffect(() => {
        if (!consented) return;
        const saved = localStorage.getItem(DRAFT_KEY);
        if (saved) {
            try {
                const { formData, activeStep, referenceNo } = JSON.parse(saved);
                setFormData(formData);
                setActiveStep(activeStep);
                setDraftRef(referenceNo.replace('DRAFT ', ''));
                console.log(
                    '[Draft Load] payload →',
                    JSON.stringify({ formData, activeStep, referenceNo })
                );
                setSnackbar({
                    open: true,
                    message: `Loaded draft ${referenceNo}.`,
                    severity: 'info'
                });
            } catch (err) {
                console.error('Error parsing draft:', err);
            }
        }
    }, [consented]);

    // Auto-save after 20m inactivity
    useEffect(() => {
        if (!consented) return;
        const timer = setTimeout(handleSaveForLater, 20 * 60 * 1000);
        return () => clearTimeout(timer);
    }, [formData, activeStep, consented]);

    const openSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };
    const closeSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));

    const handleSaveForLater = useCallback(async () => {
        // 1. Increment draft counter
        let counter = localStorage.getItem('draftCounter') || '0';
        counter = String(Number(counter) + 1).padStart(3, '0');
        localStorage.setItem('draftCounter', counter);
        setDraftRef(counter);
        const referenceNo = `DRAFT ${counter}`;

        // helper to map itemType into the exact discriminator your backend expects
        const normalizeItemType = (raw) => {
            if (!raw) return null;
            const key = raw.trim().toLowerCase();
            if (key === 'product') return 'Product';
            if (key === 'vehicle') return 'Vehicle';
            return null;
        };

        // 2. Deep‐clone & normalize
        const normalizedPayload = {
            instanceId: formData.instanceId,
            referenceNo,
            applicationPurpose: formData.applicationPurpose,

            supplierDetails: {
                ...formData.supplierDetails,
                applicantLevel:
                    formData.supplierDetails.applicantLevel?.trim() || null
            },

            clientDetails: {
                ...formData.clientDetails,
                clientApplicantLevel:
                    formData.clientDetails.clientApplicantLevel?.trim() || null
            },

            contractDetails: {
                ...formData.contractDetails,
                contractCategory:
                    formData.contractDetails.contractCategory?.trim() || null
            },

            transactionDetails: {
                ...formData.transactionDetails,
                transactionItems:
                    (formData.transactionDetails.transactionItems || []).map(
                        (item) => ({
                            ...item,
                            itemType: normalizeItemType(item.itemType),
                            productType: item.productType?.trim() || null,
                            vehicleStatus: item.vehicleStatus?.trim() || null
                        })
                    )
            },

            remarks: formData.remarks,

            informationRequestDto: {
                ...formData.informationRequestDto,
                attachments:
                    Array.isArray(formData.informationRequestDto?.attachments) &&
                        formData.informationRequestDto.attachments.length
                        ? formData.informationRequestDto.attachments
                        : []
            },

            attachments:
                Array.isArray(formData.attachments) && formData.attachments.length
                    ? formData.attachments
                    : [],

            status: 'DRAFTED',
            verificationLevel: formData.verificationLevel,
            draftStep: activeStep
        };

        console.log(
            '[Save Draft] payload →',
            JSON.stringify(normalizedPayload, null, 2)
        );

        try {
            await ApplicationsApis.createDraftApplication(normalizedPayload);
            localStorage.setItem(
                DRAFT_KEY,
                JSON.stringify({ formData, activeStep, referenceNo })
            );
            openSnackbar(`Application ${referenceNo} saved as draft.`, 'success');
        } catch (err) {
            console.error(err);
            openSnackbar('Failed to save draft.', 'error');
        }
    }, [formData, activeStep]);

    const handleClearDraft = () => {
        if (window.confirm('Delete your draft?')) {
            localStorage.removeItem(DRAFT_KEY);
            setDraftRef('');
            console.log('[Clear Draft]');
            openSnackbar('Draft cleared.', 'info');
        }
    };

    const handleNext = () => setActiveStep((s) => s + 1);
    const handleBack = () => setActiveStep((s) => s - 1);

    const handleBulkUploadSubmit = (bulkRecords) => {
        setFormData((prev) => ({
            ...prev,
            transactionDetails: {
                ...prev.transactionDetails,
                transactionItems: [
                    ...(prev.transactionDetails.transactionItems || []),
                    ...bulkRecords
                ]
            }
        }));
        setBulkUploadMode(false);
    };

    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <ApplicationPurposeStep
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                    />
                );
            case 1:
                return (
                    <SupplierImporterStep
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                );
            case 2:
                return (
                    <ClientCustomerStep
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                );
            case 3:
                return (
                    <ContractDetailsStep
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                );
            case 4:
                return bulkUploadMode ? (
                    <TransactionBulkUpload
                        onBulkUploadSubmit={handleBulkUploadSubmit}
                        onCancel={() => setBulkUploadMode(false)}
                    />
                ) : (
                    <TransactionDetailsStep
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                        onBack={handleBack}
                        navigateToBulkUpload={() => setBulkUploadMode(true)}
                    />
                );
            case 5:
                return (
                    <AttachmentsStep
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                );
            case 6:
                return (
                    <PreviewSubmitStep
                        formData={formData}
                        onDownload={handleDownload}
                        onSubmit={handleSubmit}
                        onBack={handleBack}
                    />
                );
            default:
                return null;
        }
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href =
            'data:text/json;charset=utf-8,' +
            encodeURIComponent(JSON.stringify(formData, null, 2));
        link.download = 'application_submission.json';
        link.click();
    };

    const handleSubmit = async () => {
        const payload = { ...formData, status: 'SUBMITTED' };
        console.log('[Submit] payload →', JSON.stringify(payload));
        try {
            await ApplicationsApis.createApplication(payload);
            localStorage.removeItem(DRAFT_KEY);
            openSnackbar('Application submitted successfully.', 'success');
            setFormData(defaultFormData);
            setActiveStep(0);
        } catch (err) {
            console.error(err);
            openSnackbar('Submission failed.', 'error');
        }
    };

    return (
        <>
            <ApplicationConsent
                open={!consented}
                onAgree={() => setConsented(true)}
            />

            {consented && (
                <Box
                    sx={{
                        position: 'relative',
                        overflow: 'hidden',
                        minHeight: '100vh',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'flex-start',
                        pt: { xs: 6, md: 10 }
                    }}
                >
                    <Box
                        component="img"
                        src={pipelineMap}
                        alt=""
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            opacity: 0.4,
                            pointerEvents: 'none',
                            zIndex: -1
                        }}
                    />

                    <Paper
                        sx={{
                            p: { xs: 2, md: 4 },
                            width: { xs: '95%', sm: '90%', md: '85%', lg: '80%' },
                            maxWidth: 1280,
                            borderRadius: 3,
                            backgroundColor: 'grey.50',
                            backgroundImage:
                                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
                        }}
                        elevation={4}
                    >
                        <Typography
                            variant="h4"
                            color="primary"
                            align="center"
                            fontWeight={800}
                            sx={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
                        >
                            EACOP Transaction-Certificate Application
                        </Typography>

                        <Stepper
                            alternativeLabel
                            activeStep={activeStep}
                            connector={<StyledConnector />}
                            sx={{ mb: 3 }}
                        >
                            {steps.map((label) => (
                                <Step key={label}>
                                    <StepLabel StepIconComponent={ColorStepIcon}>
                                        {label}
                                    </StepLabel>
                                </Step>
                            ))}
                        </Stepper>

                        <Paper
                            variant="outlined"
                            sx={{ p: 3, borderRadius: 1, borderColor: 'grey.300', mb: 2 }}
                        >
                            {getStepContent(activeStep)}
                        </Paper>

                        <Box
                            sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, pt: 1 }}
                        >
                            {activeStep > 0 && activeStep < steps.length && (
                                <>
                                    <Button variant="outlined" onClick={handleSaveForLater}>
                                        Save & Submit Later
                                    </Button>
                                    <Button color="error" onClick={handleClearDraft}>
                                        Clear Draft
                                    </Button>
                                </>
                            )}
                            <Box flexGrow={1} />
                            {activeStep < steps.length - 1 && (
                                <Button variant="contained" onClick={handleNext}>
                                    Next
                                </Button>
                            )}
                        </Box>
                    </Paper>
                </Box>
            )}

            <Snackbar
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={closeSnackbar}
            >
                <Alert onClose={closeSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
}

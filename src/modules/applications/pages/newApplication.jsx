/* src/pages/NewApplication.jsx (full file) */
import React, { useState, useEffect } from 'react';
import {
    Paper,
    Typography,
    Stepper,
    Step,
    StepLabel,
    Button,
    Box
} from '@mui/material';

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

const DRAFT_KEY = 'eacop-application-draft-v2';

/* ─────────────────────────────────────────────────────────── */
const newApplication = () => {

    const [consented, setConsented] = useState(false);


    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState(defaultFormData);
    const [bulkUploadMode, setBulkUploadMode] = useState(false);


    useEffect(() => {
        if (!consented) return;
        const saved = localStorage.getItem(DRAFT_KEY);
        if (saved) {
            try {
                const { formData, activeStep } = JSON.parse(saved);
                setFormData(formData);
                setActiveStep(activeStep);
                alert('Draft loaded. You can continue where you left off.');
            } catch (err) {
                console.error('Error parsing draft:', err);
            }
        }
    }, [consented]);

    /* ……………………………………………………………………………………………… existing helpers stay unchanged … */
    const steps = [
        'Application Purpose',
        'Supplier Details',
        'Applicant/Client',
        'Contract Details',
        'Transaction Details',
        'Attachments',
        'Preview & Submit'
    ];

    const handleSaveForLater = () => {
        const draft = localStorage.getItem(DRAFT_KEY);
        const shouldSave =
            !draft || window.confirm('A draft already exists. Overwrite it?');
        if (shouldSave) {
            const payload = { formData, activeStep };
            localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
            alert('Draft saved locally with status DRAFTED.');
        }
    };

    const handleClearDraft = () => {
        if (window.confirm('Are you sure you want to delete your draft?')) {
            localStorage.removeItem(DRAFT_KEY);
            alert('Draft cleared.');
        }
    };

    const handleNext = () => setActiveStep(s => s + 1);
    const handleBack = () => setActiveStep(s => s - 1);

    /* bulk-upload merge */
    const handleBulkUploadSubmit = bulkRecords => {
        const merged = [
            ...(formData.transactionDetails.transactionItems || []),
            ...bulkRecords
        ];
        setFormData(prev => ({
            ...prev,
            transactionDetails: { ...prev.transactionDetails, transactionItems: merged }
        }));
        setBulkUploadMode(false);
    };

    const handleBulkUploadCancel = () => setBulkUploadMode(false);

    /* step renderer (unchanged except bulkUploadMode + props) */
    const getStepContent = step => {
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
                        onCancel={handleBulkUploadCancel}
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
                return 'Unknown Step';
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
        try {
            const payload = { ...formData, status: 'SUBMITTED' };
            await ApplicationsApis.createApplication(payload);
            localStorage.removeItem(DRAFT_KEY);
            alert('Application submitted. Local draft removed.');
            setFormData(defaultFormData);
            setActiveStep(0);
        } catch (err) {
            console.error(err);
            alert('Submission failed.');
        }
    };

    /* ───────────────────────────────────────────────────────── render ── */
    return (
        <>
            {/*  consent dialog blocks the UI until accepted  */}
            <ApplicationConsent open={!consented} onAgree={() => setConsented(true)} />

            {consented && (
                <Paper sx={{ p: 3, m: 3 }}>
                    <Typography variant="h4" align="center" gutterBottom>
                        EACOP Transaction Certificate Application
                    </Typography>

                    <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
                        {steps.map(label => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {getStepContent(activeStep)}

                    <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
                        {activeStep !== 0 && activeStep < steps.length && (
                            <>
                                <Button variant="outlined" sx={{ mr: 1 }} onClick={handleSaveForLater}>
                                    Save and Submit Later
                                </Button>
                                <Button color="error" onClick={handleClearDraft}>
                                    Clear Draft
                                </Button>
                            </>
                        )}
                    </Box>
                </Paper>
            )}
        </>
    );
};

export default newApplication;

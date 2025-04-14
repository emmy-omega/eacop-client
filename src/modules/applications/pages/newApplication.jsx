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
import ApplicationsApis from '../apis/ApplicationsApis';
import { defaultFormData } from 'api/defaultFormData';

const DRAFT_KEY = 'eacop-application-draft-v2';



const NewApplication = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState(defaultFormData);
    // Flag to indicate whether we’re in bulk upload mode for transaction details
    const [bulkUploadMode, setBulkUploadMode] = useState(false);

    // Load saved draft on mount
    useEffect(() => {
        const saved = localStorage.getItem(DRAFT_KEY);
        if (saved) {
            try {
                const { formData, activeStep } = JSON.parse(saved);
                setFormData(formData);
                setActiveStep(activeStep);
                alert('Draft loaded. You can continue where you left off.');
            } catch (error) {
                console.error('Error parsing draft:', error);
            }
        }
    }, []);

    const steps = [
        'Application Purpose',
        'Applicant Details',
        'Client/Customer Details',
        'Contract Details',
        'Transaction Details',
        'Attachments',
        'Preview & Submit'
    ];

    const handleSaveForLater = async () => {
        const draft = localStorage.getItem(DRAFT_KEY);
        const shouldSave = !draft || window.confirm('A draft already exists. Overwrite it?');
        if (shouldSave) {
            const draftData = { ...formData };
            const payload = { formData: draftData, activeStep };
            localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
            alert('Draft saved locally with status DRAFTED.');
            // Optional: Save to backend as well.
        }
    };

    const handleClearDraft = () => {
        const confirmed = window.confirm('Are you sure you want to delete your draft?');
        if (confirmed) {
            localStorage.removeItem(DRAFT_KEY);
            alert('Draft cleared.');
        }
    };

    const handleNext = () => {
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    // Handler to merge bulk upload records into formData
    const handleBulkUploadSubmit = (bulkRecords) => {
        const currentItems = formData.transactionDetails.transactionItems || [];
        const mergedItems = [...currentItems, ...bulkRecords];
        const updatedTransactionDetails = {
            ...formData.transactionDetails,
            transactionItems: mergedItems
        };
        setFormData({ ...formData, transactionDetails: updatedTransactionDetails });
        // Exit bulk upload mode and return to transaction details page
        setBulkUploadMode(false);
    };

    // When the user cancels bulk upload, return to the transaction details step.
    const handleBulkUploadCancel = () => {
        setBulkUploadMode(false);
    };

    // getStepContent now switches based on activeStep and the bulkUploadMode flag.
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
                // For step 4 (Transaction Details), we conditionally render based on bulkUploadMode.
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
                        // Pass a callback that sets bulkUploadMode to true when the user clicks "Bulk Upload"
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
        const dataStr =
            'data:text/json;charset=utf-8,' +
            encodeURIComponent(JSON.stringify(formData, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute('href', dataStr);
        downloadAnchorNode.setAttribute('download', 'application_submission.json');
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        document.body.removeChild(downloadAnchorNode);
    };

    const handleSubmit = async () => {
        try {
            const submittedData = { ...formData, status: "SUBMITTED" };
            const result = await ApplicationsApis.createApplication(submittedData);
            console.log('Application submitted:', result);
            localStorage.removeItem(DRAFT_KEY);
            alert('Application submitted. Local draft removed.');
            setFormData(defaultFormData);
            setActiveStep(0);
        } catch (error) {
            console.error('Error submitting application:', error);
            alert('Submission failed.');
        }
    };

    return (
        <Paper sx={{ p: 3, m: 3 }}>
            <Typography variant="h4" align="center" gutterBottom>
                EACOP Transaction Certificate Application
            </Typography>
            <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
                {steps.map((label) => (
                    <Step key={label}>
                        <StepLabel>{label}</StepLabel>
                    </Step>
                ))}
            </Stepper>

            {getStepContent(activeStep)}

            <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
                {activeStep !== 0 && activeStep < steps.length && (
                    <>
                        <Button variant="outlined" onClick={handleSaveForLater} sx={{ mr: 1 }}>
                            Save and Submit Later
                        </Button>
                        <Button color="error" onClick={handleClearDraft}>
                            Clear Draft
                        </Button>
                    </>
                )}
            </Box>
        </Paper>
    );
};

export default NewApplication;

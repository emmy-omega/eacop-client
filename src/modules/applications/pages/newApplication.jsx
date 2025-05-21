
import React, { useState, useEffect } from 'react';
import {
    Paper,
    Typography,
    Stepper,
    Step,
    StepLabel,
    StepConnector,
    Button,
    Box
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
    backgroundColor: ownerState.active ? theme.palette.primary.main : theme.palette.grey[300],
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


export default function newApplication() {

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
        const shouldSave = !draft || window.confirm('A draft already exists. Overwrite it?');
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

    return (
        <>
            <ApplicationConsent open={!consented} onAgree={() => setConsented(true)} />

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
                        <Typography variant="h4" color="primary" align="center" fontWeight={800} sx={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>
                            EACOP Transaction‑Certificate Application
                        </Typography>



                        <Stepper
                            alternativeLabel
                            activeStep={activeStep}
                            connector={<StyledConnector />}
                            sx={{ mb: 3 }}
                        >
                            {steps.map(label => (
                                <Step key={label}>
                                    <StepLabel StepIconComponent={ColorStepIcon}>{label}</StepLabel>
                                </Step>
                            ))}
                        </Stepper>


                        <Paper
                            variant="outlined"
                            sx={{
                                p: 3,
                                borderRadius: 1,
                                borderColor: 'grey.300',
                                mb: 2
                            }}
                        >
                            {getStepContent(activeStep)}
                        </Paper>


                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1 }}>
                            {activeStep !== 0 && activeStep < steps.length && (
                                <>
                                    <Button variant="outlined" onClick={handleSaveForLater}>
                                        Save and Submit Later
                                    </Button>
                                    <Button color="error" onClick={handleClearDraft}>
                                        Clear Draft
                                    </Button>
                                </>
                            )}
                        </Box>

                    </Paper>
                </Box>

            )}
        </>
    );
}

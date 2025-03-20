import React, { useState } from 'react';
import { Paper, Typography, Stepper, Step, StepLabel, Button, Box } from '@mui/material';
import ApplicationPurposeStepNonResident from '../application-stepper-components/ApplicationPurposeStepNonResident';
import SupplierImporterStep from '../application-stepper-components/SupplierImporterStep';
import ClientCustomerStep from '../application-stepper-components/ClientCustomerStep';
import ContractDetailsStep from '../application-stepper-components/ContractDetailsStep';
import TransactionDetailsStep from '../application-stepper-components/TransactionDetailsStep';
import AttachmentsStep from '../application-stepper-components/AttachmentsStep';
import PreviewSubmitStep from '../application-stepper-components/PreviewSubmitStep';

const trialApplication = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        purpose: '',
        supplier: {
            businessReg: '',
            tin: '',
            country: '',
            legalName: '',
            tradingName: '',
            mobile: '',
            landline: '',
            email: '',
            workLocation: '',
            level: ''
        },
        client: {
            businessReg: '',
            tin: '',
            legalName: '',
            phone: '',
            email: '',
            level: ''
        },
        contract: {
            category: '',
            contractDurationStart: '',
            contractDurationEnd: '',
            description: '',
            contractNumber: '',
            callOffDescription: '',
            callOffNumber: '',
            purchaseOrderDescription: '',
            purchaseOrderNumber: '',
            currency: '',
            amount: '',
            transactionCertificateRef: ''
        },
        transaction: {
            durationStart: '',
            durationEnd: '',
            description: '',
            // For Renewal and Amendment cases:
            originalCertificateNumber: '',
            // For Temporary Importation (E2 & E3) vehicle details:
            vehicleOwner: '',
            vehicleMake: '',
            vehicleChassis: '',
            vehicleEngine: '',
            vehicleYear: '',
            vehicleCurrency: '',
            vehicleInvoiceValue: '',
            vehicleDuty: '',
            // For Importation of Goods (E4)
            goodsQuantity: '',
            goodsUnitPrice: '',
            goodsTotal: '',
            // For Local Supplies (E1)
            performance: '',
            usage: '',
            taxTypes: '',
            blockFigure: ''
        },
        attachments: {
            localSupplies: null,
            temporaryImport: null,
            importGoods: null
        }
    });

    const steps = [
        'Application Purpose',
        'Supplier/Importer Details',
        'Client/Customer Details',
        'Contract Details',
        'Transaction Details',
        'Attachments',
        'Preview & Submit'
    ];

    const handleNext = () => {
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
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
        downloadAnchorNode.remove();
    };

    const handleSubmit = () => {
        alert('Application Submitted Successfully!');
        // Add further API calls or processing logic here.
    };

    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <ApplicationPurposeStepNonResident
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
                return (
                    <TransactionDetailsStep
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                        onBack={handleBack}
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
                    <Button color="inherit" onClick={handleBack} sx={{ mr: 1 }}>
                        Back
                    </Button>
                )}
            </Box>
        </Paper>
    );
};

export default trialApplication;

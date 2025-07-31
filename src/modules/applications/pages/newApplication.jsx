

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
    Alert,
    CircularProgress,
    Backdrop,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { stepConnectorClasses } from '@mui/material/StepConnector';
import { useNavigate, useLocation } from 'react-router-dom';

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

const DRAFT_REF_PREFIX = 'DRAFT ';

const StyledConnector = styled(StepConnector)(({ theme }) => ({
    [`&.${stepConnectorClasses.alternativeLabel}`]: { top: 22 },
    [`& .${stepConnectorClasses.line}`]: {
        height: 3,
        border: 0,
        backgroundColor: theme.palette.grey[300],
        borderRadius: 1,
    },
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
    boxShadow: ownerState.active ? theme.shadows[2] : 'none',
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
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const draftIdFromUrl = queryParams.get('draftId');


    const [consented, setConsented] = useState(false);
    const [loadingDraft, setLoadingDraft] = useState(!!draftIdFromUrl);
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState(defaultFormData);
    const [bulkUploadMode, setBulkUploadMode] = useState(false);
    const [draftRef, setDraftRef] = useState('');
    const [instanceId, setInstanceId] = useState(null);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info',
    });
    const [savingDraft, setSavingDraft] = useState(false);
    const [submittingFinal, setSubmittingFinal] = useState(false);

    const steps = [
        'Application Purpose',
        'Supplier Details',
        'Applicant/Client',
        'Contract Details',
        'Transaction Details',
        'Attachments',
        'Preview & Submit',
    ];


    const openSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };
    const closeSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));


    useEffect(() => {
        if (!consented) return;

        if (draftIdFromUrl) {
            setLoadingDraft(true);
            ApplicationsApis.getApplicationDrafts(draftIdFromUrl)
                .then((fetched) => {

                    setFormData({ ...fetched });
                    setActiveStep(fetched.draftStep ?? 0);
                    setInstanceId(fetched.instanceId);


                    const fetchedRef = fetched.referenceNo || '';
                    const numericRef = fetchedRef.startsWith(DRAFT_REF_PREFIX)
                        ? fetchedRef.replace(DRAFT_REF_PREFIX, '')
                        : fetchedRef;
                    setDraftRef(numericRef);

                    openSnackbar(
                        fetched.referenceNo
                            ? `Loaded draft ${fetched.referenceNo}.`
                            : 'Loaded draft (no reference returned).',
                        'info'
                    );
                })
                .catch((err) => {
                    console.error('[NewApplication] Failed to load draft:', err);
                    openSnackbar('Failed to load draft from server.', 'error');
                })
                .finally(() => {
                    setLoadingDraft(false);
                });
        }
    }, [consented, draftIdFromUrl]);


    useEffect(() => {
        if (!consented) return;
        const timer = setTimeout(() => {
            handleSaveForLater();
        }, 20 * 60 * 1000); // 20 minutes
        return () => clearTimeout(timer);
    }, [formData, activeStep, consented]);


    const handleSaveForLater = useCallback(async () => {
        setSavingDraft(true);


        let newReferenceNo = `DRAFT ${draftRef.padStart(3, '0')}`;
        if (!instanceId) {

            const timestamp = Date.now().toString().slice(-6);
            newReferenceNo = `DRAFT ${timestamp}`;
            setDraftRef(timestamp);
        } else {
            newReferenceNo = `DRAFT ${draftRef}`;
        }


        const normalizeItemType = (raw) => {
            if (!raw) return null;
            const key = raw.trim().toLowerCase();
            if (key === 'product') return 'Product';
            if (key === 'vehicle') return 'Vehicle';
            return null;
        };

        const draftPayload = {
            instanceId: instanceId ?? 0,
            referenceNo: newReferenceNo,
            draftStep: activeStep,
            status: 'DRAFTED',
            applicationPurpose: formData.applicationPurpose,
            supplierDetails: {
                ...formData.supplierDetails,
                applicantLevel:
                    formData.supplierDetails.applicantLevel?.trim() || null,
            },
            clientDetails: {
                ...formData.clientDetails,
                clientApplicantLevel:
                    formData.clientDetails.clientApplicantLevel?.trim() || null,
            },
            contractDetails: {
                ...formData.contractDetails,
                contractCategory:
                    formData.contractDetails.contractCategory?.trim() || null,
            },
            transactionDetails: {
                ...formData.transactionDetails,
                transactionItems:
                    (formData.transactionDetails.transactionItems || []).map((item) => ({
                        ...item,
                        itemType: normalizeItemType(item.itemType),
                        productType: item.productType?.trim() || null,
                        vehicleStatus: item.vehicleStatus?.trim() || null,
                    })),
            },
            remarks: formData.remarks,
            informationRequestDto: {
                ...formData.informationRequestDto,
                attachments:
                    Array.isArray(formData.informationRequestDto?.attachments) &&
                        formData.informationRequestDto.attachments.length
                        ? formData.informationRequestDto.attachments
                        : [],
            },
            attachments:
                Array.isArray(formData.attachments) && formData.attachments.length
                    ? formData.attachments
                    : [],
        };

        try {
            let savedDraft;
            if (!instanceId) {

                savedDraft = await ApplicationsApis.createDraftApplication(draftPayload);
            } else {

                savedDraft = await ApplicationsApis.updateDraftApplication(
                    instanceId,
                    draftPayload
                );
            }

            setInstanceId(savedDraft.instanceId);
            const returnedRef = savedDraft.referenceNo ?? newReferenceNo;
            const numericRef = returnedRef.startsWith(DRAFT_REF_PREFIX)
                ? returnedRef.replace(DRAFT_REF_PREFIX, '')
                : returnedRef;
            setDraftRef(numericRef);

            openSnackbar(`Application ${returnedRef} saved as draft.`, 'success');
        } catch (err) {
            console.error('[NewApplication] handleSaveForLater Error:', err);
            openSnackbar('Failed to save draft.', 'error');
        } finally {
            setSavingDraft(false);
        }
    }, [activeStep, formData, instanceId, draftRef]);


    const handleClearDraft = () => {
        if (!instanceId) {
            openSnackbar('No draft to clear.', 'info');
        } else {
            if (window.confirm('Delete your draft from server?')) {
                ApplicationsApis.deleteDraftApplication(instanceId)
                    .then(() => {
                        setInstanceId(null);
                        setDraftRef('');
                        openSnackbar('Draft deleted.', 'info');
                    })
                    .catch((err) => {
                        console.error('[NewApplication] deleteDraft Error:', err);
                        openSnackbar('Failed to delete draft.', 'error');
                    });
            }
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
                    ...bulkRecords,
                ],
            },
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
                        onSubmit={handleFinalSubmit}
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


    const handleFinalSubmit = async () => {
        setSubmittingFinal(true);
        const payload = { ...formData, status: 'SUBMITTED' };
        console.log('[NewApplication] Final submit payload →', payload);
        try {
            await ApplicationsApis.createApplication(payload);

            if (instanceId) {
                await ApplicationsApis.deleteDraftApplication(instanceId);
            }

            openSnackbar('Application submitted successfully.', 'success');


            setFormData(defaultFormData);
            setActiveStep(0);
            setInstanceId(null);
            setDraftRef('');
            navigate('/applications/all-applications');
        } catch (err) {
            console.error('[NewApplication] handleFinalSubmit Error:', err);
            openSnackbar('Submission failed.', 'error');
        } finally {
            setSubmittingFinal(false);
        }
    };


    return (
        <>

            <ApplicationConsent open={!consented} onAgree={() => setConsented(true)} />


            {!consented && null}


            {consented && loadingDraft && (
                <Backdrop open>
                    <CircularProgress color="inherit" />
                </Backdrop>
            )}


            {consented && !loadingDraft && (
                <Box
                    sx={{
                        position: 'relative',
                        overflow: 'hidden',
                        minHeight: '100vh',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'flex-start',
                        pt: { xs: 6, md: 10 },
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
                            zIndex: -1,
                        }}
                    />

                    <Paper
                        sx={{
                            p: { xs: 2, md: 2 },
                            width: { xs: '100%', sm: '95s%', md: '85%', lg: '80%' },
                            maxWidth: 3000,
                            borderRadius: 3,
                            backgroundColor: 'grey.50',
                            backgroundImage:
                                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)',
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
                                mb: 2,
                                minHeight: '300px',
                            }}
                        >
                            {getStepContent(activeStep)}
                        </Paper>


                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: 1,
                                pt: 1,
                            }}
                        >
                            {activeStep < steps.length && (
                                <>
                                    <Button
                                        variant="outlined"
                                        onClick={handleSaveForLater}
                                        disabled={savingDraft}
                                        startIcon={
                                            savingDraft ? (
                                                <CircularProgress color="inherit" size={20} />
                                            ) : null
                                        }
                                    >
                                        {savingDraft ? 'Saving...' : 'Save & Submit Later'}
                                    </Button>
                                    <Button color="error" onClick={handleClearDraft}>
                                        Clear Draft
                                    </Button>
                                </>
                            )}

                            <Box flexGrow={1} />

                            {/* {activeStep < steps.length - 1 && (
                                <Button variant="contained" onClick={handleNext}>
                                    Next
                                </Button>
                            )} */}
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
                <Alert
                    onClose={closeSnackbar}
                    severity={snackbar.severity}
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>


            <Backdrop open={submittingFinal} sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </>
    );
}

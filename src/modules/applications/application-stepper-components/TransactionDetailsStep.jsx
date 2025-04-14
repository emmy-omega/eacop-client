import React from 'react';
import { Box, Typography } from '@mui/material';
import TransactionDetailsTemporaryImportFirstTime from './TransactionDetailsOptions/TransactionDetailsTemporaryImportFirstTime';
import TransactionDetailsTemporaryImportRenewal from './TransactionDetailsOptions/TransactionDetailsTemporaryImportRenewal';
import TransactionDetailsImportationGoods from './TransactionDetailsOptions/TransactionDetailsImportationGoods';
import TransactionDetailsLocalSuppliesFirstTime from './TransactionDetailsOptions/TransactionDetailsLocalSuppliesFirstTime';
import TransactionDetailsLocalSuppliesAmendment from './TransactionDetailsOptions/TransactionDetailsLocalSuppliesAmendment';

const TransactionDetailsStep = ({ formData, setFormData, onNext, onBack, navigateToBulkUpload }) => {
    // Get application purpose from the full form data (which includes the new keys)
    const purpose = formData.applicationPurpose;
    let content = null;

    if (purpose === "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME") {
        content = (
            <TransactionDetailsTemporaryImportFirstTime
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
            />
        );
    } else if (purpose === "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL") {
        content = (
            <TransactionDetailsTemporaryImportRenewal
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
            />
        );
    } else if (purpose === "IMPORTATION_OF_GOODS") {
        content = (
            <TransactionDetailsImportationGoods
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
            />
        );
    } else if (purpose === "LOCAL_SUPPLY_PAYMENT_FIRST_TIME") {
        // Pass navigateToBulkUpload so that the child can trigger bulk upload mode.
        content = (
            <TransactionDetailsLocalSuppliesFirstTime
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
                navigateToBulkUpload={navigateToBulkUpload}
            />
        );
    } else if (purpose === "LOCAL_SUPPLY_PAYMENT_AMENDMENT") {
        content = (
            <TransactionDetailsLocalSuppliesAmendment
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
            />
        );
    } else {
        content = (
            <Typography variant="body1">
                Invalid application purpose selected.
            </Typography>
        );
    }

    return <Box>{content}</Box>;
};

export default TransactionDetailsStep;

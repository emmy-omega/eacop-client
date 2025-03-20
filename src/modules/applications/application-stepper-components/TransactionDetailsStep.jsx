import React from 'react';
import { Box, Typography } from '@mui/material';
import TransactionDetailsTemporaryImportFirstTime from './TransactionDetailsOptions/TransactionDetailsTemporaryImportFirstTime';
import TransactionDetailsTemporaryImportRenewal from './TransactionDetailsOptions/TransactionDetailsTemporaryImportRenewal';
import TransactionDetailsImportationGoods from './TransactionDetailsOptions/TransactionDetailsImportationGoods';
import TransactionDetailsLocalSuppliesFirstTime from './TransactionDetailsOptions/TransactionDetailsLocalSuppliesFirstTime';
import TransactionDetailsLocalSuppliesAmendment from './TransactionDetailsOptions/TransactionDetailsLocalSuppliesAmendment';

const TransactionDetailsStep = ({ formData, setFormData, onNext, onBack }) => {
    const purpose = formData.purpose;
    let content = null;

    if (purpose === "Temporary Importation - First Time") {
        content = (
            <TransactionDetailsTemporaryImportFirstTime
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
            />
        );
    } else if (purpose === "Temporary Importation - Renewal") {
        content = (
            <TransactionDetailsTemporaryImportRenewal
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
            />
        );
    } else if (purpose === "Importation of Goods") {
        content = (
            <TransactionDetailsImportationGoods
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
            />
        );
    } else if (purpose === "Local Supplies - First Time") {
        content = (
            <TransactionDetailsLocalSuppliesFirstTime
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
            />
        );
    } else if (purpose === "Local Supplies - Amendment") {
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

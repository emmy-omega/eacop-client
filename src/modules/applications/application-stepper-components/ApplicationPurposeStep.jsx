
import React from 'react';
import {
    Box,
    Typography,
    FormControl,
    RadioGroup,
    FormControlLabel,
    Radio,
    Button,
    Tooltip,
} from '@mui/material';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import DescriptionIcon from '@mui/icons-material/Description';



const ApplicationPurposeStep = ({ formData, setFormData, onNext }) => {

    const isValid = formData.applicationPurpose !== '';


    const optionDescriptions = {
        "Temporary Importation - First Time": "Apply for first time temporary importation of motor vehicles.",
        "Temporary Importation - Renewal": "Renew your temporary importation of motor vehicles.",
        "Importation of Goods": "Apply for importation of goods.",
        "Local Supplies - First Time": "Apply for local supplies and payments for the first time.",
        "Local Supplies - Amendment": "Amend your local supplies and payments application.",
    };


    const options = [
        { value: "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME", label: "Temporary Importation of Motor Vehicles - First Time" },
        { value: "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL", label: "Temporary Importation of Motor Vehicles - Renewal" },
        { value: "IMPORTATION_OF_GOODS", label: "Importation of Goods" },
        { value: "LOCAL_SUPPLY_PAYMENT_FIRST_TIME", label: "Local Supplies and Payments - First Time" },
        { value: "LOCAL_SUPPLY_PAYMENT_AMENDMENT", label: "Local Supplies and Payments - Amendment" },
    ];


    const handlePurposeChange = (e) => {
        const selectedPurpose = e.target.value;


        let newItemType = "Product";
        if (
            selectedPurpose === "Temporary Importation - First Time" ||
            selectedPurpose === "Temporary Importation - Renewal"
        ) {
            newItemType = "Vehicle";
        }


        setFormData((prevFormData) => {

            const updatedTransactionItems =
                prevFormData.transactionDetails &&
                    Array.isArray(prevFormData.transactionDetails.transactionItems) &&
                    prevFormData.transactionDetails.transactionItems.length > 0
                    ? [
                        {
                            ...prevFormData.transactionDetails.transactionItems[0],
                            itemType: newItemType,
                        },
                        ...prevFormData.transactionDetails.transactionItems.slice(1),
                    ]
                    : [
                        {
                            itemType: newItemType,
                        },
                    ];

            return {
                ...prevFormData,
                applicationPurpose: selectedPurpose,
                transactionDetails: {
                    ...prevFormData.transactionDetails,
                    transactionItems: updatedTransactionItems,
                },
            };
        });
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 1: Purpose of the Application
                </Typography>
            </Box>
            <Box
                sx={{
                    height: '2px',
                    width: '100%',
                    background: 'linear-gradient(to right, #2196F3, #21CBF3)',
                    mb: 2,
                }}
            />
            <FormControl component="fieldset">
                <RadioGroup name="purpose" value={formData.applicationPurpose} onChange={handlePurposeChange}>
                    {options.map((option) => (
                        <FormControlLabel
                            key={option.value}
                            value={option.value}
                            control={<Radio />}
                            label={
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Typography variant="body1">{option.label}</Typography>
                                    <Tooltip title={optionDescriptions[option.value]} arrow>
                                        <InfoOutlined sx={{ fontSize: 18, ml: 1, color: '#003366' }} />
                                    </Tooltip>
                                </Box>
                            }
                        />
                    ))}
                </RadioGroup>
            </FormControl>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button variant="contained" onClick={onNext} disabled={!isValid}>
                    Next
                </Button>
            </Box>
        </Box>
    );
};

export default ApplicationPurposeStep;

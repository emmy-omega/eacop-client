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
    Alert,
    Card,
    CardContent
} from '@mui/material';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import DescriptionIcon from '@mui/icons-material/Description';

const ApplicationPurposeStepNonResident = ({ formData, setFormData, onNext }) => {
    const isValid = formData.purpose !== '';

    // Provide short descriptions for each radio option
    const optionDescriptions = {
        'Local Supplies - First Time': 'Apply for local supplies and payments for the first time.',
        'Local Supplies - Amendment': 'Amend your local supplies and payments application.'
    };

    // The selectable purposes for Non-Resident
    const options = [
        { value: 'Local Supplies - First Time', label: 'Local Supplies and Payments - First Time' },
        { value: 'Local Supplies - Amendment', label: 'Local Supplies and Payments - Amendment' }
    ];

    return (
        <Box sx={{ p: 3 }}>
            {/* Step Title */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <DescriptionIcon sx={{ color: '#1976d2', mr: 1, fontSize: 32 }} />
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 1: Purpose of the Application
                </Typography>
            </Box>

            {/* Horizontal gradient line */}
            <Box
                sx={{
                    height: '4px',
                    width: '100%',
                    background: 'linear-gradient(to right, #2196F3, #21CBF3)',
                    mb: 3
                }}
            />

            {/* Important Note for Non-Resident Applications */}
            <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body1">
                    <strong>Note:</strong> As this application is for a Non-Resident supplier (no TIN),
                    only the following application purposes are allowed:
                </Typography>
                <ul style={{ margin: '8px 0 0 16px' }}>
                    <li>Local Supplies and Payments - First Time</li>
                    <li>Local Supplies and Payments - Amendment</li>

                </ul>
                <Typography variant="body1">
                    <strong>Note:</strong>  if you are a resident supplier, please select the option for residential suppliers
                </Typography>
            </Alert>

            {/* Card container for radio options */}
            <Card variant="outlined">
                <CardContent>
                    <FormControl component="fieldset" sx={{ width: '100%' }}>
                        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                            Select Purpose:
                        </Typography>
                        <RadioGroup
                            name="purpose"
                            value={formData.purpose}
                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                        >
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
                                    sx={{ mb: 1 }}
                                />
                            ))}
                        </RadioGroup>
                    </FormControl>
                </CardContent>
            </Card>

            {/* Next button */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                    variant="contained"
                    onClick={onNext}
                    disabled={!isValid}
                    sx={{ textTransform: 'none', fontWeight: 'bold' }}
                >
                    Next
                </Button>
            </Box>
        </Box>
    );
};

export default ApplicationPurposeStepNonResident;

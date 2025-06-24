
import React, { useState } from 'react';
import {
    Box, Typography, FormControl, RadioGroup, FormControlLabel, Radio,
    Button, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions,
    List, ListItem, ListItemIcon, ListItemText, Divider, useTheme,
    useMediaQuery
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import DescriptionIcon from '@mui/icons-material/Description';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditNoteIcon from '@mui/icons-material/EditNote';
import InfoOutlined from '@mui/icons-material/InfoOutlined';

import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsCarFilledOutlinedIcon from '@mui/icons-material/DirectionsCarFilledOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';


const ApplicationPurposeStep = ({ formData, setFormData, onNext }) => {
    const isValid = !!formData.applicationPurpose;
    const [openInfo, setOpenInfo] = useState(false);


    const options = [
        // { value: "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME", label: "Temporary Importation of Motor Vehicles - First Time" },
        // { value: "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL", label: "Temporary Importation of Motor Vehicles - Renewal" },
        // { value: "IMPORTATION_OF_GOODS", label: "Importation of Goods" },
        { value: 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME', label: 'Local Supplies – First Time' },
        { value: 'LOCAL_SUPPLY_PAYMENT_AMENDMENT', label: 'Local Supplies – Amendment' }
    ];


    const handlePurposeChange = (e) => {
        const selected = e.target.value;
        const newType = 'Product';
        setFormData(prev => ({
            ...prev,
            applicationPurpose: selected,
            transactionDetails: {
                ...prev.transactionDetails,
                transactionItems: [
                    { itemType: newType },
                    ...(prev.transactionDetails?.transactionItems?.slice(1) || [])
                ]
            }
        }));
    };

    return (
        <Box sx={{ p: 3 }}>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DescriptionIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 'bold', color: 'primary.main' }}
                >
                    Step 1&nbsp;:&nbsp;Purpose of the Application
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Click here for more Information">
                    <Button size="small" variant="outlined"
                        startIcon={<InfoOutlinedIcon />} onClick={() => setOpenInfo(true)}>
                        Info
                    </Button>
                </Tooltip>
            </Box>
            <Box sx={{
                height: 2, width: '100%',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
            }} />

            <FormControl component="fieldset">
                <RadioGroup
                    name="purpose"
                    value={formData.applicationPurpose}
                    onChange={handlePurposeChange}
                >
                    {options.map(o => (
                        <FormControlLabel key={o.value} value={o.value}
                            control={<Radio />}
                            label={<Typography variant="body1">{o.label}</Typography>}
                        />
                    ))}
                </RadioGroup>
            </FormControl>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button variant="contained" disabled={!isValid} onClick={onNext}>
                    Next
                </Button>
            </Box>
            <Divider
                sx={{
                    my: 2,
                    height: '3px',
                    background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
                }}
            />

            <InfoDialog open={openInfo} onClose={() => setOpenInfo(false)} />
        </Box>
    );
};

const InfoDialog = ({ open, onClose }) => {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullScreen={fullScreen}
            PaperProps={{
                sx: {
                    width: { xs: '90vw', sm: 520 },
                    borderTop: '8px solid', borderColor: 'primary.main',
                    px: { xs: 1, sm: 2 }, py: 1
                }
            }}
            aria-labelledby="purpose-title"
        >

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <InfoOutlined color="primary" sx={{ mr: 1 }} />
                <DialogTitle
                    id="purpose-title"
                    sx={{ p: 0, fontWeight: 700, fontSize: { xs: 18, sm: 20 }, flexGrow: 1 }}
                >
                    Purpose&nbsp;of&nbsp;Application
                </DialogTitle>
            </Box>
            <Box sx={{
                height: 2, width: '100%',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
            }} />

            <DialogContent dividers>
                <Typography variant="body2" paragraph>
                    Select the purpose that matches your situation. <b>You won’t be able to
                        change it after Step&nbsp;2</b>.
                </Typography>

                <List dense disablePadding>
                    <ListItem sx={{ mb: 1, alignItems: 'flex-start' }}>
                        <ListItemIcon sx={{ minWidth: 34, mt: 0.3 }}>
                            <CheckCircleOutlineIcon color="success" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    Local Supplies — First Time
                                </Typography>
                            }
                            secondary={
                                <Typography variant="body2">
                                    Choose this if <b>you have never obtained</b> an EACOP Transaction
                                    Certificate for local supplies. You’ll complete all seven steps,
                                    attach every mandatory document, and submit for reviews.
                                </Typography>
                            }
                        />
                    </ListItem>
                    <ListItem sx={{ mb: 1, alignItems: 'flex-start' }}>
                        <ListItemIcon sx={{ minWidth: 34, mt: 0.3 }}>
                            <EditNoteIcon color="action" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    Local Supplies — Amendment
                                </Typography>
                            }
                            secondary={
                                <Typography variant="body2">
                                    Select when you <b>already hold</b> a certificate (or have a pending application) and need to correct figures, add or remove
                                    transaction items, or upload missing attachments. Only the amended sections will be re-validated by URA; the certificate
                                    reference must be quoted in Step&nbsp;5.
                                </Typography>
                            }
                        />
                    </ListItem>
                    <ListItem sx={{ mb: 1, alignItems: 'flex-start' }}>
                        <ListItemIcon sx={{ minWidth: 34, mt: 0.3 }}>
                            <LocalShippingIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    Importation of Goods
                                </Typography>
                            }
                            secondary={
                                <Typography variant="body2">
                                    For the import of equipment, materials, or goods intended for use in the EACOP project. Submit all required customs and shipping documents. Only use this purpose for consignments imported for EACOP and ensure all entries are accurate and complete.
                                </Typography>
                            }
                        />
                    </ListItem>
                    <ListItem sx={{ mb: 1, alignItems: 'flex-start' }}>
                        <ListItemIcon sx={{ minWidth: 34, mt: 0.3 }}>
                            <DirectionsCarFilledOutlinedIcon color="secondary" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    Temporary Importation of Motor Vehicles — First Time
                                </Typography>
                            }
                            secondary={
                                <Typography variant="body2">
                                    Select this option when bringing a vehicle into the country for EACOP project purposes on a <b>first-time</b> temporary basis. You will need to provide all relevant registration and ownership documents. The validity period and all required information must be clearly indicated.
                                </Typography>
                            }
                        />
                    </ListItem>
                    <ListItem sx={{ alignItems: 'flex-start' }}>
                        <ListItemIcon sx={{ minWidth: 34, mt: 0.3 }}>
                            <AutorenewIcon color="success" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    Temporary Importation of Motor Vehicles — Renewal
                                </Typography>
                            }
                            secondary={
                                <Typography variant="body2">
                                    Choose this option if you are <b>renewing a temporary import permit</b> for a motor vehicle previously registered for EACOP activities. Ensure the prior permit/reference is provided and all renewal criteria are fulfilled before proceeding.
                                </Typography>
                            }
                        />
                    </ListItem>
                </List>

            </DialogContent>

            <DialogActions sx={{ py: 0 }}>
                <Button variant="contained" onClick={onClose} fullWidth={fullScreen}>
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ApplicationPurposeStep;

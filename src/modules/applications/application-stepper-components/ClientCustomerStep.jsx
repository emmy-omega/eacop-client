import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Snackbar,
    Alert,
    CircularProgress,
    Divider,
    List,
    ListItem, alpha, useTheme,
    ListItemIcon,
    ListItemText
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';

import { Slide } from '@mui/material';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import TinValidateApi from '../apis/TinValidationApi';

const L1_PRESET = {
    clientApplicantLevel: 'EACOP',
    clientTIN: '1019027017',
    clientLegalName: 'EACOP LTD',
    clientEmailAddress: 'info@eacop.com',
    phoneNumber: '03174749223'
};

const tinRegex = /^\d{10}$/;
const numericRegex = /^\d*$/;

const ClientCustomerStep = ({ formData, setFormData, onNext, onBack }) => {
    const supplierLevel = formData.supplierDetails?.applicantLevel || '';
    const [tinValidated, setTinValidated] = useState(false);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ open: false, msg: '', sev: 'error' });
    const [openInfo, setOpenInfo] = useState(false);
    const client = formData.clientDetails ?? {};

    useEffect(() => {
        if (supplierLevel === 'L1') {
            setFormData((prev) => ({ ...prev, clientDetails: { ...L1_PRESET } }));
            setTinValidated(true);
        } else if (supplierLevel === 'L2') {
            setFormData((prev) => ({
                ...prev,
                clientDetails: {
                    clientApplicantLevel: 'L1',
                    clientTIN: '',
                    clientLegalName: '',
                    clientEmailAddress: '',
                    phoneNumber: ''
                }
            }));
            setTinValidated(false);
        }
    }, [supplierLevel]);
    const theme = useTheme();
    //  const handleValidateTin = async () => {

    //      const tin = client.clientTIN?.trim();
    //      if (!tinRegex.test(tin)) {
    //          setAlert({ open: true, sev: 'warning', msg: 'Enter a valid 10-digit TIN.' });
    //          return;
    //      }
    //      setLoading(true);
    //      try {
    //          const res = await TinValidateApi.getTinDetails(tin);
    //          if (res.registrationStatus === 'ACTIVE') {
    //              setFormData((prev) => ({
    //                  ...prev,
    //                  clientDetails: {
    //                      ...prev.clientDetails,
    //                      clientTIN: res.tin,
    //                      clientLegalName: res.taxpayerName,
    //                      clientEmailAddress: res.taxpayerEmail,
    //                      phoneNumber: res.contact ?? ''
    //                  }
    //              }));
    //              setTinValidated(true);
    //          } else {
    //              setAlert({ open: true, sev: 'error', msg: res.message || 'TIN not valid or inactive.' });
    //              setTinValidated(false);
    //          }
    //      } catch (err) {
    //          console.error(err);
    //          setAlert({ open: true, sev: 'error', msg: 'TIN lookup failed.' });
    //          setTinValidated(false);
    //      }
    //      setLoading(false);
    //  };
     const handleValidateTin = () => {
         const tin = client.clientTIN?.trim();
    
         if (!tinRegex.test(tin)) {
             setAlert({ open: true, sev: 'warning', msg: 'Enter a valid 10-digit TIN.' });
             return;
         }
    
         setLoading(true);
    
         setTimeout(() => {
             const dummyResponse = {
                 registrationStatus: 'ACTIVE',
                 tin: '1023431297',
                 taxpayerName: 'CHINA PETROLEUM PIPELINE ENGINEERING CO LTD',
                 taxpayerEmail: 'cppetaxtest@ura.go.ug',
                 contact: '0777123456'
             };
    
             setFormData(prev => ({
                 ...prev,
                 clientDetails: {
                     ...prev.clientDetails,
                     clientTIN: dummyResponse.tin,
                     clientLegalName: dummyResponse.taxpayerName,
                     clientEmailAddress: dummyResponse.taxpayerEmail,
                     phoneNumber: dummyResponse.contact
                 }
             }));
    
             setTinValidated(true);
             setLoading(false);
         }, 1500); // Simulate API delay
     };
    const phoneOk = client.phoneNumber === '' || numericRegex.test(client.phoneNumber);
    const canProceed = supplierLevel === 'L1' ? true : tinValidated && phoneOk;

    return (
        <Box sx={{ p: 3 }}>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <GroupIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    Step 3: Client / Applicant Details
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Page Instructions">
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<InfoOutlinedIcon />}
                        onClick={() => setOpenInfo(true)}
                    >
                        Info
                    </Button>
                </Tooltip>
            </Box>

            <Box sx={{ height: 2, mb: 2, background: 'linear-gradient(135deg, #2196f3 0%, #bbdefb 35%, #e3f2fd 100%)' }} />


            {supplierLevel === 'L1' && (
                <PreviewBlock heading="Client Details (Auto-Filled for L1)" details={client} />
            )}

            {supplierLevel === 'L2' && (
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <TextField
                                size="small"
                                label="Client TIN *"
                                fullWidth
                                value={client.clientTIN}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        clientDetails: { ...client, clientTIN: e.target.value }
                                    })
                                }
                                inputProps={{ maxLength: 10 }}
                            />
                            <Button
                                variant="outlined"
                                sx={{ ml: 2, minWidth: 100 }}
                                onClick={handleValidateTin}
                                disabled={loading}
                            >
                                {loading ? <CircularProgress size={20} sx={{ color: 'primary.main' }} /> : 'Validate'}
                            </Button>
                        </Box>
                    </Grid>

                    {tinValidated && (
                        <>
                            <Grid item xs={12}>
                                <PreviewBlock
                                    heading="Validated Client Details"
                                    details={{
                                        clientTIN: client.clientTIN,
                                        clientLegalName: client.clientLegalName,
                                        clientEmailAddress: client.clientEmailAddress
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    size="small"
                                    label="Phone Number"
                                    fullWidth
                                    value={client.phoneNumber}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            clientDetails: { ...client, phoneNumber: e.target.value }
                                        })
                                    }
                                    error={!phoneOk}
                                    helperText={!phoneOk ? 'Only numeric digits allowed' : ''}
                                />
                            </Grid>
                        </>
                    )}
                </Grid>
            )}


            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                <Button variant="contained" disabled={!canProceed} onClick={onNext}>Next</Button>
            </Box>

            <Divider
                sx={{
                    my: 2,
                    height: '3px',
                    background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
                }}
            />

            <InfoDialog open={openInfo} onClose={() => setOpenInfo(false)} />


            <Snackbar open={alert.open} autoHideDuration={3000} onClose={() => setAlert({ ...alert, open: false })}>
                <Alert severity={alert.sev} onClose={() => setAlert({ ...alert, open: false })}>
                    {alert.msg}
                </Alert>
            </Snackbar>
        </Box>
    );
};


const PreviewBlock = ({ heading, details }) => (
    <Box sx={{
        border: '1px solid',
        borderColor: 'grey.300',
        borderRadius: 2,
        p: 2,
        bgcolor: theme => alpha(theme.palette.info.light, 0.1),
        borderColor: theme => theme.palette.info.light,
        backgroundColor: 'grey.100',
        boxShadow: 1,
        mb: 2
    }}>
        {heading && (
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'primary.main' }}>
                {heading}
            </Typography>
        )}
        <Grid container spacing={1.5}>
            {Object.entries(details).map(([k, v]) => (
                <Grid key={k} item xs={12} sm={6} md={4}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                            {labelMap[k] || k}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {v || '—'}
                        </Typography>
                    </Box>
                </Grid>
            ))}
        </Grid>
    </Box>
);

const labelMap = {
    clientTIN: 'Client TIN',
    clientLegalName: 'Client Legal Name',
    clientEmailAddress: 'Client Email',
    phoneNumber: 'Phone Number'
};


const InfoDialog = ({ open, onClose }) => (
    <Dialog
        open={open}
        onClose={onClose}
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        PaperProps={{
            sx: {
                borderRadius: 4,
                boxShadow: '0 8px 32px 0 #1976d228',
                minWidth: { xs: '90vw', sm: 420 },
                background: 'rgba(255,255,255,0.98)'
            }
        }}
    >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, mt: 2, px: 3 }}>
            <InfoOutlinedIcon sx={{ mr: 1, color: 'primary.main', fontSize: 28 }} />
            <DialogTitle
                id="client-info-title"
                sx={{
                    p: 0,
                    fontWeight: 800,
                    fontSize: { xs: 18, sm: 21 },
                    color: 'primary.main',
                    letterSpacing: 0.2
                }}
            >
                Client / Applicant Instructions
            </DialogTitle>
        </Box>
        <Box
            sx={{
                height: 3,
                width: '100%',
                background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)',
                mb: 2,
                borderRadius: 2,
                boxShadow: '0 1px 7px #2196f33c'
            }}
        />

        <DialogContent dividers sx={{ pb: 2.5 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600, color: 'primary.dark' }}>
                For Applicant Level “L1”:
            </Typography>
            <List dense>
                <ListItem>
                    <ListItemIcon>
                        <PersonOutlineIcon color="info" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Client details are auto-filled and locked."
                        primaryTypographyProps={{ fontSize: 15 }}
                    />
                </ListItem>
            </List>

            <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 600, color: 'primary.dark' }}>
                For Applicant Level “L2”:
            </Typography>
            <List dense>
                <ListItem>
                    <ListItemIcon>
                        <AssignmentIndIcon sx={{ color: '#1976d2' }} />
                    </ListItemIcon>
                    <ListItemText
                        primary="Enter client’s TIN and click 'Validate' to auto-fill client information."
                        primaryTypographyProps={{ fontSize: 15 }}
                    />
                </ListItem>
                <ListItem>
                    <ListItemIcon>
                        <PhoneAndroidIcon color="success" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Phone number is editable (digits only)."
                        primaryTypographyProps={{ fontSize: 15 }}
                    />
                </ListItem>
            </List>
        </DialogContent>

        <DialogActions sx={{ py: 1, px: 1, bgcolor: 'grey.50', borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }}>
            <Button
                variant="contained"
                onClick={onClose}
                sx={{
                    borderRadius: 1,
                    fontWeight: 700,
                    fontSize: 16,
                    boxShadow: '0 2px 8px #1976d218'
                }}
            >
                Close
            </Button>
        </DialogActions>
    </Dialog>
);

export default ClientCustomerStep;

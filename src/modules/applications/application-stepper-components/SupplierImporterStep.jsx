
import React, { useEffect, useState } from 'react';
import {
    Box, Typography, Grid, TextField, FormControl, InputLabel, Select, MenuItem,
    Button, Tooltip, RadioGroup, FormControlLabel, Radio, Paper, Snackbar, Alert, AlertTitle,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
    CircularProgress, Divider, useTheme, useMediaQuery, List, ListItem,
    ListItemIcon, ListItemText, alpha, Fade,
} from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';

import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';

import DialpadIcon from '@mui/icons-material/Dialpad';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import StarIcon from '@mui/icons-material/Star';
import { Slide } from '@mui/material';

import AutorenewIcon from '@mui/icons-material/Autorenew';
import useAuth from 'hooks/useAuth';
import TinValidateApi from '../apis/TinValidationApi';


const countryOptions = [
    'Uganda', 'China', 'Tanzania', 'United States', 'India',
    'Germany', 'Kenya', 'South Africa'
];
const tinRegex = /^\d{10}$/;
const brnRegex = /^\d{12}$/;
const numberOnly = /^\d*$/;


const SupplierImporterStep = ({ formData, setFormData, onNext, onBack }) => {
    const { user } = useAuth();
    const { supplierDetails } = formData;

    useEffect(() => {
        if (!user) return;
        const name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
        setFormData(prev => ({
            ...prev,
            supplierDetails: {
                ...prev.supplierDetails,
                legalName: prev.supplierDetails.legalName || name,
                tradingName: prev.supplierDetails.tradingName || name,
                emailAddress: prev.supplierDetails.emailAddress || user.email
            }
        }));
    }, [user]);

    const [tinLoading, setTinLoading] = useState(false);
    const [tinValidated, setTinValidated] = useState(false);
    const [tinMsg, setTinMsg] = useState('');

    const [openInfo, setOpenInfo] = useState(false);
    const [openInvalid, setOpenInvalid] = useState(false);
    const [invalidList, setInvalidList] = useState([]);
    const isLevel = !!supplierDetails.applicantLevel;
    const isTin = tinRegex.test(supplierDetails.tin || '');
    const isBrn = !supplierDetails.brn || brnRegex.test(supplierDetails.brn);
    const isLandline = !supplierDetails.landlineNumber ||
        numberOnly.test(supplierDetails.landlineNumber);

    const isFormValid = isLevel && isTin && tinValidated && isBrn && isLandline;

    //   const handleValidateTin = async () => {
    //       if (!supplierDetails.tin) {
    //           setTinMsg('Enter TIN first'); return;
    //       }
    //       if (!isTin) { setTinMsg('TIN must be exactly 10 digits'); return; }

    //       setTinLoading(true);
    //       try {
    //           const r = await TinValidateApi.getTinDetails(supplierDetails.tin);
    //           if (r.registrationStatus === 'ACTIVE') {
    //               setFormData(prev => ({
    //                   ...prev,
    //                   supplierDetails: {
    //                       ...prev.supplierDetails,
    //                       tin: r.tin,
    //                       legalName: r.taxpayerName,
    //                       tradingName: r.taxpayerName,
    //                       emailAddress: r.taxpayerEmail,
    //                       mobileNumber: r.contact
    //                   }
    //               }));
    //               setTinValidated(true);
    //               setTinMsg(`TIN valid – ${r.taxpayerName}`);
    //           } else {
    //               setTinValidated(false);
    //               setTinMsg(r.message || 'TIN inactive / not found');
    //           }
    //       } catch {
    //           setTinValidated(false);
    //           setTinMsg('Validation error – try again');
    //       }
    //       setTinLoading(false);
    //   };
      const handleValidateTin = () => {
          if (!supplierDetails.tin) {
              setTinMsg('Enter TIN first');
              return;
          }
          if (!isTin) {
              setTinMsg('TIN must be exactly 10 digits');
              return;
          }
    
          setTinLoading(true);
    
          setTimeout(() => {
              const dummyData = {
                  registrationStatus: 'ACTIVE',
                  tin: supplierDetails.tin,
                  taxpayerName: 'Seaowl Energy Services',
                  taxpayerEmail: 'seaowl@gmail.com',
                  contact: '0777123456'
              };
    
              setFormData(prev => ({
                  ...prev,
                  supplierDetails: {
                      ...prev.supplierDetails,
                      tin: dummyData.tin,
                      legalName: dummyData.taxpayerName,
                      tradingName: dummyData.taxpayerName,
                      emailAddress: dummyData.taxpayerEmail,
                      mobileNumber: dummyData.contact
                  }
              }));
    
              setTinValidated(true);
              setTinMsg(`TIN valid – ${dummyData.taxpayerName}`);
              setTinLoading(false);
          }, 1500); // simulate delay
      };
    const handleNext = () => {
        if (isFormValid) return onNext();
        const errs = [];
        if (!isLevel) errs.push('Contractor Level is required');
        if (!isTin) errs.push('TIN must be exactly 10 digits');
        if (!tinValidated) errs.push('TIN must be validated');
        if (!isBrn) errs.push('Business Reg. No must be 12 digits');
        if (!isLandline) errs.push('Contact Person Number must be numeric');
        setInvalidList(errs);
        setOpenInvalid(true);
    };
    const theme = useTheme();
    const downSm = useMediaQuery(theme.breakpoints.down('sm'));
    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <BusinessIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    Step&nbsp;2 :&nbsp;Supplier&nbsp;Details
                </Typography>
                <Typography
                    component="span"
                    variant="subtitle1"
                    sx={{
                        fontWeight: 600,
                        px: 1.5, py: 0.7,
                        bgcolor: 'grey.50',
                        color: 'text.primary',
                        borderRadius: 1,
                        boxShadow: '0 2px 6px 0 #1976d218',
                        letterSpacing: 0.3,
                        fontSize: 15,
                    }}
                >
                    {supplierDetails.legalName || '—'}
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Step Instructions">
                    <Button size="small" variant="outlined"
                        startIcon={<InfoOutlinedIcon />} onClick={() => setOpenInfo(true)} sx={{
                            fontWeight: 500,
                            letterSpacing: 0.2
                        }}>
                        Info
                    </Button>
                </Tooltip>
            </Box>
            <Box sx={{
                height: 2, width: '100%',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
            }} />

            <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small" required error={!isLevel}>
                        <InputLabel
                            id="lvl"
                            required
                            sx={{
                                fontWeight: 600,
                                color: 'primary.main',
                                mb: 1,
                                '& .MuiInputLabel-asterisk': {
                                    color: 'error.main'
                                }
                            }}
                        >
                            Contractor Level
                        </InputLabel>

                        <Select labelId="lvl" label="Contractor Level *"
                            value={supplierDetails.applicantLevel || ''}
                            onChange={e => setFormData({
                                ...formData,
                                supplierDetails: { ...supplierDetails, applicantLevel: e.target.value }
                            })}
                        >
                            <MenuItem value="L1">Level&nbsp;1 Contractor</MenuItem>
                            <MenuItem value="L2">Level&nbsp;2 Contractor</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TextField
                            id="tin"
                            size="small"
                            fullWidth
                            label="TIN *"
                            value={supplierDetails.tin || ''}
                            onChange={e => {
                                setFormData({
                                    ...formData,
                                    supplierDetails: { ...supplierDetails, tin: e.target.value }
                                });
                                setTinValidated(false);
                                setTinMsg('');
                            }}
                            inputProps={{ maxLength: 10 }}
                            error={supplierDetails.tin && !isTin}
                            helperText={supplierDetails.tin && !isTin ? '10 digits' : ''}
                            FormLabelProps={{
                                sx: {
                                    fontWeight: 600,
                                    color: 'primary.main',
                                    '& .MuiFormLabel-asterisk': {
                                        color: 'error.main'
                                    }
                                }
                            }}
                        />
                        <Button variant="outlined" onClick={handleValidateTin}
                            disabled={tinLoading}
                            startIcon={tinLoading ? <CircularProgress size={18} color="inherit" /> : <AutorenewIcon />}
                            sx={{
                                fontWeight: 600,
                                minWidth: 120,
                                ml: 1,
                                boxShadow: '0 2px 8px 0 #1976d22a'
                            }}
                        >
                            {tinLoading ? 'Validating…' : 'Validate'}
                        </Button>
                    </Box>
                    {tinMsg && (
                        <Typography variant="caption" sx={{
                            color: tinValidated ? 'success.main' : 'error.main', fontWeight: 500
                        }}>{tinMsg}</Typography>
                    )}
                </Grid>

                {tinValidated && (
                    <Grid item xs={12}>

                        <Box
                            sx={{
                                border: '1px solid',
                                borderColor: 'grey.300',
                                borderRadius: 2,
                                p: 2,
                                bgcolor: theme => alpha(theme.palette.info.light, 0.1),
                                borderColor: theme => theme.palette.info.light,
                                backgroundColor: 'grey.50',
                                boxShadow: 1,
                                mb: 2
                            }}
                        >
                            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
                                Supplier TIN Details
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <InfoField label="Legal Name" value={supplierDetails.legalName} />
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <InfoField label="Trading Name" value={supplierDetails.tradingName} />
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <InfoField label="Email" value={supplierDetails.emailAddress} />
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <InfoField label="Mobile" value={supplierDetails.mobileNumber} />
                                </Grid>
                            </Grid>
                        </Box>
                    </Grid>
                )}

                <Grid item xs={12} sm={6}>
                    <TextField size="small" label="Business Registration Number"
                        fullWidth inputProps={{ maxLength: 12 }}
                        value={supplierDetails.brn || ''}
                        onChange={e => setFormData({
                            ...formData,
                            supplierDetails: { ...supplierDetails, brn: e.target.value }
                        })}
                        error={supplierDetails.brn && !isBrn}
                        helperText={supplierDetails.brn && !isBrn ? 'Must be 12 digits' : ''}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small">
                        <InputLabel id="co">Country of Incorporation</InputLabel>
                        <Select labelId="co" label="Country of Incorporation"
                            value={supplierDetails.countryOfIncorporation || ''}
                            onChange={e => setFormData({
                                ...formData,
                                supplierDetails: {
                                    ...supplierDetails,
                                    countryOfIncorporation: e.target.value,
                                    otherCountry: ''
                                }
                            })}
                        >
                            {countryOptions.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                            <MenuItem value="Other">Other (specify)</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField size="small" label="Contact Person Number"
                        fullWidth value={supplierDetails.landlineNumber || ''}
                        onChange={e => setFormData({
                            ...formData,
                            supplierDetails: { ...supplierDetails, landlineNumber: e.target.value }
                        })}
                        error={!isLandline}
                        helperText={!isLandline ? 'Numeric only' : ''}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField size="small" label="Work Location"
                        fullWidth value={supplierDetails.workLocation || ''}
                        onChange={e => setFormData({
                            ...formData,
                            supplierDetails: { ...supplierDetails, workLocation: e.target.value }
                        })}
                    />
                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                <Button variant="contained" disabled={!isFormValid} onClick={handleNext}>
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

            <Dialog
                open={openInvalid}
                onClose={() => setOpenInvalid(false)}
                TransitionComponent={Slide}
                TransitionProps={{ direction: 'up' }}
                PaperProps={{
                    sx: {
                        borderRadius: 4,
                        boxShadow: '0 8px 32px 0 #d32f2f33',
                        minWidth: 340,
                        background: 'rgba(255,250,250,0.99)'
                    }
                }}
            >
                <Box
                    sx={{
                        pt: 3,
                        pb: 1.5,
                        px: 4,
                        bgcolor: 'error.main',
                        display: 'flex',
                        alignItems: 'center',
                        borderTopLeftRadius: 4,
                        borderTopRightRadius: 4,
                        color: '#fff'
                    }}
                >
                    <ReportGmailerrorredIcon sx={{ mr: 1, fontSize: 32 }} />
                    <DialogTitle
                        sx={{
                            p: 0,
                            color: 'inherit',
                            fontWeight: 800,
                            fontSize: 20,
                            letterSpacing: 0.4,
                            bgcolor: 'transparent'
                        }}
                    >
                        Cannot Continue
                    </DialogTitle>
                </Box>

                <DialogContent dividers sx={{ px: 3, py: 2.5, background: 'rgba(253,232,232,0.13)' }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 2,
                            bgcolor: 'rgba(255,255,255,0.95)',
                            borderRadius: 3,
                            border: '1.5px solid #ffcdd2',
                            boxShadow: '0 2px 10px #d32f2f14'
                        }}
                    >
                        <Typography variant="subtitle2" sx={{ mb: 1, color: 'error.dark', fontWeight: 700 }}>
                            Please fix the following:
                        </Typography>
                        <List dense>
                            {invalidList.map((t, i) => (
                                <ListItem key={i}>
                                    <ListItemIcon sx={{ minWidth: 28 }}>
                                        <EditNoteIcon color="error" />
                                    </ListItemIcon>
                                    <ListItemText primary={t} />
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </DialogContent>
                <DialogActions sx={{ py: 2, px: 3 }}>
                    <Button
                        variant="contained"
                        onClick={() => setOpenInvalid(false)}
                        sx={{
                            borderRadius: 2,
                            fontWeight: 600,
                            minWidth: 110,
                            boxShadow: '0 2px 8px #d32f2f18'
                        }}
                        color="error"
                    >
                        OK
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};


const InfoField = ({ label, value }) => (
    <Box
        sx={{
            border: '1px solid',
            borderColor: 'grey.300',
            borderRadius: 1,
            backgroundColor: 'white',
            p: 1.5,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0px 1px 3px rgba(0,0,0,0.05)'
        }}
    >
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
            {value || '—'}
        </Typography>
    </Box>
);



const InfoDialog = ({ open, onClose }) => {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullScreen={fullScreen}
            TransitionComponent={Slide}
            TransitionProps={{ direction: 'up' }}
            PaperProps={{
                sx: {
                    width: { xs: '94vw', sm: 520 },
                    borderRadius: 4,
                    borderTop: '8px solid',
                    borderColor: 'primary.main',
                    boxShadow: '0 8px 32px 0 #1976d220',
                    px: { xs: 2, sm: 4 },
                    py: 2.5,
                    background: 'rgba(255,255,255,0.97)'
                }
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                <InfoOutlinedIcon color="primary" sx={{ mr: 1, fontSize: 30 }} />
                <DialogTitle
                    sx={{
                        p: 0,
                        fontWeight: 800,
                        fontSize: { xs: 18, sm: 22 },
                        letterSpacing: 0.2,
                        flexGrow: 1,
                        color: 'primary.main'
                    }}
                >
                    Supplier Details Guide
                </DialogTitle>
            </Box>

            <Box
                sx={{
                    height: 3,
                    width: '100%',
                    background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)',
                    mb: 2,
                    borderRadius: 3,
                    boxShadow: '0 1px 7px #2196f33c'
                }}
            />

            <DialogContent dividers sx={{ pb: 2.5, background: 'rgba(250,251,252,0.07)' }}>
                <Box component="ul" sx={{ pl: 0, m: 0, listStyle: 'none' }}>
                    <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
                        <AssignmentTurnedInIcon color="primary" sx={{ mt: '3px', mr: 1 }} />
                        <Typography variant="body2">
                            <b>Contractor Level:</b> Select <em>L1</em> or <em>L2</em> before filling anything else.
                        </Typography>
                    </Box>
                    <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
                        <CheckCircleOutlineIcon color="success" sx={{ mt: '3px', mr: 1 }} />
                        <Typography variant="body2">
                            <b>TIN validation:</b> Enter the 10-digit TIN then click <em>Validate</em>. Legal and contact fields will lock once confirmed.
                        </Typography>
                    </Box>
                    <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
                        <DialpadIcon color="action" sx={{ mt: '3px', mr: 1 }} />
                        <Typography variant="body2">
                            <b>Business Registration No.:</b> Must be <b>12 numeric digits</b>.
                        </Typography>
                    </Box>
                    <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
                        <PhoneAndroidIcon color="info" sx={{ mt: '3px', mr: 1 }} />
                        <Typography variant="body2">
                            Contact numbers should be digits only; include country code if applicable.
                        </Typography>
                    </Box>
                    <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                        <StarIcon sx={{ color: '#ff0000 ', mt: '3px', mr: 1 }} />
                        <Typography variant="body2">
                            All mandatory fields (<b>marked *</b>) must be correct to enable the <em>Next</em> button.
                        </Typography>
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions sx={{ py: 1 }}>
                <Button
                    variant="contained"
                    onClick={onClose}
                    fullWidth={fullScreen}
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
};

export default SupplierImporterStep;

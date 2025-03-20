import React from 'react';
import {
    Box,
    Typography,
    Grid,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    Tooltip,
    Autocomplete
} from '@mui/material';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import BusinessIcon from '@mui/icons-material/Business';
import MuiPhoneNumber from 'material-ui-phone-number';

// A small sample list of countries for demonstration purposes.
const countryOptions = [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "India",
    "Germany",
    "France",
    "Nigeria",
    "Kenya",
    "South Africa",
    "Uganda",
    "Tanzania"
];

// Map for phone input country codes based on registration selection.
// (Material UI Phone Number expects ISO country codes like 'us', 'ca', 'gb', 'ug', 'tz', etc.)
const countryPhoneMap = {
    "Uganda": "ug",
    "Tanzania": "tz"
};

const SupplierImporterStep = ({ formData, setFormData, onNext, onBack }) => {
    const { supplier } = formData;
    const isValid = supplier.businessReg.trim() !== '' && supplier.tin.trim() !== '';

    // Determine default country code for phone input:
    let defaultCountryCode = 'ug'; // 'ug' for Uganda
    if (supplier.country === "Tanzania") {
        defaultCountryCode = 'tz';
    } else if (supplier.country === "Other" && supplier.otherCountry) {
        // Optionally, map other country names to phone codes if available.
        defaultCountryCode = countryPhoneMap[supplier.otherCountry] || 'us';
    }

    return (
        <Box sx={{ p: 3 }}>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <BusinessIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 2: Supplier/Importer Details
                </Typography>
            </Box>

            <Box sx={{ height: '2px', width: '100%', background: 'linear-gradient(to right, #2196F3, #21CBF3)', mb: 2 }} />

            <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Business Registration Number"
                        fullWidth
                        value={supplier.businessReg}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplier: { ...supplier, businessReg: e.target.value }
                            })
                        }
                        error={supplier.businessReg.trim() === ''}
                        helperText={supplier.businessReg.trim() === '' ? 'Required' : ''}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label="TIN"
                        fullWidth
                        value={supplier.tin}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplier: { ...supplier, tin: e.target.value }
                            })
                        }
                        error={supplier.tin.trim() === ''}
                        helperText={supplier.tin.trim() === '' ? 'Required' : ''}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="country-label">
                            Country of Registration / Incorporation*
                        </InputLabel>
                        <Select
                            labelId="country-label"
                            label="Country of Registration / Incorporation*"
                            value={supplier.country}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    supplier: { ...supplier, country: e.target.value, otherCountry: '' }
                                })
                            }
                        >
                            <MenuItem value="Uganda">Uganda</MenuItem>
                            <MenuItem value="Tanzania">Tanzania</MenuItem>
                            <MenuItem value="Other">Other (Select from list)</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                {supplier.country === "Other" && (
                    <Grid item xs={12} sm={6}>
                        <Autocomplete
                            options={countryOptions}
                            value={supplier.otherCountry || ''}
                            onChange={(event, newValue) => {
                                setFormData({
                                    ...formData,
                                    supplier: { ...supplier, otherCountry: newValue }
                                });
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Select Country"
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>
                )}

                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Legal Name"
                        fullWidth
                        value={supplier.legalName}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplier: { ...supplier, legalName: e.target.value }
                            })
                        }
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Trading Name"
                        fullWidth
                        value={supplier.tradingName}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplier: { ...supplier, tradingName: e.target.value }
                            })
                        }
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                            Mobile Phone Number
                        </Typography>
                        <Tooltip title="Enter your mobile phone number" arrow>
                            <Box>
                                <MuiPhoneNumber
                                    defaultCountry={defaultCountryCode}
                                    regions={['africa', 'europe', 'asia', 'north-america', 'south-america']}
                                    value={supplier.mobile}
                                    onChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            supplier: { ...supplier, mobile: value }
                                        })
                                    }
                                    variant="outlined"
                                    fullWidth
                                />
                            </Box>
                        </Tooltip>
                    </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Landline Number"
                        fullWidth
                        value={supplier.landline}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplier: { ...supplier, landline: e.target.value }
                            })
                        }
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Email Address"
                        type="email"
                        fullWidth
                        value={supplier.email}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplier: { ...supplier, email: e.target.value }
                            })
                        }
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Work Location"
                        fullWidth
                        value={supplier.workLocation}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                supplier: { ...supplier, workLocation: e.target.value }
                            })
                        }
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                        <InputLabel id="supplier-level-label">Level</InputLabel>
                        <Select
                            labelId="supplier-level-label"
                            value={supplier.level}
                            label="Level"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    supplier: { ...supplier, level: e.target.value }
                                })
                            }
                        >
                            <MenuItem value="EACOP Ltd">EACOP Ltd</MenuItem>
                            <MenuItem value="Level 1 Contractor">Level 1 Contractor</MenuItem>
                            <MenuItem value="Level 2 Contractor">Level 2 Contractor</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" onClick={onNext} disabled={!isValid}>
                    Next
                </Button>
            </Box>
        </Box>
    );
};

export default SupplierImporterStep;


import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Divider,
  Paper,
  Chip,
  OutlinedInput,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  IconButton,
  alpha,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const CURRENCY_OPTIONS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'USD', label: 'USD ($)' },
  { value: 'TZS', label: 'TZS' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'EUR', label: 'EUR (€)' }
];
const MODE_OPTIONS = ['AIR', 'ROAD', 'RAIL', 'SEA'];
const DUTY_OPTIONS = [
  { label: 'Import Duty', value: 'IMPORT_DUTY' },
  { label: 'Excise Duty', value: 'EXCISE_DUTY' },
  { label: 'Value Added Tax', value: 'VAT' },
  { label: 'Withholding Tax 0%', value: 'WHT_0' },
  { label: 'Withholding Tax 5%', value: 'WHT_5' },
  { label: 'Withholding Tax 10%', value: 'WHT_10' },
  { label: 'Environmental Levy', value: 'ENVIRONMENT_LEVY' },
  { label: 'Infrastructure Levy', value: 'INFRASTRUCTURE_LEVY' }
];


const fmt = (n) => (n || n === 0 ? Number(n).toLocaleString('en-US') : '');
const sanitizeAmountInput = (raw = '') => {
  if (!raw) return '';
  // keep only digits and dots
  let value = raw.replace(/[^\d.]/g, '');

  // allow only a single decimal point
  const firstDotIndex = value.indexOf('.');
  if (firstDotIndex !== -1) {
    const before = value.slice(0, firstDotIndex + 1);
    const after = value.slice(firstDotIndex + 1).replace(/\./g, '');
    value = before + after;
  }

  return value;
};


const isValidVehicleRecord = (rec) => {
    if (!rec || String(rec.itemType || '').toUpperCase() !== 'VEHICLE') return false;
  
    const requiredKeys = [
      'registeredOwnerName',
      'vehicleMake',
      'vehicleEngineNumber',
      'vehicleChasisNumber',
      'manufactureYear',
      'currency',
      'modeOfImportation'
    ];
  
   
    if (requiredKeys.some((k) => !rec[k] || String(rec[k]).trim() === '')) return false;
  
    
    if (rec.dutiableInvoiceValue == null || Number.isNaN(Number(rec.dutiableInvoiceValue))) return false;
  
   
    if (!Array.isArray(rec.duties) || rec.duties.length === 0) return false;
  
    return true;
  };
  

export default function TransactionDetailsTemporaryImportFirstTime({
  formData,
  setFormData,
  onNext,
  onBack
}) {
  
  const td = formData?.transactionDetails || {};
  const hydratedRecord =
    (td.transactionItems || []).find((it) => (it?.itemType || '').toUpperCase() === 'VEHICLE') || null;

  const [startDate, setStartDate] = useState(td.transactionStartDate || '');
  const [endDate, setEndDate] = useState(td.transactionEndDate || '');
  const [description, setDescription] = useState(td.description || '');

  
  const [record, setRecord] = useState(hydratedRecord);

  
  const blankForm = {
    owner: '',
    make: '',
    engine: '',
    chassis: '',
    year: '',
    currency: '',
    invoiceValue: '',
    mode: '',
    duties: []
  };
  const [vehicleForm, setVehicleForm] = useState(blankForm);
  const [isEditing, setIsEditing] = useState(false);

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  
  const [infoOpen, setInfoOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [alert, setAlert] = useState({ open: false, message: '', severity: 'success' });

  
  const currentYear = new Date().getFullYear();
  const allowedYears = useMemo(
    () => Array.from({ length: 16 }, (_, i) => String(currentYear - i)),
    [currentYear]
  );

  
useEffect(() => {
    if (isValidVehicleRecord(hydratedRecord)) {
      setRecord(hydratedRecord);
    } else {
      
      setRecord(null);
    }
  }, [hydratedRecord]);
  

  
  const isDateWindowValid = useMemo(() => {
    if (!startDate || !endDate) return true; // optional window
    return new Date(endDate) >= new Date(startDate);
  }, [startDate, endDate]);

  const windowDays = useMemo(() => {
    if (!startDate || !endDate) return null;
    const ms = new Date(endDate).getTime() - new Date(startDate).getTime();
    if (Number.isNaN(ms) || ms < 0) return null;
    return Math.round(ms / (1000 * 60 * 60 * 24)) + 1;
  }, [startDate, endDate]);

  const isFormValid = () => {
    const errs = {};
    if (!vehicleForm.owner) errs.owner = 'Required';
    if (!vehicleForm.make) errs.make = 'Required';
    if (!vehicleForm.engine) errs.engine = 'Required';
    if (!vehicleForm.chassis) errs.chassis = 'Required';
    if (!vehicleForm.year) errs.year = 'Required';
    if (!vehicleForm.currency) errs.currency = 'Required';
    if (!vehicleForm.invoiceValue || isNaN(Number(vehicleForm.invoiceValue))) {
  errs.invoiceValue = 'Valid number required';
}

    if (!vehicleForm.mode) errs.mode = 'Required';
    if (vehicleForm.duties.length === 0) errs.duties = 'Select at least one';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const resetVehicleForm = () => {
    setVehicleForm(blankForm);
    setErrors({});
  };

  const beginAdd = () => {
    resetVehicleForm();
    setIsEditing(true);
  };

  const beginEdit = () => {
    if (!record) return;
    setVehicleForm({
      owner: record.registeredOwnerName || '',
      make: record.vehicleMake || '',
      engine: record.vehicleEngineNumber || '',
      chassis: record.vehicleChasisNumber || '',
      year: String(record.manufactureYear || ''),
      currency: record.currency || '',
      invoiceValue: String(record.dutiableInvoiceValue ?? ''),
      mode: record.modeOfImportation || '',
      duties: record.duties || []
    });
    setIsEditing(true);
  };
// keep dates/description synced into formData.transactionDetails as user edits
useEffect(() => {
  setFormData((prev) => {
    const prevTD = prev?.transactionDetails || {};
    // only update if something changed to avoid re-renders
    if (
      prevTD.transactionStartDate === (startDate || '') &&
      prevTD.transactionEndDate === (endDate || '') &&
      (prevTD.description ?? '') === (description ?? '')
    ) return prev;

    return {
      ...prev,
      transactionDetails: {
        ...prevTD,
        transactionStartDate: startDate || '',
        transactionEndDate: endDate || '',
        description: description || '',
      },
    };
  });
}, [startDate, endDate, description, setFormData]);

  const handleAddOrUpdate = async () => {
    if (!isFormValid()) return;

    setSaving(true);

    const newRec = {
      itemType: 'Vehicle',
     productType: 'GOODS',
      registeredOwnerName: vehicleForm.owner,
      vehicleMake: vehicleForm.make,
      vehicleEngineNumber: vehicleForm.engine,
      vehicleChasisNumber: vehicleForm.chassis,
      manufactureYear: vehicleForm.year,
      currency: vehicleForm.currency,
      dutiableInvoiceValue: Number(vehicleForm.invoiceValue),
      modeOfImportation: vehicleForm.mode,
      duties: vehicleForm.duties
    };

   
    const nextTD = {
      ...formData.transactionDetails,
      transactionStartDate: startDate || formData?.transactionDetails?.transactionStartDate || '',
      transactionEndDate: endDate || formData?.transactionDetails?.transactionEndDate || '',
      description: description,
      transactionItems: [newRec]
    };

    setTimeout(() => {
      setFormData({ ...formData, transactionDetails: nextTD });
      setRecord(newRec);
      setIsEditing(false);
      setSaving(false);
      setAlert({
        open: true,
        message: record ? 'Vehicle updated.' : 'Vehicle added.',
        severity: 'success'
      });
    }, 400); 
  };

  const removeRecord = () => {
    const nextTD = {
      ...formData.transactionDetails,
      transactionItems: []
    };
    setFormData({ ...formData, transactionDetails: nextTD });
    setRecord(null);
    setConfirmDeleteOpen(false);
    setAlert({ open: true, message: 'Vehicle removed.', severity: 'info' });
  };

  const handleNext = async () => {
    
    console.log('Request body (formData):', JSON.stringify(formData, null, 2));
    onNext();
  };

  const canProceed = !!record && isDateWindowValid;

 
  return (
    <Box sx={{ p: 2 }}>
    
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 1 }}>
        <DirectionsCarIcon color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 800, flexGrow: 1 }}>
          Transaction Details — Temporary Import (First-Time)
        </Typography>

        <Tooltip title="Reset dates & description">
          <span>
            <Button
              size="small"
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={() => {
                setStartDate('');
                setEndDate('');
                setDescription('');
              }}
            >
              Reset
            </Button>
          </span>
        </Tooltip>

        <Tooltip title="Help / Guidance">
          <Button
            size="small"
            variant="outlined"
            startIcon={<InfoOutlinedIcon />}
            onClick={() => setInfoOpen(true)}
          >
            Info
          </Button>
        </Tooltip>
      </Box>

      
      <Box
        sx={{
          height: 3,
          mb: 2,
          borderRadius: 2,
          background: 'linear-gradient(135deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)'
        }}
      />

      
      <Box sx={{ mb: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {startDate || endDate ? (
          <Chip
            size="small"
            variant="outlined"
            label={`Window: ${startDate || '—'} → ${endDate || '—'}`}
          />
        ) : null}
        <Chip
          size="small"
          color={record ? 'success' : 'default'}
          variant="outlined"
          label={`Items: ${record ? 1 : 0}`}
        />
        {typeof windowDays === 'number' && (
          <Chip
            size="small"
            variant="outlined"
            label={`${windowDays} day${windowDays === 1 ? '' : 's'}`}
          />
        )}
      </Box>

      {!isDateWindowValid && (
        <Alert
          severity="warning"
          icon={<WarningAmberIcon />}
          sx={{ mb: 1, borderLeft: '4px solid', borderColor: 'warning.main' }}
        >
          End date cannot be before start date.
        </Alert>
      )}

      
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 2,
          borderColor: (t) => alpha(t.palette.primary.main, 0.2),
          background: (t) => alpha(t.palette.primary.main, 0.03)
        }}
      >
        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={4}>
            <TextField
              size="small"
              label="Start Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              size="small"
              label="End Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              error={!isDateWindowValid}
              helperText={!isDateWindowValid ? 'End date cannot be before start date' : ' '}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              size="small"
              label="Description (optional)"
              multiline
              rows={2}
              fullWidth
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Grid>
        </Grid>
      </Paper>

     
      {(!record || isEditing) && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2,
            border: '1px dashed',
            borderColor: (t) => alpha(t.palette.primary.main, 0.35),
            background: (t) => alpha(t.palette.primary.main, 0.02)
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
            {isEditing ? 'Edit Vehicle Record' : 'Add Vehicle Record'}
          </Typography>

          <Grid container spacing={1.5}>
            {[
              { label: 'Registered Owner Name *', key: 'owner' },
              { label: 'Vehicle Make *', key: 'make' },
              { label: 'Engine Number *', key: 'engine' },
              { label: 'Chassis Number *', key: 'chassis' }
            ].map(({ label, key }) => (
              <Grid item xs={12} sm={6} md={3} key={key}>
                <TextField
                  size="small"
                  label={label}
                  fullWidth
                  value={vehicleForm[key]}
                  onChange={(e) => setVehicleForm((f) => ({ ...f, [key]: e.target.value }))}
                  error={!!errors[key]}
                  helperText={errors[key] || ' '}
                />
              </Grid>
            ))}

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small" error={!!errors.year}>
                <InputLabel>Year of Manufacture *</InputLabel>
                <Select
                  label="Year of Manufacture *"
                  value={vehicleForm.year}
                  onChange={(e) => setVehicleForm((f) => ({ ...f, year: e.target.value }))}
                >
                  {allowedYears.map((y) => (
                    <MenuItem key={y} value={y}>
                      {y}
                    </MenuItem>
                  ))}
                </Select>
                <Typography component="span" variant="caption" color="error">
                  {errors.year || ' '}
                </Typography>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small" error={!!errors.currency}>
                <InputLabel>Currency *</InputLabel>
                <Select
                  label="Currency *"
                  value={vehicleForm.currency}
                  onChange={(e) => setVehicleForm((f) => ({ ...f, currency: e.target.value }))}
                >
                  {CURRENCY_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
                <Typography component="span" variant="caption" color="error">
                  {errors.currency || ' '}
                </Typography>
              </FormControl>
            </Grid>

           <Grid item xs={12} sm={6} md={3}>
  <TextField
    size="small"
    label="Dutiable / Invoice Value *"
    fullWidth
    type="text"
    value={vehicleForm.invoiceValue}
    onChange={(e) =>
      setVehicleForm((f) => ({
        ...f,
        invoiceValue: sanitizeAmountInput(e.target.value),
      }))
    }
    InputProps={{
      inputMode: 'decimal',
      startAdornment: vehicleForm.currency ? (
        <InputAdornment position="start">{vehicleForm.currency}</InputAdornment>
      ) : undefined,
    }}
    error={!!errors.invoiceValue}
    helperText={errors.invoiceValue || ' '}
  />
</Grid>


            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small" error={!!errors.mode}>
                <InputLabel>Mode of Importation *</InputLabel>
                <Select
                  label="Mode of Importation *"
                  value={vehicleForm.mode}
                  onChange={(e) => setVehicleForm((f) => ({ ...f, mode: e.target.value }))}
                >
                  {MODE_OPTIONS.map((m) => (
                    <MenuItem key={m} value={m}>
                      {m}
                    </MenuItem>
                  ))}
                </Select>
                <Typography component="span" variant="caption" color="error">
                  {errors.mode || ' '}
                </Typography>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth size="small" error={!!errors.duties}>
                <InputLabel>Duty Categories *</InputLabel>
                <Select
                  multiple
                  input={<OutlinedInput label="Duty Categories *" />}
                  value={vehicleForm.duties}
                  onChange={(e) => {
                    const val = typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value;
                    setVehicleForm((f) => ({ ...f, duties: val }));
                  }}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((val) => {
                        const opt = DUTY_OPTIONS.find((d) => d.value === val);
                        return <Chip key={val} label={opt?.label || val} size="small" />;
                      })}
                    </Box>
                  )}
                >
                  {DUTY_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                <Typography component="span" variant="caption" color="error">
                  {errors.duties || ' '}
                </Typography>
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.25, mt: 2 }}>
            {isEditing && (
              <Button variant="text" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            )}
            <Button
              variant="contained"
              onClick={handleAddOrUpdate}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={18} color="inherit" /> : null}
              sx={{ minWidth: 140, fontWeight: 700, borderRadius: 2 }}
            >
              {isEditing ? 'Save Changes' : 'Add Vehicle'}
            </Button>
          </Box>
        </Paper>
      )}

     
      {record && !isEditing && (
        <Paper
          variant="outlined"
          sx={{
            mb: 2,
            borderRadius: 2,
            overflow: 'hidden',
            borderColor: (t) => alpha(t.palette.success.main, 0.25),
            background: (t) => alpha(t.palette.success.main, 0.02)
          }}
        >
          <TableContainer>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      bgcolor: 'primary.main',
                      color: '#fff',
                      fontWeight: 800
                    }
                  }}
                >
                  {[
                    'Owner',
                    'Make',
                    'Engine #',
                    'Chassis #',
                    'Year',
                    'Currency',
                    'Invoice Value',
                    'Mode',
                    'Duties',
                    'Actions'
                  ].map((h) => (
                    <TableCell key={h}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow hover>
                  <TableCell>{record.registeredOwnerName}</TableCell>
                  <TableCell>{record.vehicleMake}</TableCell>
                  <TableCell>{record.vehicleEngineNumber}</TableCell>
                  <TableCell>{record.vehicleChasisNumber}</TableCell>
                  <TableCell>{record.manufactureYear}</TableCell>
                  <TableCell>{record.currency}</TableCell>
                  <TableCell>{fmt(record.dutiableInvoiceValue)}</TableCell>
                  <TableCell>{record.modeOfImportation}</TableCell>
                  <TableCell>{(record.duties || []).join(', ')}</TableCell>
                  <TableCell>
                    <Tooltip title="Copy summary">
                      <IconButton
                        size="small"
                        onClick={async () => {
                          try {
                            const summary = `${record.registeredOwnerName} • ${record.vehicleMake} • ${record.vehicleEngineNumber} • ${record.vehicleChasisNumber} • ${record.manufactureYear} • ${record.currency} ${fmt(record.dutiableInvoiceValue)}`;
                            await navigator.clipboard.writeText(summary);
                            setAlert({ open: true, message: 'Copied.', severity: 'info' });
                          } catch {
                            setAlert({ open: true, message: 'Copy failed.', severity: 'error' });
                          }
                        }}
                      >
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={beginEdit}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="View">
                      <IconButton size="small" onClick={() => setViewOpen(true)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setConfirmDeleteOpen(true)}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

         
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1, gap: 1 }}>
            <Button variant="outlined" size="small" onClick={beginEdit}>
              Edit
            </Button>
            <Button variant="outlined" size="small" color="error" onClick={() => setConfirmDeleteOpen(true)}>
              Remove
            </Button>
          </Box>
        </Paper>
      )}

     
      {!record && !isEditing && (
        <Paper
          variant="outlined"
          sx={{
            py: 4,
            mb: 2,
            borderRadius: 2,
            borderStyle: 'dashed',
            borderColor: (t) => alpha(t.palette.primary.main, 0.35),
            textAlign: 'center',
            color: 'text.secondary'
          }}
        >
          <Typography variant="body2" sx={{ mb: 1 }}>
            No transaction items — please add one.
          </Typography>
          <Button variant="contained" onClick={beginAdd}>
            Add Vehicle
          </Button>
        </Paper>
      )}

     
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
        <Button variant="outlined" onClick={onBack}>
          Back
        </Button>
        <Tooltip
          title={!canProceed ? (!isDateWindowValid ? 'Fix date window' : 'Add a vehicle first') : ''}
        >
          <span>
            <Button variant="contained" disabled={!canProceed} onClick={handleNext}>
              Next
            </Button>
          </span>
        </Tooltip>
      </Box>

     
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} fullWidth maxWidth="md">
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
          <DirectionsCarIcon sx={{ color: 'primary.main', mr: 1 }} />
          <DialogTitle sx={{ p: 0, fontWeight: 800 }}>Vehicle Record Details</DialogTitle>
        </Box>
        <Box
          sx={{
            height: 3,
            width: '100%',
            background: 'linear-gradient(135deg, #1976D2 0%, #FFF9C4 100%)',
            mb: 2
          }}
        />
        <DialogContent dividers>
          <Grid container spacing={2}>
            {[
              ['Owner', record?.registeredOwnerName],
              ['Make', record?.vehicleMake],
              ['Engine #', record?.vehicleEngineNumber],
              ['Chassis #', record?.vehicleChasisNumber],
              ['Year', record?.manufactureYear],
              ['Currency', record?.currency],
              ['Invoice Value', fmt(record?.dutiableInvoiceValue)],
              ['Mode of Importation', record?.modeOfImportation],
              ['Duties', (record?.duties || []).join(', ')]
            ].map(([label, value]) => (
              <Grid item xs={12} sm={6} md={4} key={label}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  {label}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    backgroundColor: 'grey.100',
                    p: 1,
                    borderRadius: 1,
                    mt: 0.5
                  }}
                >
                  {value || '—'}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'grey.50' }}>
          <Button variant="contained" onClick={() => setViewOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

     
      <Dialog open={infoOpen} onClose={() => setInfoOpen(false)} maxWidth="md" fullWidth>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
          <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />
          <DialogTitle sx={{ p: 0, fontWeight: 800 }}>Temporary Import — First Time Guidance</DialogTitle>
        </Box>
        <Box
          sx={{
            height: 3,
            width: '100%',
            background: 'linear-gradient(135deg, #1976D2 0%, #FFF9C4 100%)',
            mb: 2
          }}
        />
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Provide complete and accurate vehicle details to avoid processing delays. Only one vehicle
            record is accepted for this step; you can edit or remove it before proceeding.
          </Typography>

          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
            1. Vehicle Information
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Enter <b>Registered Owner</b>, <b>Make</b>, <b>Engine</b>, <b>Chassis</b>, and <b>Year</b>.
          </Typography>

          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
            2. Financial Details
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Choose <b>Currency</b> and provide <b>Dutiable/Invoice Value</b> (numbers only). The amount
            will be shown with separators after saving.
          </Typography>

          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
            3. Import Details
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Select <b>Mode of Importation</b> and at least one <b>Duty Category</b>.
          </Typography>

          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
            4. Date Window
          </Typography>
          <Typography variant="body2">
            The <b>Start</b> and <b>End</b> dates (optional) define your temporary import window. The
            End date must not be earlier than the Start date.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'grey.50' }}>
          <Button variant="contained" onClick={() => setInfoOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

     
      <Dialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Remove Vehicle?</DialogTitle>
        <DialogContent dividers>
          Are you sure you want to remove this vehicle record? This action cannot be undone.
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'grey.50' }}>
          <Button onClick={() => setConfirmDeleteOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={removeRecord}>
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      
      <Snackbar
        open={alert.open}
        autoHideDuration={3500}
        onClose={() => setAlert((a) => ({ ...a, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={alert.severity}
          variant="filled"
          onClose={() => setAlert((a) => ({ ...a, open: false }))}
        >
          {alert.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

import React, { useState } from 'react';
import {
  Box, Typography, Grid, TextField, Button, MenuItem,
  Select, InputLabel, FormControl, Divider, Paper, Chip,
  OutlinedInput, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Tooltip, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Snackbar,
  Alert, IconButton
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';

const CURRENCY_OPTIONS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'USD', label: 'USD ($)' },
  { value: 'TZS', label: 'TzShs' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'EUR', label: 'EUR (€)' }
];
const MODE_OPTIONS = ['Air', 'Land', 'Rail', 'Sea'];
const DUTY_OPTIONS = [
  { label: 'Import Duty', value: 'IMPORT_DUTY' },
  { label: 'Excise Duty', value: 'EXCISE_DUTY' },
  { label: 'Value Added Tax', value: 'VAT' },
  { label: 'Withholding Tax 0%', value: 'WHT_0' },
  { label: 'Withholding Tax 5%', value: 'WHT_5' },
  { label: 'Withholding Tax 10%', value: 'WHT_10' },
  { label: 'Environmental Levy', value: 'ENVIRONMENT_LEVY' },
  { label: 'Infrastructure Levy', value: 'INFRASTRUCTURE_LEVY' }
];

/**
 *  STEP X – Temporary Import (Renewal)
 *  -----------------------------------
 *  • Exactly one vehicle per application.
 *  • Requires the Original Certificate Number.
 *  • itemType defaults to 'Vehicle'.
 */
export default function TransactionDetailsTemporaryImportRenewal({
  formData, setFormData, onNext, onBack
}) {

  /* ------------------------------------------------------------------ */
  /* Local state                                                         */
  /* ------------------------------------------------------------------ */
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate]   = useState('');
  const [description, setDescription] = useState('');
  const [originalCert, setOriginalCert] = useState('');

  const [infoOpen,  setInfoOpen]  = useState(false);
  const [record,    setRecord]    = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewOpen,  setViewOpen]  = useState(false);

  const blankForm = {
    owner: '', make: '', engine: '', chassis: '',
    year: '', currency: '', invoiceValue: '',
    mode: '', duties: []
  };
  const [vehicleForm, setVehicleForm] = useState(blankForm);
  const [errors, setErrors] = useState({});

  const [alert, setAlert] = useState({ open: false, message: '', severity: 'success' });

  /* years drop‑down (15 years back) */
  const currentYear  = new Date().getFullYear();
  const allowedYears = Array.from({ length: 16 }, (_, i) => currentYear - i);

  /* ------------------------------------------------------------------ */
  /* Helper functions                                                    */
  /* ------------------------------------------------------------------ */
  const checkVehicleForm = () => {
    const errs = {};
    if (!vehicleForm.owner   ) errs.owner   = 'Required';
    if (!vehicleForm.make    ) errs.make    = 'Required';
    if (!vehicleForm.engine  ) errs.engine  = 'Required';
    if (!vehicleForm.chassis ) errs.chassis = 'Required';
    if (!vehicleForm.year    ) errs.year    = 'Required';
    if (!vehicleForm.currency) errs.currency= 'Required';
    if (!vehicleForm.mode    ) errs.mode    = 'Required';
    if (vehicleForm.duties.length === 0) errs.duties = 'Select at least one';

    if (!vehicleForm.invoiceValue ||
        isNaN(Number(vehicleForm.invoiceValue))) {
      errs.invoiceValue = 'Valid number required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddOrUpdate = () => {
    if (!checkVehicleForm()) return;

    const newRec = {
      /* ---- backend‑ready payload ---- */
      itemType: 'Vehicle',
      entryNumber: vehicleForm.mode,
      registeredOwnerName: vehicleForm.owner,
      vehicleMake:          vehicleForm.make,
      vehicleEngineNumber:  vehicleForm.engine,
      vehicleChasisNumber:  vehicleForm.chassis,
      manufactureYear:      vehicleForm.year,
      currency:             vehicleForm.currency,
      dutiableInvoiceValue: Number(vehicleForm.invoiceValue),
      modeOfImportation:    vehicleForm.mode,
      duties:               vehicleForm.duties
    };

    setRecord(newRec);
    setIsEditing(false);

    setFormData({
      ...formData,
      transactionDetails: {
        ...formData.transactionDetails,
        originalCertificateNumber: originalCert,
        transactionStartDate:      startDate,
        transactionEndDate:        endDate,
        description,
        /* one vehicle only */
        transactionItems: [newRec]
      }
    });

    setAlert({
      open: true,
      message: isEditing ? 'Vehicle updated.' : 'Vehicle added.',
      severity: 'success'
    });

    /* reset field errors */
    setErrors({});
    if (!isEditing) setVehicleForm(blankForm);
  };

  const handleEdit = () => {
    setVehicleForm({
      owner:   record.registeredOwnerName,
      make:    record.vehicleMake,
      engine:  record.vehicleEngineNumber,
      chassis: record.vehicleChasisNumber,
      year:    record.manufactureYear,
      currency:    record.currency,
      invoiceValue: record.dutiableInvoiceValue.toString(),
      mode:    record.modeOfImportation,
      duties:  record.duties
    });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ------------------------------------------------------------------ */
  /* Can we proceed to next step?                                        */
  /* ------------------------------------------------------------------ */
  const canProceed =
    originalCert.trim() !== '' &&
    startDate !== '' &&
    endDate   !== '' &&
    record !== null;              // exactly one item

  const handleNext = () => {
    console.log('Renewal payload →', JSON.stringify(formData, null, 2));
    onNext();
  };

  /* ------------------------------------------------------------------ */
  /* RENDER                                                              */
  /* ------------------------------------------------------------------ */
  return (
    <Box sx={{ p: 2 }}>

      {/* Header bar ---------------------------------------------------- */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <DirectionsCarIcon color="primary" sx={{ mr: 1 }} />
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          Transaction Details – Temporary Import (Renewal)
        </Typography>
        <Tooltip title="Help / Instructions">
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
      <Box sx={{
        height: 2, mb: 2,
        background: 'linear-gradient(135deg,#2196f3 0%,#bbdefb 35%,#e3f2fd 100%)'
      }} />

      {/* Original Certificate banner ----------------------------------- */}
      <Paper
        elevation={2}
        sx={{
          p: 2, mb: 3,
          borderLeft: '5px solid',
          borderColor: 'secondary.main',
          bgcolor: 'grey.50'
        }}
      >
        <TextField
          required
          label="Original EACOP Transaction Certificate Number"
          fullWidth
          size="small"
          value={originalCert}
          onChange={e => setOriginalCert(e.target.value)}
        />
      </Paper>

      {/* Dates & description ------------------------------------------- */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField
            size="small" label="Start Date" type="date" fullWidth
            InputLabelProps={{ shrink: true }}
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            size="small" label="End Date" type="date" fullWidth
            InputLabelProps={{ shrink: true }}
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            size="small" label="Description (optional)" multiline rows={2} fullWidth
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </Grid>
      </Grid>

      <Divider sx={{ my: 2 }} />

      {/* Vehicle form -------------------------------------------------- */}
      {(!record || isEditing) && (
        <Paper elevation={3}
          sx={{ p: 3, mb: 3, borderLeft: '5px solid', borderColor: 'primary.main' }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            {isEditing ? 'Edit Vehicle Record' : 'Add Vehicle Record'}
          </Typography>

          <Grid container spacing={2}>
            {/* owner / make / engine / chassis */}
            {[
              { label: 'Registered Owner Name *', key: 'owner' },
              { label: 'Vehicle Make *',          key: 'make' },
              { label: 'Engine Number *',         key: 'engine' },
              { label: 'Chassis Number *',        key: 'chassis' }
            ].map(({ label, key }) => (
              <Grid item xs={12} sm={6} md={3} key={key}>
                <TextField
                  size="small" label={label} fullWidth
                  value={vehicleForm[key]}
                  onChange={e => setVehicleForm(f => ({ ...f, [key]: e.target.value }))}
                  error={!!errors[key]}
                  helperText={errors[key]}
                />
              </Grid>
            ))}

            {/* year */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small" error={!!errors.year}>
                <InputLabel>Year of Manufacture *</InputLabel>
                <Select
                  label="Year of Manufacture *"
                  value={vehicleForm.year}
                  onChange={e => setVehicleForm(f => ({ ...f, year: e.target.value }))}
                >
                  {allowedYears.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                </Select>
                {!!errors.year && (
                  <Typography color="error" variant="caption">{errors.year}</Typography>
                )}
              </FormControl>
            </Grid>

            {/* currency */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small" error={!!errors.currency}>
                <InputLabel>Currency *</InputLabel>
                <Select
                  label="Currency *"
                  value={vehicleForm.currency}
                  onChange={e => setVehicleForm(f => ({ ...f, currency: e.target.value }))}
                >
                  {CURRENCY_OPTIONS.map(o =>
                    <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                  )}
                </Select>
                {!!errors.currency && (
                  <Typography color="error" variant="caption">{errors.currency}</Typography>
                )}
              </FormControl>
            </Grid>

            {/* invoice value */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                size="small" label="Dutiable / Invoice Value *" fullWidth
                value={vehicleForm.invoiceValue}
                onChange={e => setVehicleForm(f => ({ ...f, invoiceValue: e.target.value }))}
                error={!!errors.invoiceValue}
                helperText={errors.invoiceValue}
              />
            </Grid>

            {/* mode */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small" error={!!errors.mode}>
                <InputLabel>Mode of Importation *</InputLabel>
                <Select
                  label="Mode of Importation *"
                  value={vehicleForm.mode}
                  onChange={e => setVehicleForm(f => ({ ...f, mode: e.target.value }))}
                >
                  {MODE_OPTIONS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                </Select>
                {!!errors.mode && (
                  <Typography color="error" variant="caption">{errors.mode}</Typography>
                )}
              </FormControl>
            </Grid>

            {/* duties */}
            <Grid item xs={12}>
              <FormControl fullWidth size="small" error={!!errors.duties}>
                <InputLabel>Duty Categories *</InputLabel>
                <Select
                  multiple
                  input={<OutlinedInput label="Duty Categories *" />}
                  value={vehicleForm.duties}
                  onChange={e => {
                    const val = typeof e.target.value === 'string'
                      ? e.target.value.split(',')
                      : e.target.value;
                    setVehicleForm(f => ({ ...f, duties: val }));
                  }}
                  renderValue={selected => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map(val => {
                        const opt = DUTY_OPTIONS.find(d => d.value === val);
                        return <Chip key={val} label={opt?.label || val} size="small" />;
                      })}
                    </Box>
                  )}
                >
                  {DUTY_OPTIONS.map(opt => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {!!errors.duties && (
                  <Typography color="error" variant="caption">{errors.duties}</Typography>
                )}
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
            <Button variant="contained" onClick={handleAddOrUpdate}>
              {isEditing ? 'Save Changes' : 'Add Vehicle'}
            </Button>
          </Box>
        </Paper>
      )}

      {/* vehicle table -------------------------------------------------- */}
      {record && !isEditing && (
        <Box>
          <TableContainer component={Paper} sx={{ mb: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {[
                    'Owner', 'Make', 'Engine #', 'Chassis #',
                    'Year', 'Currency', 'Invoice Value',
                    'Mode', 'Duties', 'Actions'
                  ].map(h =>
                    <TableCell key={h}
                      sx={{ bgcolor: 'primary.main', color: '#fff' }}
                    >
                      {h}
                    </TableCell>
                  )}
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
                  <TableCell>{record.dutiableInvoiceValue.toLocaleString()}</TableCell>
                  <TableCell>{record.modeOfImportation}</TableCell>
                  <TableCell>{(record.duties || []).join(', ')}</TableCell>
                  <TableCell>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={handleEdit}><EditIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="View">
                      <IconButton size="small" onClick={() => setViewOpen(true)}><VisibilityIcon /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {!record && (
        <Paper elevation={0} sx={{
          py: 4, mb: 2, border: '1px dashed',
          borderColor: 'primary.light', textAlign: 'center',
          color: 'text.secondary'
        }}>
          (No transaction items — please add one above.)
        </Paper>
      )}

      {/* Navigation buttons ------------------------------------------- */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
        <Button variant="outlined" onClick={onBack}>Back</Button>
        <Button variant="contained" disabled={!canProceed} onClick={handleNext}>Next</Button>
      </Box>

      {/* View dialog --------------------------------------------------- */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} fullWidth maxWidth="md">
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
          <DirectionsCarIcon sx={{ color: 'primary.main', mr: 1 }} />
          <DialogTitle sx={{ p: 0, fontWeight: 'bold' }}>
            Vehicle Record Details
          </DialogTitle>
        </Box>
        <Box sx={{
          height: 2, width: '100%',
          background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
        }} />
        <DialogContent dividers>
          <Grid container spacing={2}>
            {[
              ['Owner', record?.registeredOwnerName],
              ['Make', record?.vehicleMake],
              ['Engine #', record?.vehicleEngineNumber],
              ['Chassis #', record?.vehicleChasisNumber],
              ['Year', record?.manufactureYear],
              ['Currency', record?.currency],
              ['Invoice Value', record?.dutiableInvoiceValue?.toLocaleString()],
              ['Mode of Importation', record?.modeOfImportation],
              ['Duties', (record?.duties || []).join(', ')]
            ].map(([label, value]) => (
              <Grid item xs={12} sm={6} md={4} key={label}>
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                  {label}
                </Typography>
                <Typography variant="body2"
                  sx={{ fontWeight: 500, bgcolor: 'grey.100', p: 1, borderRadius: 1, mt: 0.5 }}>
                  {value || '—'}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'grey.50' }}>
          <Button variant="contained" onClick={() => setViewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Info dialog --------------------------------------------------- */}
      <Dialog open={infoOpen} onClose={() => setInfoOpen(false)} maxWidth="md" fullWidth>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
          <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />
          <DialogTitle sx={{ p: 0, fontWeight: 'bold' }}>
            Temporary Import – Renewal Guidance
          </DialogTitle>
        </Box>
        <Box sx={{
          height: 2, width: '100%',
          background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
        }} />
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Please supply the <strong>Original Certificate Number</strong>, revised
            <strong> Start</strong> and <strong>End Dates</strong>, plus updated
            vehicle information. Only one vehicle may be renewed per application.
          </Typography>
          {/* …expand with any extra rules your business team requires */}
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'grey.50' }}>
          <Button variant="contained" onClick={() => setInfoOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Alerts -------------------------------------------------------- */}
      <Snackbar
        open={alert.open}
        autoHideDuration={3000}
        onClose={() => setAlert(a => ({ ...a, open: false }))}
      >
        <Alert
          severity={alert.severity}
          onClose={() => setAlert(a => ({ ...a, open: false }))}
        >
          {alert.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

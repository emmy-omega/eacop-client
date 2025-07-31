/* TransactionDetailsImportationGoods.jsx */
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Grid, TextField, Button, Paper, Divider,
  MenuItem, Select, InputLabel, FormControl, Chip, OutlinedInput,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tooltip, Dialog, DialogTitle, DialogContent, DialogContentText,
  DialogActions, Snackbar, Alert, CircularProgress, Slide
} from '@mui/material';
import {
  LocalShipping as LocalShippingIcon, InfoOutlined as InfoIcon,
  Edit as EditIcon, Delete as DeleteIcon, Visibility as VisibilityIcon
} from '@mui/icons-material';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

/* ---------- constants ---------- */
const DUTY_DISPLAY = [
  'Value Added Tax', 'Excise duty', 'Withholding 0%',
  'Withholding 5%', 'Withholding 10%', 'Import duty',
  'Environmental levy', 'Infrastructure Levy'
];
const DUTY_CODE_MAP = {
  'Value Added Tax': 'VAT', 'Excise duty': 'EXCISE_DUTY',
  'Withholding 0%': 'WHT_0', 'Withholding 5%': 'WHT_5',
  'Withholding 10%': 'WHT_10', 'Import duty': 'IMPORT_DUTY',
  'Environmental levy': 'ENVIRONMENT_LEVY', 'Infrastructure Levy': 'INFRASTRUCTURE_LEVY'
};
const CURRENCY_OPTIONS = [
  { value: 'UGX', label: 'UGX' }, { value: 'USD', label: 'USD' }, { value: 'TZS', label: 'TzShs' }
];
const MODE_OPTIONS = ['SEA', 'AIR', 'ROAD', 'RAIL'];
const NUMERIC = /^\d+(\.\d+)?$/;
const DESC_LIMIT = 180;
const HS_REGEX = /^\d{8}$/;
const SlideTransition = (p) => <Slide {...p} direction="down" />;

export default function TransactionDetailsImportationGoods({ formData, setFormData, onNext, onBack }) {
  /* ---------- top‑level fields ---------- */
  const { transactionDetails = {} } = formData || {};
  const [startDate, setStartDate] = useState(transactionDetails.transactionStartDate || '');
  const [endDate, setEndDate]     = useState(transactionDetails.transactionEndDate   || '');
  const [descr, setDescr]         = useState(transactionDetails.description          || '');

  /* ---------- goods list + form ---------- */
  const [records, setRecords] = useState(transactionDetails.goodsRecords || []);
  const blank = {
    hsCode:'', hsDesc:'', measureUnit:'', mode:'', quantity:'', unitPrice:'', total:'',
    currency:'', duties:[], benefits:[], desc:''
  };
  const [form, setForm]   = useState(blank);
  const [editIx, setEditIx] = useState(-1);

  /* ---------- EFRIS lookup ---------- */
  const [lookLoading, setLookLoading] = useState(false);
  const [lookError,   setLookError]   = useState(false);

  /* ---------- dialogs / snackbar ---------- */
  const [infoOpen, setInfoOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [delOpen,  setDelOpen]  = useState(false);
  const [delIx,    setDelIx]    = useState(null);
  const [snack,    setSnack]    = useState({ open:false, msg:'', sev:'error' });

  /* ---------- derived ---------- */
  const totalCalc = useMemo(() => {
    const q = parseFloat(form.quantity), p = parseFloat(form.unitPrice);
    return !isNaN(q) && !isNaN(p) ? (q * p).toFixed(2) : '';
  }, [form.quantity, form.unitPrice]);

  const mainValid = !!startDate && !!endDate && descr.trim() && records.length;

  /* ---------- HS lookup ---------- */
  useEffect(() => {
    const code = form.hsCode.trim();
    if (HS_REGEX.test(code)) {
      setLookLoading(true);
      ApplicationsApis.getEfrisCodeDesc(code)
        .then(d => {
          const desc = d?.commodityCategoryName || d?.commodityDescription || d?.description || '';
          if (!desc) throw new Error('no desc'); // triggers catch
          setForm(f => ({ ...f, hsDesc: desc }));
          setLookError(false);
        })
        .catch(() => { setForm(f => ({ ...f, hsDesc:'' })); setLookError(true); })
        .finally(() => setLookLoading(false));
    } else { setLookError(false); setForm(f => ({ ...f, hsDesc:'' })); }
  }, [form.hsCode]);

  /* ---------- helpers ---------- */
  const toast      = (m,s='error') => setSnack({ open:true, msg:m, sev:s });
  const closeSnack = ()            => setSnack(o => ({ ...o, open:false }));

  const validate = () => {
    if (!HS_REGEX.test(form.hsCode))              return toast('HS code must be 8 digits');
    if (lookError)                                return toast('HS code not recognised');
    if (!form.measureUnit)                        return toast('Measure unit required');
    if (!form.mode)                               return toast('Select mode of importation');
    if (!form.quantity || !NUMERIC.test(form.quantity))  return toast('Quantity must be numeric');
    if (!form.unitPrice|| !NUMERIC.test(form.unitPrice)) return toast('Unit price must be numeric');
    if (!form.currency)                           return toast('Currency required');
    if (!form.duties.length)                      return toast('Select at least one duty');
    if (form.desc.length > DESC_LIMIT)            return toast(`Description ≤ ${DESC_LIMIT} chars`);
    return true;
  };

  /* ---------- CRUD ---------- */
  const saveRow = () => {
    if (validate() !== true) return;
    const benefits = form.duties.map(d => DUTY_CODE_MAP[d] ?? d);
    const row = { ...form, total: totalCalc, benefits };
    setRecords(prev => {
      const copy = [...prev];
      editIx === -1 ? copy.push(row) : (copy[editIx] = row);
      return copy;
    });
    setForm(blank); setEditIx(-1);
  };

  const confirmDelete = () => {
    setRecords(r => r.filter((_, i) => i !== delIx));
    setDelOpen(false); setDelIx(null);
  };

  /* ---------- payload builder ---------- */
  const mapToTransactionItems = () =>
    records.map((r,i) => ({
      instanceId: i,
      itemType: 'Product',
      productType: 'GOODS',
      description: r.desc || '',
      efrisCode: r.hsCode,
      hsCode: r.hsCode,
      codeDescription: r.hsDesc,
      measureUnit: r.measureUnit,
      currency: r.currency,
      unitPrice: +r.unitPrice,
      quantity: +r.quantity,
      amount: +r.total,
      customsDuty: 0,
      modeOfImportation: r.mode,
      benefits: r.benefits,
      benefitsBreakDown: r.benefits.map(b => ({ benefit:b, taxHead:b, amount:0 }))
    }));

  const proceed = () => {
    /* build final payload exactly as spec */
    const payload = {
      referenceNo: '',
      applicationPurpose: 'IMPORTATION_OF_GOODS',
      status: 'DRAFTED',
      verificationLevel: 'NONE',

      supplierDetails: formData.supplierDetails,
      clientDetails: formData.clientDetails,
      contractDetails: formData.contractDetails,

      transactionDetails: {
        description: descr,
        transactionStartDate: startDate,
        transactionEndDate: endDate,
        originalCertificateNumber: '',
        countryOfUsage: formData.transactionDetails?.countryOfUsage || '',
        countryOfPerformance: formData.transactionDetails?.countryOfPerformance || '',
        isFirstTimeImport: 'Y',
        transactionItems: mapToTransactionItems()
      },

      attachments: formData.attachments ?? [],
      remarks: []
    };

    /* keep payload on formData (or POST here) */
    setFormData({ ...formData, finalPayload: payload });
    onNext();
  };

  /* ---------------- render ---------------- */
  return (
    <>
      <Box sx={{ p:2 }}>
        {/* header */}
        <Box sx={{ display:'flex', alignItems:'center', mb:1 }}>
          <LocalShippingIcon sx={{ color:'primary.main', mr:1 }} />
          <Typography variant="h6" sx={{ fontWeight:'bold', flexGrow:1 }}>
            Step 5 – Importation of Goods
          </Typography>
          <Tooltip title="Help">
            <Button size="small" variant="outlined" startIcon={<InfoIcon />} onClick={() => setInfoOpen(true)}>
              Info
            </Button>
          </Tooltip>
        </Box>
        <Box sx={{ height:2, mb:2, background:'linear-gradient(135deg,#2196f3 0%,#bbdefb 35%,#e3f2fd 100%)' }} />

        {/* meta */}
        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={6}>
            <TextField size="small" label="Start Date" type="date" fullWidth
              InputLabelProps={{ shrink:true }} value={startDate}
              onChange={e => setStartDate(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField size="small" label="End Date" type="date" fullWidth
              InputLabelProps={{ shrink:true }} value={endDate}
              onChange={e => setEndDate(e.target.value)} />
          </Grid>
          <Grid item xs={12}>
            <TextField size="small" label="Description (tax‑exclusive)" fullWidth multiline rows={3}
              inputProps={{ maxLength:DESC_LIMIT }} value={descr}
              onChange={e => setDescr(e.target.value)}
              helperText={`${descr.length}/${DESC_LIMIT}`} />
          </Grid>
        </Grid>

        {/* form */}
        <Paper elevation={3} sx={{ mt:3, p:3, borderLeft:'5px solid', borderColor:'primary.main', borderRadius:2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight:700, mb:2 }}>
            {editIx === -1 ? 'Add Goods Record' : 'Edit Goods Record'}
          </Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={4} md={3}>
              <TextField size="small" label="HS Code *" fullWidth
                value={form.hsCode}
                onChange={e => setForm(f => ({ ...f, hsCode:e.target.value.trim() }))}
                error={lookError}
                helperText={lookLoading ? 'Looking up…' : lookError ? 'Not recognised' : '8‑digit code'}
                InputProps={{ endAdornment: lookLoading && <CircularProgress size={16} /> }} />
            </Grid>
            <Grid item xs={12} sm={8} md={5}>
              <TextField size="small" label="HS Description" fullWidth InputProps={{ readOnly:true }}
                value={form.hsDesc} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField size="small" label="Measure Unit *" fullWidth
                value={form.measureUnit}
                onChange={e => setForm(f => ({ ...f, measureUnit:e.target.value }))} />
            </Grid>
            <Grid item xs={12} sm={3} md={2}>
              <FormControl fullWidth size="small" required>
                <InputLabel id="mode">Mode</InputLabel>
                <Select labelId="mode" value={form.mode} label="Mode"
                  onChange={e => setForm(f => ({ ...f, mode:e.target.value }))}>
                  {MODE_OPTIONS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField size="small" label="Quantity *" type="number" fullWidth
                value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity:e.target.value }))} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField size="small" label="Unit Price *" type="number" fullWidth
                value={form.unitPrice} onChange={e => setForm(f => ({ ...f, unitPrice:e.target.value }))} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField size="small" label="Total" fullWidth readOnly value={totalCalc} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <FormControl fullWidth size="small" required>
                <InputLabel id="cur">Currency</InputLabel>
                <Select labelId="cur" value={form.currency} label="Currency"
                  onChange={e => setForm(f => ({ ...f, currency:e.target.value }))}>
                  {CURRENCY_OPTIONS.map(c => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth size="small" required>
                <InputLabel id="duty">Duty on Goods</InputLabel>
                <Select labelId="duty" multiple input={<OutlinedInput label="Duty on Goods" />}
                  value={form.duties}
                  onChange={e => {
                    const v = typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value;
                    setForm(f => ({ ...f, duties:v }));
                  }}
                  renderValue={sel => (
                    <Box sx={{ display:'flex', flexWrap:'wrap', gap:0.5 }}>
                      {sel.map(d => <Chip key={d} label={d} size="small" />)}
                    </Box>
                  )}>
                  {DUTY_DISPLAY.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField size="small" label="Item Description (optional)" fullWidth multiline rows={2}
                inputProps={{ maxLength:DESC_LIMIT }}
                value={form.desc} onChange={e => setForm(f => ({ ...f, desc:e.target.value }))}
                helperText={`${form.desc.length}/${DESC_LIMIT}`} />
            </Grid>
          </Grid>

          <Divider sx={{ my:2 }} />
          <Box sx={{ display:'flex', justifyContent:'flex-end' }}>
            <Button variant="contained" onClick={saveRow}
              startIcon={editIx !== -1 && <EditIcon fontSize="small" />}>
              {editIx === -1 ? 'Add Goods' : 'Save Changes'}
            </Button>
          </Box>
        </Paper>

        {/* table */}
        {records.length ? (
          <TableContainer component={Paper} sx={{ my:3 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {['#','HS Desc','HS Code','Measure','Qty','Unit Price','Total','Currency',
                    'Mode','Benefits','Actions']
                    .map(h => <TableCell key={h} sx={{ bgcolor:'primary.main', color:'#fff', p:1 }}>{h}</TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {records.map((r,i) => (
                  <TableRow key={i} hover>
                    <TableCell>{i+1}</TableCell>
                    <TableCell>{r.hsDesc || '—'}</TableCell>
                    <TableCell>{r.hsCode}</TableCell>
                    <TableCell>{r.measureUnit}</TableCell>
                    <TableCell>{r.quantity}</TableCell>
                    <TableCell>{r.unitPrice}</TableCell>
                    <TableCell>{r.total}</TableCell>
                    <TableCell>{r.currency}</TableCell>
                    <TableCell>{r.mode}</TableCell>
                    <TableCell>{r.benefits.join(', ')}</TableCell>
                    <TableCell>
                      <Button size="small" variant="outlined" sx={{ mr:0.6 }}
                        onClick={() => { setViewItem(r); setViewOpen(true); }}>
                        <VisibilityIcon fontSize="small" />
                      </Button>
                      <Button size="small" variant="outlined" sx={{ mr:0.6 }}
                        onClick={() => { setForm(r); setEditIx(i); }}>
                        <EditIcon fontSize="small" />
                      </Button>
                      <Button size="small" variant="outlined" color="error"
                        onClick={() => { setDelIx(i); setDelOpen(true); }}>
                        <DeleteIcon fontSize="small" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Paper elevation={0} sx={{
            my:3, py:4, textAlign:'center', fontStyle:'italic',
            border:'1px dashed', borderColor:'primary.light', color:'text.secondary'
          }}>
            (No goods records – please add one above.)
          </Paper>
        )}

        {/* nav */}
        <Box sx={{ display:'flex', justifyContent:'space-between' }}>
          <Button variant="outlined" onClick={onBack}>Back</Button>
          <Button variant="contained" disabled={!mainValid} onClick={proceed}>Next</Button>
        </Box>
      </Box>

      {/* delete dialog */}
      <Dialog open={delOpen} onClose={() => setDelOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent><DialogContentText>Delete this goods record?</DialogContentText></DialogContent>
        <DialogActions>
          <Button onClick={() => setDelOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={confirmDelete}>Delete</Button>
        </DialogActions>
      </Dialog>

      {/* view dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} fullWidth maxWidth="sm"
        TransitionComponent={Slide} TransitionProps={{ direction:'up' }}>
        <DialogTitle sx={{ fontWeight:700 }}>Goods Record Details</DialogTitle>
        <DialogContent dividers>
          {viewItem && Object.entries(viewItem).map(([k,v]) => (
            <Box key={k} sx={{ display:'flex', py:1 }}>
              <Typography sx={{ minWidth:160, fontWeight:600 }}>{k}</Typography>
              <Typography>{Array.isArray(v) ? v.join(', ') : v || '—'}</Typography>
            </Box>
          ))}
        </DialogContent>
        <DialogActions><Button variant="contained" onClick={() => setViewOpen(false)}>Close</Button></DialogActions>
      </Dialog>

      {/* info dialog */}
      <Dialog open={infoOpen} onClose={() => setInfoOpen(false)} fullWidth maxWidth="md"
        TransitionComponent={Slide} TransitionProps={{ direction:'up' }} PaperProps={{ sx:{ borderRadius:4 }}}>
        <Box sx={{ display:'flex', alignItems:'center', mt:2, px:3 }}>
          <InfoIcon sx={{ color:'primary.main', mr:1 }} />
          <DialogTitle sx={{ p:0, fontWeight:800, fontSize:{ xs:18, sm:22 }, color:'primary.main' }}>
            Importation of Goods – Guide
          </DialogTitle>
        </Box>
        <Box sx={{ height:3, mx:2, mb:2, background:'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)', borderRadius:2 }} />
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb:2 }}>Each line represents one goods type.</Typography>
          <ul style={{ paddingLeft:20 }}>
            <li>HS code → 8 digits; description auto‑fills if valid.</li>
            <li>Provide a measure unit (e.g., PCS, KG).</li>
            <li>Mode of importation: Sea / Air / Road / Rail.</li>
            <li>Multiple duties allowed.</li>   
            <li>Total auto‑calculates (Qty × Unit Price).</li>
          </ul>
        </DialogContent>
        <DialogActions sx={{ bgcolor:'grey.50' }}>
          <Button variant="contained" onClick={() => setInfoOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* snackbar */}
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={closeSnack}
        TransitionComponent={SlideTransition} anchorOrigin={{ vertical:'top', horizontal:'center' }}>
        <Alert onClose={closeSnack} severity={snack.sev} variant="filled"
          sx={{ fontWeight:600, boxShadow:2 }}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

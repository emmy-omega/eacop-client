// src/modules/applications/pages/application-stepper-components/ClientCustomerStep.jsx
import React, { useEffect, useMemo, useState, useCallback } from 'react';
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
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  IconButton,
  Stack
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

import GroupIcon from '@mui/icons-material/Group';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VerifiedIcon from '@mui/icons-material/Verified';
import PendingOutlinedIcon from '@mui/icons-material/PendingOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EditNoteIcon from '@mui/icons-material/EditNote';

import { Slide } from '@mui/material';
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

const labelMap = {
  clientTIN: 'Client TIN',
  clientLegalName: 'Client Legal Name',
  clientEmailAddress: 'Client Email',
  phoneNumber: 'Phone Number'
};

const PURPOSES_REQUIRE_REFERENCE = new Set([
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
  'LOCAL_SUPPLY_PAYMENT_AMENDMENT'
]);

const ClientCustomerStep = ({ formData, setFormData, onNext, onBack }) => {
  const theme = useTheme();
  const supplierLevel = formData.supplierDetails?.applicantLevel || '';
  const client = formData.clientDetails ?? {};

  // ---- Amendment mode detection ----
  const isAmendment = PURPOSES_REQUIRE_REFERENCE.has(formData?.applicationPurpose);
  const hasValidatedRef = !!formData?.transactionDetails?.originalCertificateNumber; // set in SupplierImporterStep when ref validated
  const amendmentActive = isAmendment && hasValidatedRef;

  const [tinValidated, setTinValidated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ open: false, msg: '', sev: 'error' });
  const [openInfo, setOpenInfo] = useState(false);
  const [lockedFromRef, setLockedFromRef] = useState(amendmentActive); // lock by default in amendment

  // ===== initialize per supplier level =====
  useEffect(() => {
    if (amendmentActive) {
      // In amendment mode do NOT override clientDetails with L1/L2 presets.
      // Values are already injected by SupplierImporterStep.prefillFromReferenceData(...)
      // Mark validated to let user proceed without extra steps.
      setTinValidated(true);
      setLockedFromRef(true);
      return;
    }

    // Normal behavior (non-amendment)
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supplierLevel, amendmentActive]);

  // ===== handlers =====
  const handleDigitsKeyDown = (e) => {
    const allowed =
      ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key) ||
      (e.ctrlKey && ['a', 'A', 'c', 'C', 'v', 'V', 'x', 'X'].includes(e.key));
    if (!allowed && !/^\d$/.test(e.key)) e.preventDefault();
  };

  const setClient = useCallback(
    (patch) => setFormData((prev) => ({ ...prev, clientDetails: { ...(prev.clientDetails || {}), ...patch } })),
    [setFormData]
  );

  const handleValidateTin = useCallback(async () => {
    if (lockedFromRef) return; // ignore validate when locked from reference
    const tin = client.clientTIN?.trim();
    if (!tinRegex.test(tin)) {
      setAlert({ open: true, sev: 'warning', msg: 'Enter a valid 10-digit TIN.' });
      setTinValidated(false);
      return;
    }
    setLoading(true);
    try {
      const res = await TinValidateApi.getTinDetails(tin);
      if (res?.registrationStatus === 'ACTIVE') {
        setClient({
          clientTIN: res.tin,
          clientLegalName: res.taxpayerName,
          clientEmailAddress: res.taxpayerEmail,
          phoneNumber: res.mobileNumber ?? ''
        });
        setTinValidated(true);
        setAlert({ open: true, sev: 'success', msg: 'TIN validated successfully.' });
      } else {
        setAlert({ open: true, sev: 'error', msg: res?.message || 'TIN not valid or inactive.' });
        setTinValidated(false);
      }
    } catch (err) {
      console.error(err);
      setAlert({ open: true, sev: 'error', msg: 'TIN lookup failed.' });
      setTinValidated(false);
    }
    setLoading(false);
  }, [client.clientTIN, setClient, lockedFromRef]);

  // auto-validate when we reach 10 digits and details are not yet populated (only non-amendment L2)
  useEffect(() => {
    if (amendmentActive) return;
    if (supplierLevel !== 'L2') return;
    const tin = client.clientTIN?.trim() || '';
    if (tinRegex.test(tin) && !tinValidated) {
      const t = setTimeout(() => handleValidateTin(), 350); // small debounce
      return () => clearTimeout(t);
    }
  }, [client.clientTIN, tinValidated, handleValidateTin, supplierLevel, amendmentActive]);

  const phoneOk = client.phoneNumber === '' || numericRegex.test(client.phoneNumber);
  const canProceed = amendmentActive ? true : (supplierLevel === 'L1' ? true : tinValidated);

  // ===== UI bits =====
  const statusChip = useMemo(() => {
    if (amendmentActive && lockedFromRef) {
      return (
        <Chip
          icon={<LockOutlinedIcon />}
          label="From Reference"
          color="info"
          size="small"
          variant="outlined"
          sx={{ fontWeight: 700 }}
        />
      );
    }
    if (supplierLevel === 'L1') {
      return (
        <Chip
          icon={<LockOutlinedIcon />}
          label="Auto-filled (L1)"
          color="info"
          size="small"
          variant="outlined"
          sx={{ fontWeight: 700 }}
        />
      );
    }
    if (tinValidated) {
      return (
        <Chip
          icon={<VerifiedIcon />}
          label="Validated"
          color="success"
          size="small"
          variant="outlined"
          sx={{ fontWeight: 700 }}
        />
      );
    }
    return (
      <Chip
        icon={<PendingOutlinedIcon />}
        label="Not validated"
        color="warning"
        size="small"
        variant="outlined"
        sx={{ fontWeight: 700 }}
      />
    );
  }, [supplierLevel, tinValidated, amendmentActive, lockedFromRef]);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <GroupIcon sx={{ color: 'primary.main' }} />
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main', letterSpacing: 0.2 }}>
          Step 3 · Client / Applicant Details
        </Typography>
        <Box flexGrow={1} />
        {statusChip}
        <Tooltip title="Page Instructions">
          <Button variant="outlined" size="small" startIcon={<InfoOutlinedIcon />} onClick={() => setOpenInfo(true)}>
            Info
          </Button>
        </Tooltip>
        {amendmentActive && (
          <Tooltip title={lockedFromRef ? 'Allow editing of client fields' : 'Restore values from reference and lock'}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<EditNoteIcon />}
              onClick={() => {
                if (lockedFromRef) {
                  setLockedFromRef(false);
                } else {
                  // restore to reference snapshot sitting in formData (already there)
                  // nothing to do if user hasn’t changed—keep as-is; just re-lock
                  setLockedFromRef(true);
                }
              }}
              sx={{ ml: 1 }}
            >
              {lockedFromRef ? 'Edit' : 'Re-lock'}
            </Button>
          </Tooltip>
        )}
      </Stack>
      <Box
        sx={{
          height: 3,
          mb: 2,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.3)}, ${alpha(
            theme.palette.info.main,
            0.3
          )})`
        }}
      />

      {/* Amendment: read-only preview of client from reference */}
      {amendmentActive && lockedFromRef && (
        <PreviewBlock heading="Client Details (From Reference)" details={client} />
      )}

      {/* L1: read-only preview (non-amendment) */}
      {!amendmentActive && supplierLevel === 'L1' && (
        <PreviewBlock heading="Client Details (Auto-Filled for L1)" details={client} />
      )}

      {/* L2 or Amendment (unlocked): entry + validate */}
      {((!amendmentActive && supplierLevel === 'L2') || (amendmentActive && !lockedFromRef)) && (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={7} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                size="small"
                label="Client TIN *"
                fullWidth
                value={client.clientTIN || ''}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setClient({ clientTIN: value });
                  setTinValidated(false);
                }}
                onKeyDown={handleDigitsKeyDown}
                inputProps={{ inputMode: 'numeric', maxLength: 10 }}
                helperText="10-digit TIN"
              />
              <Tooltip title="Validate TIN against URA">
                <span>
                  <Button
                    variant="outlined"
                    onClick={handleValidateTin}
                    disabled={loading || !tinRegex.test(client.clientTIN || '')}
                    sx={{ minWidth: 120 }}
                  >
                    {loading ? <CircularProgress size={20} sx={{ color: 'primary.main' }} /> : 'Validate'}
                  </Button>
                </span>
              </Tooltip>
              {!!client.clientTIN && (
                <Tooltip title="Clear TIN">
                  <IconButton
                    onClick={() => {
                      setClient({
                        clientTIN: '',
                        clientLegalName: '',
                        clientEmailAddress: '',
                        phoneNumber: ''
                      });
                      setTinValidated(false);
                    }}
                  >
                    <RestartAltIcon />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </Grid>

          {tinValidated && (
            <Grid item xs={12}>
              <PreviewBlock
                heading="Validated Client Details"
                details={{
                  clientTIN: client.clientTIN,
                  clientLegalName: client.clientLegalName,
                  clientEmailAddress: client.clientEmailAddress,
                  phoneNumber: client.phoneNumber || '—'
                }}
              />
            </Grid>
          )}
        </Grid>
      )}

      {/* Actions */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          mt: 3,
          pt: 1,
          borderTop: `1px dashed ${alpha(theme.palette.primary.main, 0.2)}`
        }}
      >
        <Button variant="outlined" onClick={onBack}>
          Back
        </Button>
        <Tooltip title={!canProceed ? 'Validate TIN and/or fix field errors' : ''}>
          <span>
            <Button
              variant="contained"
              disabled={!canProceed}
              onClick={onNext}
              startIcon={canProceed ? <CheckCircleRoundedIcon /> : <ErrorOutlineRoundedIcon />}
            >
              Next
            </Button>
          </span>
        </Tooltip>
      </Box>

      <Divider sx={{ my: 2, height: 3, background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)' }} />

      {/* Info dialog */}
      <InfoDialog open={openInfo} onClose={() => setOpenInfo(false)} />

      {/* Snackbar */}
      <Snackbar
        open={alert.open}
        autoHideDuration={3000}
        onClose={() => setAlert((a) => ({ ...a, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={alert.sev} onClose={() => setAlert((a) => ({ ...a, open: false }))} variant="filled">
          {alert.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

const PreviewBlock = ({ heading, details }) => {
  const theme = useTheme();
  const rows = Object.entries(details || {});

  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value ?? '');
    } catch (_) {
      /* noop */
    }
  };

  const labelMap = {
    clientTIN: 'Client TIN',
    clientLegalName: 'Client Legal Name',
    clientEmailAddress: 'Client Email',
    phoneNumber: 'Phone Number'
  };

  return (
    <Box
      sx={{
        borderRadius: 2,
        p: 2,
        mb: 2,
        border: `1px solid ${alpha(theme.palette.info.main, 0.35)}`,
        background: alpha(theme.palette.info.light, 0.12),
        boxShadow: `0 4px 16px ${alpha('#000', 0.06)}`
      }}
    >
      {heading && (
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1, color: 'primary.main', letterSpacing: 0.2 }}>
          {heading}
        </Typography>
      )}
      <Grid container spacing={1.25}>
        {rows.map(([k, v]) => (
          <Grid key={k} item xs={12} sm={6} md={4}>
            <Box
              sx={{
                p: 1,
                borderRadius: 1.5,
                border: `1px dashed ${alpha(theme.palette.primary.main, 0.25)}`,
                bgcolor: alpha(theme.palette.primary.main, 0.03)
              }}
            >
              <Stack direction="row" alignItems="center" spacing={0.5} justifyContent="space-between">
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  {labelMap[k] || k}
                </Typography>
                {!!v && (
                  <Tooltip title="Copy">
                    <IconButton size="small" onClick={() => copy(String(v))}>
                      <ContentCopyIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
              <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.25, wordBreak: 'break-word' }}>
                {v || '—'}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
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
        minWidth: { xs: '90vw', sm: 460 },
        background: 'rgba(255,255,255,0.98)'
      }
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, mt: 2, px: 3 }}>
      <InfoOutlinedIcon sx={{ mr: 1, color: 'primary.main', fontSize: 28 }} />
      <DialogTitle
        id="client-info-title"
        sx={{ p: 0, fontWeight: 800, fontSize: { xs: 18, sm: 21 }, color: 'primary.main', letterSpacing: 0.2 }}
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
      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 700, color: 'primary.dark' }}>
        Amendment Mode
      </Typography>
      <List dense>
        <ListItem>
          <ListItemIcon>
            <LockOutlinedIcon color="info" />
          </ListItemIcon>
          <ListItemText
            primary="Client details are pre-filled from your original reference. They are locked by default but you can enable editing if changes are needed."
            primaryTypographyProps={{ fontSize: 15 }}
          />
        </ListItem>
      </List>

      <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 700, color: 'primary.dark' }}>
        For Applicant Level “L2”
      </Typography>
      <List dense>
        <ListItem>
          <ListItemIcon>
            <AssignmentIndIcon sx={{ color: '#1976d2' }} />
          </ListItemIcon>
        </ListItem>
        <ListItem>
          <ListItemIcon>
            <CheckCircleRoundedIcon color="success" />
          </ListItemIcon>
          <ListItemText
            primary="Enter client’s TIN and click Validate (or wait for auto-validation) to auto-fill client information when editing is enabled."
            primaryTypographyProps={{ fontSize: 15 }}
          />
        </ListItem>
        <ListItem>
          <ListItemIcon>
            <PhoneAndroidIcon color="success" />
          </ListItemIcon>
          <ListItemText
            primary="Phone number is returned from URA records after validation."
            primaryTypographyProps={{ fontSize: 15 }}
          />
        </ListItem>
      </List>
    </DialogContent>

    <DialogActions sx={{ py: 1, px: 1, bgcolor: 'grey.50', borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }}>
      <Button
        variant="contained"
        onClick={onClose}
        sx={{ borderRadius: 1, fontWeight: 700, fontSize: 16, boxShadow: '0 2px 8px #1976d218' }}
      >
        Close
      </Button>
    </DialogActions>
  </Dialog>
);

export default ClientCustomerStep;

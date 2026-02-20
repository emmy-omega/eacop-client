
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  useTheme,
  useMediaQuery,
  Paper,
  Stack,
  Radio,
  alpha
} from '@mui/material';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import DescriptionIcon from '@mui/icons-material/Description';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditNoteIcon from '@mui/icons-material/EditNote';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsCarFilledOutlinedIcon from '@mui/icons-material/DirectionsCarFilledOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';

const isVehiclePurpose = (val) =>
  val === 'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME' ||
  val === 'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL';

const options = [
  {
    value: 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME',
    label: 'Local Supplies — First Time',
    subtitle:
      'Apply for your first EACOP Transaction Certificate for local supplies. You’ll complete all steps and attach required documents.',
    Icon: CheckCircleOutlineIcon
  },
  {
    value: 'LOCAL_SUPPLY_PAYMENT_AMENDMENT',
    label: 'Local Supplies — Amendment',
    subtitle:
      'You already hold a certificate (or have a pending one) and need updates: adjust figures, items, or upload missing attachments.',
    Icon: EditNoteIcon
  }
  // ,
  // {
  //   value: 'IMPORTATION_OF_GOODS',
  //   label: 'Importation of Goods',
  //   subtitle:
  //     'For equipment/materials imported for EACOP. Customs/shipping documents are required; ensure entries are accurate and complete.',
  //   Icon: LocalShippingIcon
  // },
  // {
  //   value: 'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
  //   label: 'Temporary Importation of Motor Vehicles — First Time',
  //   subtitle:
  //     'Bringing a vehicle for EACOP activities on a first-time temporary basis. Provide ownership/registration documents and validity details.',
  //   Icon: DirectionsCarFilledOutlinedIcon
  // },
  // {
  //   value: 'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
  //   label: 'Temporary Importation of Motor Vehicles — Renewal',
  //   subtitle:
  //     'Renew a previous temporary import permit for a vehicle used for EACOP. Quote prior permit/reference and fulfill renewal criteria.',
  //   Icon: AutorenewIcon
  // }
];


function OptionCard({ value, label, subtitle, Icon, selected, onSelect }) {
  const theme = useTheme();
  const handleClick = () => onSelect(value);

  return (
    <Paper
      role="radio"
      aria-checked={selected}
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(value)}
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 2,
        cursor: 'pointer',
        borderColor: selected ? theme.palette.primary.main : 'divider',
        background: selected ? alpha(theme.palette.primary.main, 0.04) : theme.palette.background.paper,
        transition: 'border-color .2s ease, box-shadow .2s ease, background .2s ease',
        '&:hover': {
          borderColor: theme.palette.primary.main,
          boxShadow: '0 8px 24px rgba(25,118,210,0.10)'
        }
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Box
          sx={{
            p: 1,
            borderRadius: 1.5,
            bgcolor: alpha(theme.palette.primary.main, 0.10),
            color: theme.palette.primary.main,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0
          }}
          aria-hidden
        >
          <Icon fontSize="small" />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            {label}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {subtitle}
          </Typography>
        </Box>
        <Radio
          checked={selected}
          value={value}
          onChange={() => onSelect(value)}
          inputProps={{ 'aria-label': label }}
          sx={{ p: 0.5, alignSelf: 'center' }}
        />
      </Stack>
    </Paper>
  );
}

const ApplicationPurposeStep = ({ formData, setFormData, onNext }) => {
  const theme = useTheme();
  const downSm = useMediaQuery(theme.breakpoints.down('sm'));
  const [openInfo, setOpenInfo] = useState(false);

  const selected = formData.applicationPurpose || '';
  const isValid = Boolean(selected);

  const hasMeaningfulItems =
    Array.isArray(formData?.transactionDetails?.transactionItems) &&
    formData.transactionDetails.transactionItems.filter(
      (it) => it && (it.description || it.amount || it.quantity || it.vehicleMake || it.vehicleChasisNumber)
    ).length > 0;

  const applyPurpose = useCallback(
    (purpose) => {
      const nextType = isVehiclePurpose(purpose) ? 'Vehicle' : 'Product';

      setFormData((prev) => {
        const prevItems = prev?.transactionDetails?.transactionItems || [];
        const first = prevItems[0] || {};
        const replacedFirst = { ...first, itemType: nextType };

        return {
          ...prev,
          applicationPurpose: purpose,
          transactionDetails: {
            ...prev.transactionDetails,
            transactionItems: [replacedFirst, ...prevItems.slice(1)]
          }
        };
      });
    },
    [setFormData]
  );

  const handlePurposeChange = (next) => {
    if (!selected || selected === next) {
      applyPurpose(next);
      return;
    }
   
    if (hasMeaningfulItems) {
      const ok = window.confirm(
        'Changing the purpose may affect item entry requirements (Vehicle vs Product). Continue?'
      );
      if (!ok) return;
    }
    applyPurpose(next);
  };

 
  useEffect(() => {
    const handler = (e) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < options.length) {
        handlePurposeChange(options[idx].value);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
   
  }, [handlePurposeChange, options]);

  return (
    <Box sx={{ p: 3 }}>
     
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <DescriptionIcon sx={{ color: 'primary.main', mr: 1 }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Step 1 · Purpose of the Application
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Tooltip title="Click for more information">
          <Button size="small" variant="outlined" startIcon={<InfoOutlinedIcon />} onClick={() => setOpenInfo(true)}>
            Info
          </Button>
        </Tooltip>
      </Box>

     
      <Box
        sx={{
          height: 2,
          width: '100%',
          background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)',
          mb: 2,
          borderRadius: 2
        }}
      />

     
      {/* <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={{
          mb: 2,
          p: 1,
          borderRadius: 2,
          bgcolor: alpha(theme.palette.info.main, 0.06),
          border: `1px dashed ${alpha(theme.palette.info.main, 0.35)}`
        }}
      >
        <InfoOutlinedIcon color="info" fontSize="small" />
        <Typography variant="body2">
          Choose carefully. <b>You won’t be able to change the purpose after Step 2.</b>
        </Typography>
      </Stack> */}

      
      <Box
        sx={{
          display: 'grid',
          gap: 1,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }
        }}
      >
        {options.map((o) => (
          <OptionCard
            key={o.value}
            value={o.value}
            label={o.label}
            subtitle={o.subtitle}
            Icon={o.Icon}
            selected={selected === o.value}
            onSelect={handlePurposeChange}
          />
        ))}
      </Box>

      
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <Button variant="contained" disabled={!isValid} onClick={onNext}>
          Next
        </Button>
      </Box>

      <Divider
        sx={{
          my: 2,
          height: 3,
          background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
          borderRadius: 2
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
          width: { xs: '90vw', sm: 560 },
          borderTop: '8px solid',
          borderColor: 'primary.main',
          px: { xs: 1, sm: 2 },
          py: 1,
          borderRadius: 3
        }
      }}
      aria-labelledby="purpose-title"
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <InfoOutlinedIcon color="primary" sx={{ mr: 1 }} />
        <DialogTitle
          id="purpose-title"
          sx={{ p: 0, fontWeight: 700, fontSize: { xs: 18, sm: 20 }, flexGrow: 1 }}
        >
          Purpose of Application
        </DialogTitle>
      </Box>

      <Box
        sx={{
          height: 2,
          width: '100%',
          background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)',
          mb: 2,
          borderRadius: 2
        }}
      />

      <DialogContent dividers>
        <Typography variant="body2" paragraph>
          Select the purpose that matches your situation. <b>You won’t be able to change it after Step 2</b>.
          Each choice shapes the forms and documents you’ll be asked to provide.
        </Typography>

        <List dense disablePadding>
          <ListItem sx={{ mb: 1, alignItems: 'flex-start' }}>
            <ListItemIcon sx={{ minWidth: 34, mt: 0.3 }}>
              <CheckCircleOutlineIcon color="success" />
            </ListItemIcon>
            <ListItemText
              primary={<Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Local Supplies — First Time</Typography>}
              secondary={
                <Typography variant="body2">
                  Choose this if you’ve <b>never obtained</b> an EACOP certificate for local supplies. You’ll complete all steps and attach all mandatory documents.
                </Typography>
              }
            />
          </ListItem>

          <ListItem sx={{ mb: 1, alignItems: 'flex-start' }}>
            <ListItemIcon sx={{ minWidth: 34, mt: 0.3 }}>
              <EditNoteIcon color="action" />
            </ListItemIcon>
            <ListItemText
              primary={<Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Local Supplies — Amendment</Typography>}
              secondary={
                <Typography variant="body2">
                  Select this when you <b>already hold</b> a certificate (or have a pending one) and need to correct entries or documents.
                </Typography>
              }
            />
          </ListItem>

          <ListItem sx={{ mb: 1, alignItems: 'flex-start' }}>
            <ListItemIcon sx={{ minWidth: 34, mt: 0.3 }}>
              <LocalShippingIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={<Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Importation of Goods</Typography>}
              secondary={
                <Typography variant="body2">
                  For equipment/materials imported for EACOP. Submit the required customs/shipping documentation and ensure accuracy.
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
                  First-time temporary entry for vehicles used in EACOP. Provide registration, ownership, and validity details.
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
                  Renew an existing temporary import permit. Quote the previous reference and ensure all renewal criteria are met.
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

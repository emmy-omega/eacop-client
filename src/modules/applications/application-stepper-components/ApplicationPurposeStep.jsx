import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  alpha,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Radio,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import DescriptionIcon from '@mui/icons-material/Description';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditNoteIcon from '@mui/icons-material/EditNote';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsCarFilledOutlinedIcon from '@mui/icons-material/DirectionsCarFilledOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

const PURPOSES = Object.freeze({
  LOCAL_SUPPLY_PAYMENT_FIRST_TIME: 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME',
  LOCAL_SUPPLY_PAYMENT_AMENDMENT: 'LOCAL_SUPPLY_PAYMENT_AMENDMENT',
  IMPORTATION_OF_GOODS: 'IMPORTATION_OF_GOODS',
  TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME:
    'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
  TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL:
    'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL'
});

const isVehiclePurpose = (value) =>
  value === PURPOSES.TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME ||
  value === PURPOSES.TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL;

const APPLICATION_PURPOSE_OPTIONS = Object.freeze([
  {
    value: PURPOSES.LOCAL_SUPPLY_PAYMENT_FIRST_TIME,
    label: 'Local Supplies — First Time',
    subtitle:
      'Apply for your first EACOP Transaction Certificate for local supplies. Complete all required steps and upload supporting documents.',
    Icon: CheckCircleOutlineIcon
  },
  {
    value: PURPOSES.LOCAL_SUPPLY_PAYMENT_AMENDMENT,
    label: 'Local Supplies — Amendment',
    subtitle:
      'Update an existing or pending certificate by correcting figures, items, or attachments.',
    Icon: EditNoteIcon
  }

  /**
   * Keep these disabled until the back-end and downstream forms are ready.
   * The information dialog still explains them for user awareness.
   */
  // {
  //   value: PURPOSES.IMPORTATION_OF_GOODS,
  //   label: 'Importation of Goods',
  //   subtitle:
  //     'For equipment/materials imported for EACOP. Customs and shipping documents are required.',
  //   Icon: LocalShippingIcon
  // },
  // {
  //   value: PURPOSES.TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME,
  //   label: 'Temporary Importation of Motor Vehicles — First Time',
  //   subtitle:
  //     'First-time temporary vehicle entry for EACOP activities. Registration and ownership details are required.',
  //   Icon: DirectionsCarFilledOutlinedIcon
  // },
  // {
  //   value: PURPOSES.TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL,
  //   label: 'Temporary Importation of Motor Vehicles — Renewal',
  //   subtitle:
  //     'Renew a previous temporary vehicle import permit. Prior permit details are required.',
  //   Icon: AutorenewIcon
  // }
]);

const PURPOSE_HELP_ITEMS = Object.freeze([
  {
    label: 'Local Supplies — First Time',
    description:
      'Choose this if you have never obtained an EACOP certificate for local supplies. You will complete all steps and attach mandatory documents.',
    Icon: CheckCircleOutlineIcon,
    color: 'success'
  },
  {
    label: 'Local Supplies — Amendment',
    description:
      'Choose this if you already hold a certificate, or have a pending one, and need to correct entries, figures, items, or documents.',
    Icon: EditNoteIcon,
    color: 'action'
  },
  // {
  //   label: 'Importation of Goods',
  //   description:
  //     'For EACOP equipment or materials imported into Uganda. Customs and shipping documentation should be accurate and complete.',
  //   Icon: LocalShippingIcon,
  //   color: 'primary'
  // },
  // {
  //   label: 'Temporary Importation of Motor Vehicles — First Time',
  //   description:
  //     'For first-time temporary entry of vehicles used in EACOP activities. Registration, ownership, and validity details are required.',
  //   Icon: DirectionsCarFilledOutlinedIcon,
  //   color: 'secondary'
  // },
  // {
  //   label: 'Temporary Importation of Motor Vehicles — Renewal',
  //   description:
  //     'For renewal of an existing temporary import permit. Quote the previous reference and confirm renewal eligibility.',
  //   Icon: AutorenewIcon,
  //   color: 'success'
  // }
]);

const getMeaningfulTransactionItems = (formData) => {
  const items = formData?.transactionDetails?.transactionItems;

  if (!Array.isArray(items)) {
    return [];
  }

  return items.filter((item) => {
    if (!item || typeof item !== 'object') {
      return false;
    }

    return Boolean(
      item.description ||
        item.amount ||
        item.quantity ||
        item.vehicleMake ||
        item.vehicleChasisNumber ||
        item.vehicleChassisNumber ||
        item.vehicleRegistrationNumber
    );
  });
};

const OptionCard = memo(function OptionCard({
  value,
  label,
  subtitle,
  Icon,
  selected,
  onSelect
}) {
  const theme = useTheme();

  const handleClick = useCallback(() => {
    onSelect(value);
  }, [onSelect, value]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSelect(value);
      }
    },
    [onSelect, value]
  );

  return (
    <Paper
      role="radio"
      aria-checked={selected}
      aria-label={label}
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      variant="outlined"
      sx={{
        p: 1.75,
        borderRadius: 2.5,
        cursor: 'pointer',
        minHeight: 118,
        borderColor: selected ? theme.palette.primary.main : alpha(theme.palette.divider, 0.9),
        bgcolor: selected
          ? alpha(theme.palette.primary.main, 0.055)
          : theme.palette.background.paper,
        boxShadow: selected ? `0 0 0 3px ${alpha(theme.palette.primary.main, 0.08)}` : 'none',
        transition: theme.transitions.create(['border-color', 'box-shadow', 'background-color'], {
          duration: theme.transitions.duration.short
        }),
        '&:hover': {
          borderColor: theme.palette.primary.main,
          bgcolor: alpha(theme.palette.primary.main, 0.035)
        },
        '&:focus-visible': {
          outline: `3px solid ${alpha(theme.palette.primary.main, 0.28)}`,
          outlineOffset: 2
        }
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Box
          sx={{
            p: 1,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: theme.palette.primary.main,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0
          }}
          aria-hidden="true"
        >
          <Icon fontSize="small" />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 800,
              color: 'text.primary',
              lineHeight: 1.25
            }}
          >
            {label}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 0.5,
              lineHeight: 1.55
            }}
          >
            {subtitle}
          </Typography>
        </Box>

        <Radio
          checked={selected}
          value={value}
          onChange={handleClick}
          inputProps={{ 'aria-label': label }}
          sx={{ p: 0.5, alignSelf: 'center', flexShrink: 0 }}
        />
      </Stack>
    </Paper>
  );
});

function PurposeChangeConfirmDialog({
  open,
  currentPurposeLabel,
  nextPurposeLabel,
  onCancel,
  onConfirm
}) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      fullScreen={fullScreen}
      aria-labelledby="purpose-change-confirm-title"
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          border: { xs: 'none', sm: `1px solid ${alpha(theme.palette.warning.main, 0.25)}` }
        }
      }}
    >
      <DialogTitle
        id="purpose-change-confirm-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          pb: 1,
          fontWeight: 800
        }}
      >
        <WarningAmberRoundedIcon color="warning" />
        Confirm purpose change
      </DialogTitle>

      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
          You are changing the purpose from{' '}
          <Typography component="span" variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>
            {currentPurposeLabel || 'the current purpose'}
          </Typography>{' '}
          to{' '}
          <Typography component="span" variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>
            {nextPurposeLabel || 'the selected purpose'}
          </Typography>
          .
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.7 }}>
          Existing transaction entries may have different validation requirements after this change.
          Review the transaction details before submitting.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button type="button" onClick={onCancel} color="inherit">
          Keep current purpose
        </Button>
        <Button type="button" onClick={onConfirm} variant="contained" color="warning">
          Change purpose
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function InfoDialog({ open, onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="sm"
      fullWidth
      aria-labelledby="purpose-info-title"
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          border: { xs: 'none', sm: `1px solid ${alpha(theme.palette.primary.main, 0.18)}` },
          overflow: 'hidden'
        }
      }}
    >
      <DialogTitle
        id="purpose-info-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          fontWeight: 800,
          pb: 1.25
        }}
      >
        <InfoOutlinedIcon color="primary" />
        Purpose of Application
      </DialogTitle>

      <Box
        sx={{
          height: 3,
          width: '100%',
          bgcolor: 'primary.main'
        }}
      />

      <DialogContent dividers sx={{ px: { xs: 2, sm: 3 } }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.7 }}>
          Select the purpose that matches the application you want to submit. Your choice
          determines the form sections, validations, and supporting documents required.
        </Typography>

        <List dense disablePadding>
          {PURPOSE_HELP_ITEMS.map(({ label, description, Icon, color }) => (
            <ListItem
              key={label}
              disableGutters
              sx={{
                alignItems: 'flex-start',
                py: 1.1,
                borderBottom: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
                '&:last-of-type': {
                  borderBottom: 0
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, mt: 0.25 }}>
                <Icon color={color} fontSize="small" />
              </ListItemIcon>

              <ListItemText
                primary={label}
                secondary={description}
                primaryTypographyProps={{
                  variant: 'subtitle2',
                  fontWeight: 800,
                  color: 'text.primary'
                }}
                secondaryTypographyProps={{
                  variant: 'body2',
                  color: 'text.secondary',
                  lineHeight: 1.6,
                  mt: 0.25
                }}
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button type="button" variant="contained" onClick={onClose} fullWidth={fullScreen}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ApplicationPurposeStep({ formData = {}, setFormData, onNext }) {
  const theme = useTheme();
  const [openInfo, setOpenInfo] = useState(false);
  const [pendingPurpose, setPendingPurpose] = useState('');

  const selectedPurpose = formData?.applicationPurpose || '';

  const selectedPurposeLabel = useMemo(() => {
    return (
      APPLICATION_PURPOSE_OPTIONS.find((item) => item.value === selectedPurpose)?.label || ''
    );
  }, [selectedPurpose]);

  const pendingPurposeLabel = useMemo(() => {
    return (
      APPLICATION_PURPOSE_OPTIONS.find((item) => item.value === pendingPurpose)?.label || ''
    );
  }, [pendingPurpose]);

  const hasMeaningfulItems = useMemo(() => {
    return getMeaningfulTransactionItems(formData).length > 0;
  }, [formData]);

  const isValid = Boolean(selectedPurpose);

  const applyPurpose = useCallback(
    (purpose) => {
      const nextItemType = isVehiclePurpose(purpose) ? 'Vehicle' : 'Product';

      setFormData((previous) => {
        const safePrevious = previous || {};
        const previousTransactionDetails = safePrevious.transactionDetails || {};
        const previousItems = Array.isArray(previousTransactionDetails.transactionItems)
          ? previousTransactionDetails.transactionItems
          : [];

        const firstItem = previousItems[0] || {};
        const updatedFirstItem = {
          ...firstItem,
          itemType: nextItemType
        };

        return {
          ...safePrevious,
          applicationPurpose: purpose,
          transactionDetails: {
            ...previousTransactionDetails,
            transactionItems: [updatedFirstItem, ...previousItems.slice(1)]
          }
        };
      });
    },
    [setFormData]
  );

  const handlePurposeChange = useCallback(
    (nextPurpose) => {
      if (!nextPurpose || selectedPurpose === nextPurpose) {
        return;
      }

      if (selectedPurpose && hasMeaningfulItems) {
        setPendingPurpose(nextPurpose);
        return;
      }

      applyPurpose(nextPurpose);
    },
    [applyPurpose, hasMeaningfulItems, selectedPurpose]
  );

  const handlePurposeGridKeyDown = useCallback(
    (event) => {
      const numericShortcut = Number(event.key);

      if (!Number.isInteger(numericShortcut)) {
        return;
      }

      const option = APPLICATION_PURPOSE_OPTIONS[numericShortcut - 1];

      if (!option) {
        return;
      }

      event.preventDefault();
      handlePurposeChange(option.value);
    },
    [handlePurposeChange]
  );

  const handleConfirmPurposeChange = useCallback(() => {
    if (pendingPurpose) {
      applyPurpose(pendingPurpose);
    }

    setPendingPurpose('');
  }, [applyPurpose, pendingPurpose]);

  const handleCancelPurposeChange = useCallback(() => {
    setPendingPurpose('');
  }, []);

  const handleNext = useCallback(() => {
    if (isValid && typeof onNext === 'function') {
      onNext();
    }
  }, [isValid, onNext]);

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        bgcolor: theme.palette.background.paper
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 1.5 }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              color: 'primary.main',
              bgcolor: alpha(theme.palette.primary.main, 0.09)
            }}
          >
            <DescriptionIcon fontSize="small" />
          </Box>

          <Box>
            <Typography
              variant="overline"
              sx={{
                color: 'text.secondary',
                fontWeight: 800,
                lineHeight: 1
              }}
            >
              Step 1
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 900,
                color: 'text.primary',
                lineHeight: 1.25
              }}
            >
              Purpose of the Application
            </Typography>
          </Box>
        </Stack>

        <Tooltip title="View guidance for each application purpose" arrow>
          <Button
            type="button"
            size="small"
            variant="outlined"
            startIcon={<InfoOutlinedIcon />}
            onClick={() => setOpenInfo(true)}
            sx={{
              borderRadius: 2,
              fontWeight: 800
            }}
          >
            Info
          </Button>
        </Tooltip>
      </Stack>

      <Divider
        sx={{
          mb: 2,
          borderColor: alpha(theme.palette.primary.main, 0.18)
        }}
      />

      <Box
        role="radiogroup"
        aria-label="Select application purpose"
        onKeyDown={handlePurposeGridKeyDown}
        sx={{
          display: 'grid',
          gap: 1.25,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))'
          }
        }}
      >
        {APPLICATION_PURPOSE_OPTIONS.map((option) => (
          <OptionCard
            key={option.value}
            value={option.value}
            label={option.label}
            subtitle={option.subtitle}
            Icon={option.Icon}
            selected={selectedPurpose === option.value}
            onSelect={handlePurposeChange}
          />
        ))}
      </Box>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        sx={{
          mt: 2.5,
          pt: 2,
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.8)}`
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            lineHeight: 1.5,
            maxWidth: 620
          }}
        >
          Select one purpose to continue.
        </Typography>

        <Button
          type="button"
          variant="contained"
          disabled={!isValid}
          onClick={handleNext}
          sx={{
            borderRadius: 2,
            fontWeight: 900,
            minWidth: 120
          }}
        >
          Next
        </Button>
      </Stack>

      <InfoDialog open={openInfo} onClose={() => setOpenInfo(false)} />

      <PurposeChangeConfirmDialog
        open={Boolean(pendingPurpose)}
        currentPurposeLabel={selectedPurposeLabel}
        nextPurposeLabel={pendingPurposeLabel}
        onCancel={handleCancelPurposeChange}
        onConfirm={handleConfirmPurposeChange}
      />
    </Box>
  );
}

export default ApplicationPurposeStep;
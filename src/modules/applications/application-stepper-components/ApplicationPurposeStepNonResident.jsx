import React, { memo, useCallback, useId, useMemo } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  FormControl,
  FormHelperText,
  Radio,
  RadioGroup,
  Stack,
  Tooltip,
  Typography,
  useTheme
} from '@mui/material';
import { alpha } from '@mui/material/styles';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';

const COLORS = {
  navy: '#061B3A',
  blue: '#0F559F',
  blueDark: '#083D7A',
  gold: '#FFD400',
  ink: '#142238',
  muted: '#5D6B7C',
  line: '#D8E2F0',
  surface: '#FFFFFF',
  softBlue: '#F4F8FD',
  softGold: '#FFF9DA'
};

const PURPOSE_OPTIONS = [
  {
    value: 'Local Supplies - First Time',
    label: 'Local Supplies and Payments - First Time',
    shortLabel: 'First Time',
    icon: <BusinessOutlinedIcon />,
    description: 'Apply for local supplies and payments for the first time.',
    helper:
      'Use this when the non-resident supplier has not previously submitted this EACOP local supplies application.'
  },
  {
    value: 'Local Supplies - Amendment',
    label: 'Local Supplies and Payments - Amendment',
    shortLabel: 'Amendment',
    icon: <EditNoteOutlinedIcon />,
    description: 'Amend your local supplies and payments application.',
    helper:
      'Use this when you need to correct, update, or resubmit an eligible previous application.'
  }
];

function ApplicationPurposeStepNonResident({ formData = {}, setFormData, onNext }) {
  const theme = useTheme();
  const titleId = useId();
  const helperId = useId();

  const selectedPurpose = formData?.purpose || '';
  const isValid = Boolean(selectedPurpose);

  const selectedPurposeLabel = useMemo(() => {
    return PURPOSE_OPTIONS.find((option) => option.value === selectedPurpose)?.label || '';
  }, [selectedPurpose]);

  const handlePurposeChange = useCallback(
    (event) => {
      const nextPurpose = event.target.value;

      setFormData((current) => ({
        ...(current || {}),
        purpose: nextPurpose
      }));
    },
    [setFormData]
  );

  const handleSelectPurpose = useCallback(
    (nextPurpose) => {
      setFormData((current) => ({
        ...(current || {}),
        purpose: nextPurpose
      }));
    },
    [setFormData]
  );

  const handleNext = useCallback(() => {
    if (!isValid) return;
    onNext?.();
  }, [isValid, onNext]);

  return (
    <Box
      sx={{
        p: {
          xs: 2,
          sm: 3
        }
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 44,
              height: 44,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2.5,
              color: COLORS.blue,
              backgroundColor: alpha(COLORS.blue, 0.08),
              border: `1px solid ${alpha(COLORS.blue, 0.18)}`
            }}
          >
            <DescriptionOutlinedIcon />
          </Box>

          <Box>
            <Typography
              id={titleId}
              variant="h5"
              sx={{
                color: COLORS.navy,
                fontWeight: 900,
                lineHeight: 1.2,
                letterSpacing: -0.25
              }}
            >
              Step 1: Purpose of the Application
            </Typography>

            <Typography
              sx={{
                mt: 0.4,
                color: COLORS.muted,
                fontSize: 14,
                lineHeight: 1.55
              }}
            >
              Select the applicable purpose for a non-resident supplier without a TIN.
            </Typography>
          </Box>
        </Stack>

        <Chip
          size="small"
          icon={<VerifiedUserOutlinedIcon />}
          label="Non-resident supplier"
          sx={{
            borderRadius: 2,
            color: COLORS.blueDark,
            backgroundColor: alpha(COLORS.blue, 0.08),
            border: `1px solid ${alpha(COLORS.blue, 0.18)}`,
            fontWeight: 800
          }}
        />
      </Stack>

      <Box
        sx={{
          width: 72,
          height: 4,
          borderRadius: 999,
          mb: 2.5,
          backgroundColor: COLORS.gold
        }}
      />

      <Alert
        severity="info"
        icon={<InfoOutlinedIcon />}
        sx={{
          mb: 2.5,
          borderRadius: 2.5,
          color: COLORS.blueDark,
          backgroundColor: alpha(COLORS.blue, 0.065),
          border: `1px solid ${alpha(COLORS.blue, 0.16)}`,
          '& .MuiAlert-icon': {
            color: COLORS.blue
          },
          '& .MuiAlert-message': {
            width: '100%'
          }
        }}
      >
        <Typography
          sx={{
            fontSize: 14,
            lineHeight: 1.65,
            fontWeight: 650
          }}
        >
          As this application is for a non-resident supplier without a TIN, only
          Local Supplies and Payments purposes are available.
        </Typography>

        <Typography
          sx={{
            mt: 0.75,
            fontSize: 13.5,
            lineHeight: 1.6,
            color: COLORS.muted
          }}
        >
          Resident suppliers should use the resident supplier application option.
        </Typography>
      </Alert>

      <FormControl
        component="fieldset"
        fullWidth
        required
        aria-labelledby={titleId}
        aria-describedby={helperId}
      >
        <Typography
          component="legend"
          sx={{
            mb: 1.25,
            color: COLORS.ink,
            fontWeight: 900,
            fontSize: 14.5
          }}
        >
          Select Purpose
        </Typography>

        <RadioGroup
          name="purpose"
          value={selectedPurpose}
          onChange={handlePurposeChange}
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: '1fr 1fr'
            },
            gap: 1.5
          }}
        >
          {PURPOSE_OPTIONS.map((option) => {
            const selected = selectedPurpose === option.value;

            return (
              <PurposeOptionCard
                key={option.value}
                option={option}
                selected={selected}
                onSelect={handleSelectPurpose}
                theme={theme}
              />
            );
          })}
        </RadioGroup>

        <FormHelperText
          id={helperId}
          sx={{
            mt: 1.25,
            mx: 0,
            color: selectedPurpose ? COLORS.muted : theme.palette.text.secondary,
            fontWeight: 600
          }}
        >
          {selectedPurpose
            ? `Selected: ${selectedPurposeLabel}`
            : 'Choose one application purpose to continue.'}
        </FormHelperText>
      </FormControl>

      <Box
        sx={{
          mt: 3,
          pt: 2,
          borderTop: `1px solid ${COLORS.line}`,
          display: 'flex',
          justifyContent: 'flex-end'
        }}
      >
        <Button
          variant="contained"
          onClick={handleNext}
          disabled={!isValid}
          endIcon={<ArrowForwardRoundedIcon />}
          sx={{
            minWidth: 120,
            minHeight: 44,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 900,
            backgroundColor: COLORS.blue,
            boxShadow: `0 10px 22px ${alpha(COLORS.blue, 0.2)}`,
            '&:hover': {
              backgroundColor: COLORS.navy,
              boxShadow: `0 12px 26px ${alpha(COLORS.navy, 0.22)}`
            },
            '&.Mui-disabled': {
              backgroundColor: alpha(COLORS.blue, 0.3),
              color: alpha('#FFFFFF', 0.78)
            }
          }}
        >
          Next
        </Button>
      </Box>
    </Box>
  );
}

function PurposeOptionCard({ option, selected, onSelect, theme }) {
  const handleClick = useCallback(() => {
    onSelect(option.value);
  }, [onSelect, option.value]);

  return (
    <Card
      variant="outlined"
      sx={{
        position: 'relative',
        borderRadius: 3,
        overflow: 'hidden',
        borderColor: selected ? COLORS.blue : COLORS.line,
        backgroundColor: selected ? alpha(COLORS.blue, 0.045) : COLORS.surface,
        boxShadow: selected ? `0 12px 28px ${alpha(COLORS.blue, 0.12)}` : 'none',
        transition: theme.transitions.create(['border-color', 'box-shadow', 'background-color'], {
          duration: 160
        }),
        '&:hover': {
          borderColor: alpha(COLORS.blue, 0.65),
          boxShadow: `0 10px 24px ${alpha(COLORS.blue, 0.1)}`
        }
      }}
    >
      <CardActionArea
        onClick={handleClick}
        sx={{
          height: '100%',
          alignItems: 'stretch',
          p: 0
        }}
      >
        <CardContent
          sx={{
            p: 2,
            minHeight: 156,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Radio
              checked={selected}
              value={option.value}
              inputProps={{
                'aria-label': option.label
              }}
              sx={{
                p: 0.4,
                color: COLORS.blue,
                '&.Mui-checked': {
                  color: COLORS.blue
                }
              }}
            />

            <Box
              sx={{
                width: 40,
                height: 40,
                flex: '0 0 auto',
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2,
                color: selected ? COLORS.blue : COLORS.muted,
                backgroundColor: selected ? alpha(COLORS.blue, 0.1) : COLORS.softBlue
              }}
            >
              {option.icon}
            </Box>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Typography
                  sx={{
                    color: COLORS.ink,
                    fontWeight: 900,
                    fontSize: 15,
                    lineHeight: 1.3
                  }}
                >
                  {option.label}
                </Typography>

                <Tooltip title={option.description} arrow>
                  <InfoOutlinedIcon
                    sx={{
                      fontSize: 18,
                      color: COLORS.blue,
                      flex: '0 0 auto'
                    }}
                  />
                </Tooltip>
              </Stack>

              <Typography
                sx={{
                  mt: 0.75,
                  color: COLORS.muted,
                  fontSize: 13.5,
                  lineHeight: 1.6
                }}
              >
                {option.helper}
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ mt: 'auto', pt: 1.5 }}>
            <Chip
              size="small"
              label={option.shortLabel}
              sx={{
                borderRadius: 1.5,
                fontWeight: 800,
                color: selected ? COLORS.navy : COLORS.muted,
                backgroundColor: selected ? COLORS.softGold : COLORS.softBlue,
                border: `1px solid ${selected ? alpha(COLORS.gold, 0.75) : COLORS.line}`
              }}
            />
          </Box>
        </CardContent>
      </CardActionArea>

      {selected && (
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 4,
            backgroundColor: COLORS.gold
          }}
        />
      )}
    </Card>
  );
}

export default memo(ApplicationPurposeStepNonResident);
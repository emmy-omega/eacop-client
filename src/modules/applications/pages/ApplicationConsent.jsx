import React, { memo, useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Slide,
  Stack,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { alpha } from '@mui/material/styles';

import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';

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
  softGold: '#FFF9DA',
  success: '#118A4B'
};

const DECLARATIONS = [
  {
    icon: <DescriptionOutlinedIcon />,
    text: 'I have read and understood the official EACOP Transaction Certificate Application Guidelines issued by the Uganda Revenue Authority.'
  },
  {
    icon: <VerifiedUserOutlinedIcon />,
    text: 'I understand the eligibility criteria, mandatory supporting documents, file-size limits, and file-type restrictions that apply.'
  },
  {
    icon: <CheckCircleRoundedIcon />,
    text: 'I certify that every piece of information and every document I will provide is accurate, complete, and authentic.'
  },
  {
    icon: <GavelOutlinedIcon />,
    text: 'I acknowledge that false or misleading information may lead to rejection, penalties under the East African Crude Oil Pipeline (Special Provisions) Act 2021, or prosecution.'
  },
  {
    icon: <SecurityOutlinedIcon />,
    text: 'I consent to URA processing the data I submit for vetting, issuing, and auditing EACOP Transaction Certificates.'
  }
];

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function ApplicationConsent({ open, onAgree }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });

  const titleId = useId();
  const descriptionId = useId();

  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (open) {
      setChecked(false);
    }
  }, [open]);

  const handleClose = useCallback((_event, reason) => {
    if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
      return;
    }
  }, []);

  const handleCheck = useCallback((event) => {
    setChecked(event.target.checked);
  }, []);

  const handleContinue = useCallback(() => {
    if (!checked) return;
    onAgree?.();
  }, [checked, onAgree]);

  const dialogPaperSx = useMemo(
    () => ({
      width: {
        xs: '100%',
        sm: 560
      },
      maxWidth: {
        xs: '100%',
        sm: 560
      },
      m: {
        xs: 0,
        sm: 2
      },
      borderRadius: {
        xs: 0,
        sm: 4
      },
      overflow: 'hidden',
      backgroundColor: COLORS.surface,
      border: {
        xs: 'none',
        sm: `1px solid ${alpha(COLORS.line, 0.95)}`
      },
      boxShadow: {
        xs: 'none',
        sm: `0 24px 70px ${alpha(COLORS.navy, 0.22)}`
      }
    }),
    []
  );

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      disableEscapeKeyDown
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
      keepMounted={false}
      TransitionComponent={reduceMotion ? undefined : Transition}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      PaperProps={{
        sx: dialogPaperSx
      }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: alpha(COLORS.navy, 0.66),
            backdropFilter: 'blur(3px)'
          }
        }
      }}
    >
      <Box
        sx={{
          px: {
            xs: 2.5,
            sm: 4
          },
          pt: {
            xs: 3,
            sm: 4
          },
          pb: 2.25,
          backgroundColor: COLORS.softBlue,
          borderBottom: `1px solid ${COLORS.line}`
        }}
      >
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <Box
            aria-hidden="true"
            sx={{
              width: 46,
              height: 46,
              flex: '0 0 auto',
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2.5,
              color: COLORS.blue,
              backgroundColor: COLORS.surface,
              border: `1px solid ${alpha(COLORS.blue, 0.16)}`,
              boxShadow: `0 8px 22px ${alpha(COLORS.blue, 0.08)}`
            }}
          >
            <ShieldOutlinedIcon fontSize="medium" />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <DialogTitle
              id={titleId}
              sx={{
                p: 0,
                color: COLORS.navy,
                fontWeight: 900,
                fontSize: {
                  xs: 20,
                  sm: 23
                },
                lineHeight: 1.18,
                letterSpacing: -0.2
              }}
            >
              Applicant Consent & Declaration
            </DialogTitle>

            <Typography
              id={descriptionId}
              sx={{
                mt: 0.75,
                color: COLORS.muted,
                fontSize: 14.2,
                lineHeight: 1.6
              }}
            >
              Review and accept this declaration before starting the EACOP Transaction Certificate application.
            </Typography>
          </Box>
        </Stack>
      </Box>

      <DialogContent
        sx={{
          px: {
            xs: 2.5,
            sm: 4
          },
          py: {
            xs: 2.5,
            sm: 3
          },
          backgroundColor: COLORS.surface
        }}
      >
        <Alert
          severity="info"
          icon={<ShieldOutlinedIcon fontSize="small" />}
          sx={{
            mb: 2.5,
            borderRadius: 2.5,
            color: COLORS.blueDark,
            backgroundColor: alpha(COLORS.blue, 0.07),
            border: `1px solid ${alpha(COLORS.blue, 0.16)}`,
            '& .MuiAlert-message': {
              fontSize: 13.4,
              lineHeight: 1.55,
              fontWeight: 600
            },
            '& .MuiAlert-icon': {
              color: COLORS.blue
            }
          }}
        >
          This declaration supports compliance, audit readiness, and proper use of applicant data.
        </Alert>

        <Stack
          component="ul"
          spacing={1.25}
          sx={{
            m: 0,
            p: 0,
            listStyle: 'none'
          }}
        >
          {DECLARATIONS.map((item, index) => (
            <DeclarationItem
              key={item.text}
              icon={item.icon}
              text={item.text}
              number={index + 1}
            />
          ))}
        </Stack>

        <Box
          sx={{
            mt: 2.75,
            p: 1.75,
            borderRadius: 2.5,
            border: `1px solid ${alpha(COLORS.gold, 0.5)}`,
            backgroundColor: COLORS.softGold
          }}
        >
          <FormControlLabel
            sx={{
              m: 0,
              alignItems: 'flex-start',
              gap: 1,
              width: '100%'
            }}
            control={
              <Checkbox
                checked={checked}
                onChange={handleCheck}
                color="primary"
                icon={<ShieldOutlinedIcon fontSize="small" />}
                checkedIcon={<CheckCircleRoundedIcon fontSize="small" />}
                inputProps={{
                  'aria-label': 'Accept applicant consent and declaration'
                }}
                sx={{
                  mt: 0.1,
                  p: 0.25,
                  color: COLORS.blue,
                  '&.Mui-checked': {
                    color: COLORS.success
                  },
                  '& .MuiSvgIcon-root': {
                    fontSize: 26
                  }
                }}
              />
            }
            label={
              <Typography
                sx={{
                  color: COLORS.ink,
                  fontSize: {
                    xs: 13.8,
                    sm: 14.5
                  },
                  lineHeight: 1.55,
                  fontWeight: 750,
                  userSelect: 'none'
                }}
              >
                I have read, understood, and agree to the declaration above.
              </Typography>
            }
          />
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: {
            xs: 2.5,
            sm: 4
          },
          py: {
            xs: 2.25,
            sm: 3
          },
          backgroundColor: COLORS.surface,
          borderTop: `1px solid ${COLORS.line}`
        }}
      >
        <Button
          variant="contained"
          fullWidth
          size="large"
          disabled={!checked}
          onClick={handleContinue}
          sx={{
            minHeight: 48,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 900,
            fontSize: 15,
            letterSpacing: 0.1,
            backgroundColor: COLORS.blue,
            boxShadow: `0 12px 24px ${alpha(COLORS.blue, 0.2)}`,
            '&:hover': {
              backgroundColor: COLORS.blueDark,
              boxShadow: `0 14px 28px ${alpha(COLORS.blueDark, 0.24)}`
            },
            '&.Mui-disabled': {
              backgroundColor: alpha(COLORS.blue, 0.3),
              color: alpha('#FFFFFF', 0.78)
            }
          }}
        >
          Continue
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function DeclarationItem({ icon, text, number }) {
  return (
    <Box
      component="li"
      sx={{
        display: 'grid',
        gridTemplateColumns: '42px 1fr',
        gap: 1.5,
        p: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: 42,
          height: 42,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 2,
          color: COLORS.blue,
          backgroundColor: alpha(COLORS.blue, 0.075)
        }}
      >
        {icon}

        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: -5,
            right: -5,
            width: 20,
            height: 20,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            color: COLORS.navy,
            backgroundColor: COLORS.gold,
            border: `2px solid ${COLORS.surface}`,
            fontSize: 10,
            fontWeight: 900
          }}
        >
          {number}
        </Box>
      </Box>

      <Typography
        sx={{
          color: COLORS.ink,
          fontSize: {
            xs: 13.5,
            sm: 14
          },
          lineHeight: 1.65,
          fontWeight: 600
        }}
      >
        {text}
      </Typography>
    </Box>
  );
}

export default memo(ApplicationConsent);
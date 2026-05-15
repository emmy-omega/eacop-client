// utils/SessionTimeoutModal.jsx
import React, { memo, useMemo } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  LinearProgress,
  Stack,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import SecurityRoundedIcon from '@mui/icons-material/SecurityRounded';
import { keyframes } from '@emotion/react';

const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.06); opacity: 0.78; }
  100% { transform: scale(1); opacity: 1; }
`;

const DEFAULT_WARNING_DURATION_SECONDS = 20;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const toSafeNumber = (value, fallback = 0) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

const formatSecondsLabel = (seconds) => {
  const safeSeconds = Math.max(0, Math.ceil(toSafeNumber(seconds, 0)));
  return `${safeSeconds} second${safeSeconds === 1 ? '' : 's'}`;
};

function SessionTimeoutModal({
  open,
  secondsLeft,
  onStayLoggedIn,
  onLogout,
  warningDuration = DEFAULT_WARNING_DURATION_SECONDS
}) {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const safeWarningDuration = Math.max(
    1,
    Math.ceil(toSafeNumber(warningDuration, DEFAULT_WARNING_DURATION_SECONDS))
  );

  const safeSecondsLeft = clamp(
    Math.ceil(toSafeNumber(secondsLeft, 0)),
    0,
    safeWarningDuration
  );

  const progressValue = useMemo(
    () => clamp((safeSecondsLeft / safeWarningDuration) * 100, 0, 100),
    [safeSecondsLeft, safeWarningDuration]
  );

  const urgencyTone = useMemo(() => {
    if (safeSecondsLeft <= 5) {
      return {
        color: theme.palette.error.main,
        soft: alpha(theme.palette.error.main, 0.1),
        border: alpha(theme.palette.error.main, 0.24),
        label: 'Immediate action required'
      };
    }

    if (safeSecondsLeft <= 10) {
      return {
        color: theme.palette.warning.dark,
        soft: alpha(theme.palette.warning.main, 0.14),
        border: alpha(theme.palette.warning.main, 0.28),
        label: 'Session ending soon'
      };
    }

    return {
      color: theme.palette.warning.dark,
      soft: alpha(theme.palette.warning.main, 0.1),
      border: alpha(theme.palette.warning.main, 0.22),
      label: 'Security timeout warning'
    };
  }, [safeSecondsLeft, theme.palette.error.main, theme.palette.warning.dark, theme.palette.warning.main]);

  const handleStayLoggedIn = () => {
    if (typeof onStayLoggedIn === 'function') {
      onStayLoggedIn();
    }
  };

  const handleLogout = () => {
    if (typeof onLogout === 'function') {
      onLogout();
    }
  };

  return (
    <Dialog
      open={Boolean(open)}
      role="alertdialog"
      aria-labelledby="session-timeout-title"
      aria-describedby="session-timeout-description"
      disableEscapeKeyDown
      fullWidth
      maxWidth="xs"
      PaperProps={{
        elevation: 0,
        sx: {
          width: '100%',
          mx: 2,
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: '0 24px 72px rgba(9, 30, 66, 0.24)',
          overflow: 'hidden'
        }
      }}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: 'rgba(9, 30, 66, 0.56)',
            backdropFilter: 'blur(2px)'
          }
        }
      }}
    >
      <Box
        sx={{
          height: 5,
          bgcolor: alpha(urgencyTone.color, 0.12)
        }}
      >
        <LinearProgress
          variant="determinate"
          value={progressValue}
          aria-label="Session timeout countdown progress"
          sx={{
            height: 5,
            bgcolor: 'transparent',
            '& .MuiLinearProgress-bar': {
              bgcolor: urgencyTone.color,
              transition: 'transform 300ms linear'
            }
          }}
        />
      </Box>

      <DialogContent
        sx={{
          px: { xs: 2.25, sm: 3 },
          pt: { xs: 2.5, sm: 3 },
          pb: 2.25,
          textAlign: 'center'
        }}
      >
        <Box
          sx={{
            mx: 'auto',
            mb: 2,
            width: 72,
            height: 72,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            color: urgencyTone.color,
            bgcolor: urgencyTone.soft,
            border: `1px solid ${urgencyTone.border}`,
            animation: prefersReducedMotion
              ? 'none'
              : `${pulse} 1.7s ease-in-out infinite`
          }}
        >
          <AccessTimeIcon sx={{ fontSize: 40 }} />
        </Box>

        <Typography
          id="session-timeout-title"
          component="h2"
          sx={{
            color: 'text.primary',
            fontWeight: 900,
            fontSize: { xs: 19, sm: 21 },
            letterSpacing: -0.2
          }}
        >
          You&apos;re about to be signed out
        </Typography>

        <Typography
          id="session-timeout-description"
          sx={{
            mt: 1,
            color: 'text.secondary',
            fontSize: 14.5,
            lineHeight: 1.55
          }}
        >
          For your security, your session will end in{' '}
          <Box
            component="strong"
            aria-live="polite"
            sx={{
              color: urgencyTone.color,
              fontWeight: 900
            }}
          >
            {formatSecondsLabel(safeSecondsLeft)}
          </Box>{' '}
          because no activity has been detected.
        </Typography>

        <Box
          sx={{
            mt: 2,
            p: 1.4,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.info.main, 0.07),
            border: `1px solid ${alpha(theme.palette.info.main, 0.18)}`,
            textAlign: 'left'
          }}
        >
          <Stack direction="row" spacing={1.1} alignItems="flex-start">
            <SecurityRoundedIcon
              sx={{
                mt: 0.1,
                color: theme.palette.info.main,
                fontSize: 20
              }}
            />

            <Box>
              <Typography
                sx={{
                  color: 'text.primary',
                  fontSize: 13,
                  fontWeight: 800
                }}
              >
                {urgencyTone.label}
              </Typography>

              <Typography
                sx={{
                  mt: 0.25,
                  color: 'text.secondary',
                  fontSize: 12.5,
                  lineHeight: 1.45
                }}
              >
                Staying logged in keeps your current workspace active. Logging out ends the
                session immediately.
              </Typography>
            </Box>
          </Stack>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2.25, sm: 3 },
          pb: { xs: 2.25, sm: 3 },
          pt: 0,
          justifyContent: 'center'
        }}
      >
        <Stack
          direction={isSmallScreen ? 'column-reverse' : 'row'}
          spacing={1.2}
          sx={{ width: '100%' }}
        >
          <Button
            fullWidth
            variant="outlined"
            color="inherit"
            startIcon={<LogoutRoundedIcon />}
            onClick={handleLogout}
            sx={{
              minHeight: 42,
              borderRadius: 2,
              fontWeight: 800,
              borderColor: theme.palette.divider,
              color: 'text.secondary',
              '&:hover': {
                borderColor: theme.palette.error.main,
                color: theme.palette.error.main,
                bgcolor: alpha(theme.palette.error.main, 0.04)
              }
            }}
          >
            Logout now
          </Button>

          <Button
            fullWidth
            autoFocus
            variant="contained"
            color="primary"
            startIcon={<VerifiedUserRoundedIcon />}
            onClick={handleStayLoggedIn}
            disableElevation
            sx={{
              minHeight: 42,
              borderRadius: 2,
              fontWeight: 900,
              whiteSpace: 'nowrap'
            }}
          >
            Stay logged in
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

export default memo(SessionTimeoutModal);
import React, { memo, useMemo } from 'react';

import {
  Box,
  Button,
  Chip,
  Container,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

import { alpha } from '@mui/material/styles';
import { motion } from 'framer-motion';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import ReplayIcon from '@mui/icons-material/Replay';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import { APP_DEFAULT_PATH } from 'config';
import error from 'assets/images/maintenance/GenericError.png';

const URA = {
  blue: '#003F7D',
  blueDark: '#002F63',
  blueSoft: '#EAF3FF',
  gold: '#FFD400',
  page: '#F6F8FB',
  card: '#FFFFFF',
  border: '#D8DEE9',
  text: '#172B4D',
  muted: '#5E6C84',
  subtle: '#6B778C',
  dangerSoft: '#FDECEC'
};

const DEFAULT_COPY = {
  title: 'Oops! Something went wrong',
  description:
    'We ran into an unexpected error while processing your request. You can reload the page or return to the home workspace.',
  supportLabel: 'URA IT Support',
  errorArea: 'Application workspace',
  errorType: 'Unexpected error'
};

const getSafeText = (value, fallback) => {
  const clean = String(value ?? '').trim();
  return clean || fallback;
};

function GenericError({
  title = DEFAULT_COPY.title,
  description = DEFAULT_COPY.description,
  supportLabel = DEFAULT_COPY.supportLabel,
  errorCode,
  errorArea = DEFAULT_COPY.errorArea,
  errorType = DEFAULT_COPY.errorType,
  showBackButton = true,
  homePath = APP_DEFAULT_PATH
}) {
  const theme = useTheme();
  const navigate = useNavigate();

  const downSm = useMediaQuery(theme.breakpoints.down('sm'));
  const downMd = useMediaQuery(theme.breakpoints.down('md'));
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const safeTitle = getSafeText(title, DEFAULT_COPY.title);
  const safeDescription = getSafeText(description, DEFAULT_COPY.description);
  const safeSupportLabel = getSafeText(supportLabel, DEFAULT_COPY.supportLabel);
  const safeErrorArea = getSafeText(errorArea, DEFAULT_COPY.errorArea);
  const safeErrorType = getSafeText(errorType, DEFAULT_COPY.errorType);

  const motionProps = useMemo(() => {
    if (prefersReducedMotion) {
      return {
        initial: false,
        animate: false,
        transition: { duration: 0 }
      };
    }

    return {
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.28, ease: 'easeOut' }
    };
  }, [prefersReducedMotion]);

  const handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <Box
      component="main"
      role="main"
      aria-labelledby="generic-error-title"
      aria-describedby="generic-error-description"
      sx={{
        minHeight: '100vh',
        bgcolor: URA.page,
        display: 'flex',
        alignItems: 'center',
        py: { xs: 3, md: 6 },
        px: { xs: 1.5, sm: 2 },
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: downSm ? 0 : 1,
          background: `
            radial-gradient(circle at 14% 18%, ${alpha(URA.blue, 0.08)} 0, transparent 28%),
            radial-gradient(circle at 86% 82%, ${alpha(URA.gold, 0.16)} 0, transparent 30%)
          `
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative' }}>
        <Paper
          elevation={0}
          component={motion.section}
          {...motionProps}
          sx={{
            borderRadius: { xs: 3, md: 4 },
            border: `1px solid ${URA.border}`,
            bgcolor: URA.card,
            boxShadow: '0 24px 70px rgba(9, 30, 66, 0.12)',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' },
              minHeight: { md: 520 }
            }}
          >
            <Box
              sx={{
                p: { xs: 3, md: 4 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(URA.blueSoft, 0.58),
                borderRight: {
                  xs: 'none',
                  md: `1px solid ${URA.border}`
                },
                borderBottom: {
                  xs: `1px solid ${URA.border}`,
                  md: 'none'
                }
              }}
            >
              <Box
                component={motion.div}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={prefersReducedMotion ? false : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                sx={{
                  width: {
                    xs: 220,
                    sm: 300,
                    md: 400,
                    lg: 460
                  },
                  maxWidth: '100%'
                }}
              >
                <Box
                  component="img"
                  src={error}
                  alt="Unexpected error illustration"
                  loading="eager"
                  draggable={false}
                  sx={{
                    display: 'block',
                    width: '100%',
                    height: 'auto',
                    objectFit: 'contain'
                  }}
                />
              </Box>
            </Box>

            <Box
              sx={{
                p: { xs: 2.5, sm: 3.5, md: 5 },
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <Stack spacing={2.3} sx={{ width: '100%' }}>
                <Stack spacing={1.2}>
                  <Chip
                    icon={<ErrorOutlineRoundedIcon />}
                    label="Service interruption"
                    variant="outlined"
                    sx={{
                      alignSelf: 'flex-start',
                      height: 30,
                      borderRadius: 999,
                      bgcolor: URA.dangerSoft,
                      borderColor: alpha(theme.palette.error.main, 0.22),
                      color: theme.palette.error.dark,
                      fontWeight: 850,
                      '& .MuiChip-icon': {
                        color: theme.palette.error.main
                      }
                    }}
                  />

                  <Typography
                    id="generic-error-title"
                    component="h1"
                    sx={{
                      color: URA.text,
                      fontWeight: 950,
                      letterSpacing: -0.6,
                      lineHeight: 1.08,
                      fontSize: {
                        xs: 28,
                        sm: 34,
                        md: 42
                      }
                    }}
                  >
                    {safeTitle}
                  </Typography>

                  <Typography
                    id="generic-error-description"
                    sx={{
                      color: URA.muted,
                      fontSize: { xs: 14.5, sm: 15.5 },
                      lineHeight: 1.7,
                      maxWidth: 560
                    }}
                  >
                    {safeDescription}
                  </Typography>
                </Stack>

                <Paper
                  elevation={0}
                  sx={{
                    p: 1.5,
                    borderRadius: 2.5,
                    border: `1px solid ${URA.border}`,
                    bgcolor: '#FAFBFC'
                  }}
                >
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    divider={
                      downSm ? null : (
                        <Divider orientation="vertical" flexItem sx={{ borderColor: URA.border }} />
                      )
                    }
                  >
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        sx={{
                          color: URA.subtle,
                          fontSize: 11,
                          fontWeight: 850,
                          textTransform: 'uppercase',
                          letterSpacing: 0.45
                        }}
                      >
                        Area
                      </Typography>
                      <Typography sx={{ mt: 0.35, color: URA.text, fontWeight: 850, fontSize: 13.5 }}>
                        {safeErrorArea}
                      </Typography>
                    </Box>

                    <Box sx={{ flex: 1 }}>
                      <Typography
                        sx={{
                          color: URA.subtle,
                          fontSize: 11,
                          fontWeight: 850,
                          textTransform: 'uppercase',
                          letterSpacing: 0.45
                        }}
                      >
                        Type
                      </Typography>
                      <Typography sx={{ mt: 0.35, color: URA.text, fontWeight: 850, fontSize: 13.5 }}>
                        {safeErrorType}
                      </Typography>
                    </Box>

                    {errorCode ? (
                      <Box sx={{ flex: 1 }}>
                        <Typography
                          sx={{
                            color: URA.subtle,
                            fontSize: 11,
                            fontWeight: 850,
                            textTransform: 'uppercase',
                            letterSpacing: 0.45
                          }}
                        >
                          Reference
                        </Typography>
                        <Typography
                          sx={{
                            mt: 0.35,
                            color: URA.text,
                            fontWeight: 900,
                            fontSize: 13.5,
                            fontFamily:
                              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
                          }}
                        >
                          {errorCode}
                        </Typography>
                      </Box>
                    ) : null}
                  </Stack>
                </Paper>

                <Box
                  sx={{
                    p: 1.6,
                    borderRadius: 2.5,
                    bgcolor: alpha(URA.blue, 0.045),
                    border: `1px solid ${alpha(URA.blue, 0.12)}`
                  }}
                >
                  <Stack direction="row" spacing={1.2} alignItems="flex-start">
                    <InfoOutlinedIcon
                      sx={{
                        mt: 0.15,
                        color: URA.blue,
                        fontSize: 20
                      }}
                    />

                    <Box>
                      <Typography
                        sx={{
                          color: URA.text,
                          fontSize: 13.5,
                          fontWeight: 900
                        }}
                      >
                        What you can do next
                      </Typography>

                      <Typography
                        sx={{
                          mt: 0.35,
                          color: URA.muted,
                          fontSize: 13,
                          lineHeight: 1.55
                        }}
                      >
                        Reload the page first. If the issue continues, return home and contact{' '}
                        <Box component="span" sx={{ fontWeight: 900, color: URA.text }}>
                          {safeSupportLabel}
                        </Box>{' '}
                        with the reference details shown above.
                      </Typography>
                    </Box>
                  </Stack>
                </Box>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1.2}
                  alignItems={{ xs: 'stretch', sm: 'center' }}
                  sx={{ pt: 0.5 }}
                >
                  <Button
                    component={RouterLink}
                    to={homePath}
                    variant="contained"
                    startIcon={<HomeRoundedIcon />}
                    disableElevation
                    sx={{
                      minHeight: 44,
                      px: 2.5,
                      borderRadius: 2,
                      fontWeight: 900,
                      textTransform: 'none',
                      bgcolor: URA.blue,
                      '&:hover': {
                        bgcolor: URA.blueDark
                      }
                    }}
                  >
                    Back to Home
                  </Button>

                  {showBackButton ? (
                    <Button
                      variant="outlined"
                      startIcon={<ArrowBackIcon />}
                      onClick={handleBack}
                      sx={{
                        minHeight: 44,
                        px: 2.5,
                        borderRadius: 2,
                        fontWeight: 850,
                        textTransform: 'none',
                        borderColor: URA.border,
                        color: URA.text,
                        '&:hover': {
                          borderColor: URA.blue,
                          bgcolor: URA.uraBlueSoft
                        }
                      }}
                    >
                      Go Back
                    </Button>
                  ) : null}

                  <Tooltip title="Reload the page">
                    <IconButton
                      size={downMd ? 'medium' : 'large'}
                      color="primary"
                      onClick={handleReload}
                      aria-label="Reload page"
                      sx={{
                        border: `1px solid ${URA.border}`,
                        borderRadius: 2,
                        minWidth: 44,
                        minHeight: 44,
                        bgcolor: '#FFFFFF',
                        '&:hover': {
                          bgcolor: URA.blueSoft,
                          borderColor: alpha(URA.blue, 0.3)
                        }
                      }}
                    >
                      <ReplayIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>

                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{
                    pt: 1,
                    color: URA.subtle
                  }}
                >
                  <SupportAgentRoundedIcon sx={{ fontSize: 18 }} />
                  <Typography sx={{ fontSize: 12.5 }}>
                    Support team: {safeSupportLabel}
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default memo(GenericError);
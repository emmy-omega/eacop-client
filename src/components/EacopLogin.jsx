import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import keycloak from 'keycloak';

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Checkbox,
  CircularProgress,
  Collapse,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  LinearProgress,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

import { alpha, styled } from '@mui/material/styles';

import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import PublicIcon from '@mui/icons-material/Public';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import EastRoundedIcon from '@mui/icons-material/EastRounded';

import useAuth from 'hooks/useAuth';
import { LOGIN } from 'contexts/auth-reducer/auth';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import heroImg from 'assets/images/EAcop 88.jpg';

const USERNAME_STORAGE_KEY = 'ura_username';
const AUTH_TIMEOUT_MS = 20000;

const COLORS = {
  navy: '#061B3A',
  navy2: '#0B2B5C',
  blue: '#0F559F',
  gold: '#FFD400',
  ink: '#102033',
  muted: '#5B6B80',
  line: '#D8E2F0',
  panel: '#FFFFFF',
  softBlue: '#F3F7FC',
  danger: '#B42318'
};

const QUICK_LINKS = [
  {
    href: 'https://www.eacop.com/',
    title: 'EACOP Site',
    subtitle: 'Official project website',
    icon: <PublicIcon />
  },
  {
    href: 'https://www.pau.go.ug/the-east-african-crude-oil-pipeline-eacop-project/',
    title: 'PAU Site',
    subtitle: 'Petroleum Authority of Uganda',
    icon: <AccountBalanceIcon />
  }
];

const TRUST_ITEMS = [
  {
    icon: <ShieldRoundedIcon />,
    title: 'Secure access',
    description: 'Credentials are sent only to the configured authentication realm.'
  },
  {
    icon: <VerifiedUserRoundedIcon />,
    title: 'Authorized users',
    description: 'Use is restricted to approved certificate portal users.'
  },

];

function safeGetItem(key, fallback = '') {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function safeSetItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can fail in strict privacy modes. Login must still work.
  }
}

function safeRemoveItem(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage failures.
  }
}

function normalizeAuthBaseUrl(kc) {
  const base = kc?.authServerUrl || kc?.url;

  if (!base || !kc?.realm || !kc?.clientId) {
    throw new Error('missing_keycloak_configuration');
  }

  return String(base).replace(/\/+$/, '');
}

function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return {};

  const [, payload] = token.split('.');
  if (!payload) return {};

  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

  try {
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );

    return JSON.parse(json);
  } catch {
    try {
      return JSON.parse(atob(padded));
    } catch {
      return {};
    }
  }
}

async function readAuthError(response) {
  const contentType = response.headers.get('content-type') || '';

  try {
    if (contentType.includes('application/json')) {
      const body = await response.json();
      return body?.error_description || body?.error || JSON.stringify(body);
    }

    return await response.text();
  } catch {
    return '';
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = AUTH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timeout);
  }
}

function parseKeycloakError(err, fallback = 'Authentication failed. Please verify your credentials.') {
  if (!err) return fallback;

  const msg = typeof err === 'string' ? err : err.message || JSON.stringify(err);

  if (/missing_keycloak_configuration/i.test(msg)) {
    return 'Authentication is not fully configured. Contact the system administrator.';
  }

  if (/aborted|timeout|timed out/i.test(msg)) {
    return 'Authentication server took too long to respond. Check connectivity or try again.';
  }

  if (/invalid grant|invalid_grant|invalid user credentials/i.test(msg)) {
    return 'Invalid TIN or password.';
  }

  if (/account disabled|user disabled|disabled/i.test(msg)) {
    return 'Your account is disabled. Contact the Help Desk.';
  }

  if (/account locked|temporarily locked|failed attempts/i.test(msg)) {
    return 'Your account is locked due to failed attempts. Please try later or contact support.';
  }

  if (/invalid client|unauthorized client|client disabled/i.test(msg)) {
    return 'Client configuration is invalid. Notify the system administrator.';
  }

  if (/CORS|NetworkError|Failed to fetch|fetch|network/i.test(msg)) {
    return 'Network error reaching the authentication server. Check connectivity or try VPN.';
  }

  return fallback;
}

async function loginDirectGrant({ username, password }) {
  const kc = keycloak;
  const base = normalizeAuthBaseUrl(kc);

  const tokenUrl = `${base}/realms/${kc.realm}/protocol/openid-connect/token`;

  const params = new URLSearchParams({
    grant_type: 'password',
    client_id: kc.clientId,
    username,
    password,
    scope: 'openid profile email'
  });

  const response = await fetchWithTimeout(tokenUrl, {
    method: 'POST',
    cache: 'no-store',
    credentials: 'omit',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  });

  if (!response.ok) {
    const detail = await readAuthError(response);
    throw new Error(detail || response.statusText || 'invalid_grant');
  }

  const tokenPayload = await response.json();

  const accessToken = tokenPayload?.access_token;
  const refreshToken = tokenPayload?.refresh_token;
  const idToken = tokenPayload?.id_token;

  if (!accessToken) {
    throw new Error('Authentication server did not return an access token.');
  }

  const accessTokenParsed = decodeJwtPayload(accessToken);
  const idTokenParsed = decodeJwtPayload(idToken);

  kc.token = accessToken;
  kc.refreshToken = refreshToken;
  kc.idToken = idToken;
  kc.tokenParsed = accessTokenParsed;
  kc.idTokenParsed = idTokenParsed;
  kc.authenticated = true;

  if (accessTokenParsed?.iat) {
    kc.timeSkew = Math.floor(Date.now() / 1000) - accessTokenParsed.iat;
  }

  kc.onTokenExpired = () => {
    kc.updateToken(60).catch(() => {
      kc.clearToken?.();
      window.location.reload();
    });
  };

  return {
    accessToken,
    refreshToken,
    idToken,
    tokenParsed: accessTokenParsed,
    idTokenParsed
  };
}

const SkipLink = styled('a')(({ theme }) => ({
  position: 'absolute',
  left: theme.spacing(2),
  top: theme.spacing(2),
  zIndex: 10,
  transform: 'translateY(-140%)',
  backgroundColor: COLORS.panel,
  color: COLORS.navy,
  padding: theme.spacing(1, 1.5),
  borderRadius: 10,
  fontWeight: 800,
  textDecoration: 'none',
  boxShadow: `0 10px 30px ${alpha('#000', 0.18)}`,
  transition: theme.transitions.create('transform', {
    duration: 120
  }),
  '&:focus': {
    transform: 'translateY(0)'
  }
}));

const Background = styled('div')(() => ({
  position: 'fixed',
  inset: 0,
  zIndex: -3,
  backgroundImage: `url(${heroImg})`,
  backgroundPosition: 'center',
  backgroundSize: 'cover',
  backgroundRepeat: 'no-repeat'
}));

const BackgroundShield = styled('div')(() => ({
  position: 'fixed',
  inset: 0,
  zIndex: -2,
  backgroundColor: alpha(COLORS.navy, 0.76)
}));

const BackgroundPattern = styled('div')(() => ({
  position: 'fixed',
  inset: 0,
  zIndex: -1,
  pointerEvents: 'none',
  backgroundImage: `
    linear-gradient(${alpha('#FFFFFF', 0.055)} 1px, transparent 1px),
    linear-gradient(90deg, ${alpha('#FFFFFF', 0.055)} 1px, transparent 1px)
  `,
  backgroundSize: '32px 32px'
}));

const Shell = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  display: 'grid',
  alignItems: 'center',
  justifyItems: 'center',
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4)
  }
}));

const LoginCard = styled(Card)(({ theme }) => ({
  width: '100%',
  maxWidth: 1040,
  display: 'grid',
  gridTemplateColumns: '1fr',
  overflow: 'hidden',
  borderRadius: 28,
  border: `1px solid ${alpha('#FFFFFF', 0.55)}`,
  backgroundColor: COLORS.panel,
  boxShadow: `0 28px 90px ${alpha('#000', 0.28)}`,
  [theme.breakpoints.up('md')]: {
    gridTemplateColumns: '1.05fr 0.95fr'
  }
}));

const LeftPane = styled(Box)(({ theme }) => ({
  position: 'relative',
  minHeight: 420,
  padding: theme.spacing(4),
  backgroundColor: COLORS.softBlue,
  borderRight: `1px solid ${COLORS.line}`,
  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(5)
  }
}));

const RightPane = styled(Box)(({ theme }) => ({
  position: 'relative',
  padding: theme.spacing(3),
  backgroundColor: COLORS.panel,
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4)
  },
  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(5)
  }
}));

const BrandLogo = styled(Avatar)(() => ({
  width: 66,
  height: 66,
  border: `1px solid ${COLORS.line}`,
  backgroundColor: '#FFFFFF',
  boxShadow: `0 10px 24px ${alpha(COLORS.blue, 0.16)}`
}));

const AccentBar = styled('div')(() => ({
  height: 6,
  width: 72,
  borderRadius: 999,
  backgroundColor: COLORS.gold,
  marginBottom: 22
}));

const TrustCard = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1.5),
  padding: theme.spacing(1.5),
  borderRadius: 18,
  border: `1px solid ${COLORS.line}`,
  backgroundColor: alpha('#FFFFFF', 0.72)
}));

const fieldSx = {
  mt: 2,
  '& .MuiInputLabel-root': {
    color: COLORS.muted,
    fontWeight: 650
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: COLORS.blue
  },
  '& .MuiOutlinedInput-root': {
    borderRadius: 2.25,
    backgroundColor: '#FFFFFF',
    color: COLORS.ink,
    transition: 'box-shadow 160ms ease, border-color 160ms ease',
    '& fieldset': {
      borderColor: COLORS.line
    },
    '&:hover fieldset': {
      borderColor: alpha(COLORS.blue, 0.7)
    },
    '&.Mui-focused': {
      boxShadow: `0 0 0 4px ${alpha(COLORS.blue, 0.1)}`
    },
    '&.Mui-focused fieldset': {
      borderColor: COLORS.blue,
      borderWidth: 1.5
    }
  },
  '& .MuiInputAdornment-root .MuiSvgIcon-root': {
    color: COLORS.blue
  }
};

export default function EacopLoginPro() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { dispatch } = useAuth();

  const errorRef = useRef(null);

  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });

  const [form, setForm] = useState(() => ({
    username: safeGetItem(USERNAME_STORAGE_KEY),
    password: ''
  }));

  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const username = form.username;
  const password = form.password;
  const cleanUsername = username.trim();

  const usernameRequired = submitAttempted && !cleanUsername;
  const passwordRequired = submitAttempted && !password;

  const canSubmit = useMemo(() => {
    return Boolean(cleanUsername && password && !loading);
  }, [cleanUsername, password, loading]);

  useEffect(() => {
    if (remember && cleanUsername) {
      safeSetItem(USERNAME_STORAGE_KEY, cleanUsername);
      return;
    }

    if (!remember) {
      safeRemoveItem(USERNAME_STORAGE_KEY);
    }
  }, [remember, cleanUsername]);

  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.focus();
    }
  }, [error]);

  const updateField = useCallback((field) => {
    return (event) => {
      const value = event.target.value;

      setForm((current) => ({
        ...current,
        [field]: value
      }));

      if (error) setError('');
    };
  }, [error]);

  const handleTogglePassword = useCallback(() => {
    setShowPassword((current) => !current);
  }, []);

  const handlePasswordMouseDown = useCallback((event) => {
    event.preventDefault();
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event?.preventDefault();
      setSubmitAttempted(true);

      if (!cleanUsername || !password || loading) {
        return;
      }

      setError('');
      setLoading(true);

      try {
        await loginDirectGrant({
          username: cleanUsername,
          password
        });

        const profile = await keycloak.loadUserProfile();
        const tokenParsed = keycloak.tokenParsed || {};

        dispatch({
          type: LOGIN,
          payload: {
            user: {
              id: profile?.id || tokenParsed?.sub || cleanUsername,
              username: profile?.username || tokenParsed?.preferred_username || cleanUsername,
              email: profile?.email || tokenParsed?.email || '',
              firstName: profile?.firstName || tokenParsed?.given_name || '',
              lastName: profile?.lastName || tokenParsed?.family_name || '',
              roles: tokenParsed?.realm_access?.roles || []
            }
          }
        });

        setForm((current) => ({
          ...current,
          password: ''
        }));

        navigate('/dashboard', { replace: true });
      } catch (err) {
        setError(parseKeycloakError(err));
      } finally {
        setLoading(false);
      }
    },
    [cleanUsername, password, loading, dispatch, navigate]
  );

  return (
    <>
      <Background aria-hidden="true" />
      <BackgroundShield aria-hidden="true" />
      <BackgroundPattern aria-hidden="true" />

      <SkipLink href="#login-form">Skip to sign in</SkipLink>

      <Shell component="main">
        <LoginCard elevation={0} aria-labelledby="login-title">
          {loading && (
            <LinearProgress
              aria-hidden="true"
              sx={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                zIndex: 2,
                height: 3,
                backgroundColor: alpha(COLORS.blue, 0.12),
                '& .MuiLinearProgress-bar': {
                  backgroundColor: COLORS.gold
                }
              }}
            />
          )}

          <LeftPane>
            <Stack spacing={3} sx={{ height: '100%' }}>
              <Box>
                <BrandLogo
                  src={URALogo}
                  alt="Uganda Revenue Authority"
                  imgProps={{
                    loading: 'eager'
                  }}
                />

                <Typography
                  id="login-title"
                  variant={isMdUp ? 'h4' : 'h5'}
                  sx={{
                    mt: 2.25,
                    color: COLORS.navy,
                    fontWeight: 900,
                    letterSpacing: -0.35,
                    lineHeight: 1.12
                  }}
                >
                  URA EACOP Certificate Portal
                </Typography>

                <Typography
                  sx={{
                    mt: 1.25,
                    maxWidth: 520,
                    color: COLORS.muted,
                    fontSize: 15.5,
                    lineHeight: 1.7
                  }}
                >
                  Secure certificate services for application tracking, approvals, and authorized
                  East African partner access.
                </Typography>
              </Box>

              <Stack spacing={1.4}>
                {TRUST_ITEMS.map((item) => (
                  <TrustCard key={item.title}>
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        flex: '0 0 auto',
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 2,
                        color: COLORS.blue,
                        backgroundColor: alpha(COLORS.blue, 0.09)
                      }}
                    >
                      {item.icon}
                    </Box>

                    <Box>
                      <Typography
                        sx={{
                          color: COLORS.ink,
                          fontWeight: 850,
                          fontSize: 14.5,
                          lineHeight: 1.25
                        }}
                      >
                        {item.title}
                      </Typography>
                      <Typography
                        sx={{
                          mt: 0.35,
                          color: COLORS.muted,
                          fontSize: 12.7,
                          lineHeight: 1.55
                        }}
                      >
                        {item.description}
                      </Typography>
                    </Box>
                  </TrustCard>
                ))}
              </Stack>

              {isMdUp && (
                <Box sx={{ mt: 'auto' }}>
                  <Typography
                    sx={{
                      mb: 1.25,
                      color: COLORS.navy,
                      fontWeight: 850,
                      fontSize: 13,
                      textTransform: 'uppercase',
                      letterSpacing: 0.6
                    }}
                  >
                    Reference links
                  </Typography>

                  <QuickLinks />
                </Box>
              )}
            </Stack>
          </LeftPane>

          <RightPane>
            <CardContent sx={{ p: 0 }}>
              <AccentBar />

              <Typography
                variant="h5"
                sx={{
                  color: COLORS.ink,
                  fontWeight: 900,
                  letterSpacing: -0.2
                }}
              >
                Sign in with TIN & Password
              </Typography>

              <Typography
                sx={{
                  mt: 0.75,
                  color: COLORS.muted,
                  fontSize: 14.5,
                  lineHeight: 1.65
                }}
              >
                Enter your authorized URA credentials to continue.
              </Typography>

              <Collapse in={Boolean(error)} timeout={reduceMotion ? 0 : 180}>
                <Alert
                  severity="error"
                  ref={errorRef}
                  tabIndex={-1}
                  sx={{
                    mt: 2.5,
                    borderRadius: 2,
                    border: `1px solid ${alpha(COLORS.danger, 0.24)}`,
                    '& .MuiAlert-message': {
                      fontWeight: 650
                    }
                  }}
                >
                  {error}
                </Alert>
              </Collapse>

              <Box
                id="login-form"
                component="form"
                onSubmit={handleSubmit}
                noValidate
                aria-busy={loading ? 'true' : 'false'}
                sx={{ mt: 1 }}
              >
                <TextField
                  label="URA TIN"
                  value={username}
                  onChange={updateField('username')}
                  disabled={loading}
                  variant="outlined"
                  fullWidth
                  margin="normal"
                  autoComplete="username"
                  error={usernameRequired}
                  helperText={usernameRequired ? 'TIN is required.' : ' '}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LoginRoundedIcon fontSize="small" />
                      </InputAdornment>
                    )
                  }}
                  inputProps={{
                    'aria-label': 'URA TIN'
                  }}
                  sx={fieldSx}
                />

                <TextField
                  label="Password"
                  value={password}
                  onChange={updateField('password')}
                  disabled={loading}
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  margin="normal"
                  autoComplete="current-password"
                  error={passwordRequired}
                  helperText={passwordRequired ? 'Password is required.' : ' '}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={handleTogglePassword}
                          onMouseDown={handlePasswordMouseDown}
                          edge="end"
                          size="small"
                          disabled={loading}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                  inputProps={{
                    'aria-label': 'Password'
                  }}
                  sx={fieldSx}
                />

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  justifyContent="space-between"
                  sx={{ mt: 0.5 }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={remember}
                        disabled={loading}
                        onChange={(event) => setRemember(event.target.checked)}
                        sx={{
                          color: alpha(COLORS.blue, 0.78),
                          '&.Mui-checked': {
                            color: COLORS.blue
                          }
                        }}
                      />
                    }
                    label={
                      <Typography sx={{ color: COLORS.ink, fontSize: 13.5, fontWeight: 650 }}>
                        Remember TIN on this device
                      </Typography>
                    }
                  />

                  <Tooltip title="Reset your eTax password on the URA web portal">
                    <Button
                      component="a"
                      href="https://ura.go.ug/en/etax-login/"
                      target="_blank"
                      rel="noopener noreferrer"
                      size="small"
                      disabled={loading}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 800,
                        color: COLORS.blue,
                        px: 0.5,
                        '&:hover': {
                          backgroundColor: alpha(COLORS.blue, 0.07)
                        }
                      }}
                    >
                      Forgot password?
                    </Button>
                  </Tooltip>
                </Stack>

                <CardActions sx={{ p: 0, mt: 2.5 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={!canSubmit}
                    endIcon={
                      loading ? (
                        <CircularProgress size={18} sx={{ color: alpha('#FFFFFF', 0.92) }} />
                      ) : (
                        <EastRoundedIcon />
                      )
                    }
                    sx={{
                      minHeight: 50,
                      borderRadius: 2.25,
                      backgroundColor: COLORS.blue,
                      color: '#FFFFFF',
                      fontWeight: 900,
                      letterSpacing: 0.2,
                      textTransform: 'none',
                      boxShadow: `0 12px 26px ${alpha(COLORS.blue, 0.24)}`,
                      '&:hover': {
                        backgroundColor: COLORS.navy2,
                        boxShadow: `0 14px 30px ${alpha(COLORS.navy2, 0.26)}`
                      },
                      '&.Mui-disabled': {
                        backgroundColor: alpha(COLORS.blue, 0.34),
                        color: alpha('#FFFFFF', 0.8)
                      }
                    }}
                  >
                    {loading ? 'Signing in' : 'Sign in'}
                  </Button>
                </CardActions>
              </Box>

              {!isMdUp && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <QuickLinks compact />
                </>
              )}

              <Divider sx={{ my: 3 }} />

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap'
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: COLORS.muted,
                    fontWeight: 650
                  }}
                >
                  Powered by Uganda Revenue Authority — <b>ITID</b>
                </Typography>

              
              </Box>
            </CardContent>
          </RightPane>
        </LoginCard>
      </Shell>
    </>
  );
}

function QuickLinks({ compact = false }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: compact ? '1fr' : '1fr 1fr',
        gap: 1.25
      }}
    >
      {QUICK_LINKS.map((link) => (
        <LinkTile key={link.href} {...link} />
      ))}
    </Box>
  );
}

function LinkTile({ href, title, subtitle, icon }) {
  return (
    <Card
      component="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      elevation={0}
      sx={{
        p: 1.5,
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        textDecoration: 'none',
        borderRadius: 2.25,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: '#FFFFFF',
        transition: 'transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease',
        '&:hover': {
          transform: 'translateY(-1px)',
          borderColor: alpha(COLORS.blue, 0.42),
          boxShadow: `0 10px 24px ${alpha(COLORS.blue, 0.1)}`
        },
        '&:focus-visible': {
          outline: `3px solid ${alpha(COLORS.blue, 0.22)}`,
          outlineOffset: 2
        }
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          flex: '0 0 auto',
          display: 'grid',
          placeItems: 'center',
          borderRadius: 2,
          color: COLORS.blue,
          backgroundColor: alpha(COLORS.blue, 0.08)
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            color: COLORS.ink,
            fontWeight: 850,
            fontSize: 13.8,
            lineHeight: 1.2
          }}
        >
          {title}
        </Typography>
        <Typography
          sx={{
            mt: 0.25,
            color: COLORS.muted,
            fontSize: 12.2,
            lineHeight: 1.35
          }}
        >
          {subtitle}
        </Typography>
      </Box>
    </Card>
  );
}
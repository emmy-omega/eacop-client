import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import keycloak from 'keycloak';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  Avatar,
  IconButton,
  InputAdornment,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Fade,
  Divider,
  Alert,
  Tooltip
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import PublicIcon from '@mui/icons-material/Public';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

import useAuth from 'hooks/useAuth';
import { LOGIN } from 'contexts/auth-reducer/auth';


import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
//import heroImg from 'assets/images/pexels-jan-rune-smenes-reite-221584-3192669.jpg';
import heroImg from 'assets/images/EAcop 88.jpg';


function parseKeycloakError(err, fallback = 'Authentication failed. Please verify your credentials.') {
  if (!err) return fallback;
  const msg = typeof err === 'string' ? err : err.message || JSON.stringify(err);
  if (/invalid grant|invalid_grant/i.test(msg)) return 'Invalid TIN or password.';
  if (/account disabled|user disabled|disabled/i.test(msg)) return 'Your account is disabled. Contact the Help Desk.';
  if (/account locked|temporarily locked|failed attempts/i.test(msg)) return 'Your account is locked due to failed attempts. Please try later or contact support.';
  if (/invalid client|unauthorized client/i.test(msg)) return 'Client configuration is invalid. Notify the system administrator.';
  if (/CORS|NetworkError|Failed to fetch|fetch/i.test(msg)) return 'Network error reaching the authentication server. Check connectivity or try VPN.';
  return fallback;
}

async function loginDirectGrant({ username, password }) {
  const kc = keycloak;
  const base = kc.authServerUrl || kc.url; 
  const tokenUrl = `${base}/realms/${kc.realm}/protocol/openid-connect/token`;
  const params = new URLSearchParams({
    grant_type: 'password',
    client_id: kc.clientId,
    username,
    password
  });

  const res = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString()
  });

  if (!res.ok) {
    let detail = '';
    try { detail = await res.text(); } catch (_) {}
    throw new Error(detail || 'invalid_grant');
  }

  const { access_token, refresh_token, id_token } = await res.json();
  const kcAny = kc; 
  kcAny.token = access_token;
  kcAny.refreshToken = refresh_token;
  kcAny.idToken = id_token;
  kcAny.tokenParsed = JSON.parse(atob(access_token.split('.')[1]));
  kcAny.authenticated = true;
  kcAny.onTokenExpired = () => kc.updateToken(45).catch(() => window.location.reload());
}


const Background = styled('div')(({ theme }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: -2,
  background: `url(${heroImg}) center / cover no-repeat`,
  filter: 'brightness(0.98)',
}));

const GridOverlay = styled('div')(({ theme }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: -1,
  backgroundImage:
    `linear-gradient(120deg, ${alpha('#0b1b3f', 0.68)} 0%, ${alpha('#1a52a5', 0.38)} 50%, ${alpha('#2c64d1', 0.22)} 100%),
     linear-gradient(${alpha('#ffffff', 0.06)} 1px, transparent 1px),
     linear-gradient(90deg, ${alpha('#ffffff', 0.06)} 1px, transparent 1px)`,
  backgroundSize: '100% 100%, 28px 28px, 28px 28px',
  pointerEvents: 'none'
}));

const Shell = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  display: 'grid',
  placeItems: 'center',
  padding: theme.spacing(2)
}));

const GlassCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'bgOpacity'
})(({ theme, bgOpacity = 0.9 }) => ({
  width: '100%',
  maxWidth: 960,
  display: 'grid',
  gridTemplateColumns: '1fr',
  overflow: 'hidden',
  borderRadius: 24,
  border: `1px solid ${alpha('#e7edfb', bgOpacity)}`,
  boxShadow: '0 30px 80px rgba(8,22,48,0.25)',
  background: `linear-gradient(
    145deg,
    rgba(255,255,255,${bgOpacity}) 0%,
    rgba(250,252,255,${bgOpacity * 0.95}) 60%,
    rgba(245,250,255,${bgOpacity * 0.93}) 100%
  )`,

  [theme.breakpoints.up('md')]: {
    gridTemplateColumns: '1.1fr 1fr'
  }
}));


const LeftPane = styled('div')(({ theme }) => ({
  position: 'relative',
  padding: theme.spacing(5),
  borderRight: `1px solid ${alpha('#d9e6ff', 0.7)}`,
  background:
    'radial-gradient(1200px 400px at -20% -10%, rgba(255,255,255,0.65) 0%, transparent 60%)'
}));

const RightPane = styled('div')(({ theme }) => ({
  padding: theme.spacing(5)
}));

const BrandLogo = styled(Avatar)(({ theme }) => ({
  width: 64,
  height: 64,
  border: `2px solid ${alpha('#e7edfb', 0.9)}`,
  background: '#fff',
  boxShadow: '0 6px 18px rgba(26,82,165,0.18)'
}));

const Accent = styled('div')(({ theme }) => ({
  height: 6,
  width: '100%',
  background:
    'linear-gradient(90deg, #000000 0 33.333%, #FFD600 33.333% 66.666%, #D90000 66.666% 100%)',
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
}));
// ===== Main Component
export default function EacopLoginPro() {
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));
  const navigate = useNavigate();
  const { dispatch } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState(() => localStorage.getItem('ura_username') || '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Keep username if user opted in
  useEffect(() => {
    if (remember) localStorage.setItem('ura_username', username);
    else localStorage.removeItem('ura_username');
  }, [remember, username]);

  const canSubmit = useMemo(() => Boolean(username && password), [username, password]);

  async function doDirectGrant(e) {
    e?.preventDefault();
    if (!canSubmit) return;
    setError('');
    setLoading(true);
    try {
      await loginDirectGrant({ username, password });
      const profile = await keycloak.loadUserProfile();
      dispatch({
        type: LOGIN,
        payload: {
          user: {
            id: profile.id,
            username: profile.username,
            email: profile.email,
            firstName: profile.firstName,
            lastName: profile.lastName,
            roles: keycloak.tokenParsed?.realm_access?.roles || []
          }
        }
      });
      navigate('/dashboard', { replace: true });
    } catch (e) {
      setError(parseKeycloakError(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Background />
      <GridOverlay />

      <Shell>
        <Fade in timeout={600}>
          <GlassCard  bgOpacity={0.80} aria-labelledby="login-title" role="main">
            {/* Left: Brand & Context */}
            <LeftPane>
              <BrandLogo src={URALogo} alt="Uganda Revenue Authority" />
              <Typography id="login-title" variant="h4" fontWeight={800} sx={{ mt: 2, color: '#0b1b3f', letterSpacing: 0.3 }}>
                URA EACOP Certificate Portal
              </Typography>
              <Typography variant="subtitle1" sx={{ mt: 1, color: '#254a89' }}>
                Sign in to manage certificates, track application status, and access secure services for East African partners.OKAY
              </Typography>

              <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <ChipStat icon={<LoginRoundedIcon />} label="Direct‑grant login" />
                <ChipStat icon={<LockPersonIcon />} label="Secure Login" />
              </Box>

              {isMdUp && (
                <Box sx={{ mt: 5, color: alpha('#0b1b3f', 0.9) }}>
                  <QuickLinks />
                </Box>
              )}
            </LeftPane>

            {/* Right: Auth Card */}
            <RightPane>
               <Accent /> 
              <Box component="section" sx={{ pt: 3 }}>
                <Typography variant="h5" fontWeight={800} sx={{ mb: 1, color: '#15315b' }}>
                  Sign in with TIN & Password
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Enter your URA TIN and password to continue.
                </Typography>

                {error && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                  </Alert>
                )}

                <form onSubmit={doDirectGrant} noValidate>
               <TextField
  label="URA TIN"
  value={username}
  onChange={(e) => setUsername(e.target.value)}
  variant="outlined"
  fullWidth
  margin="normal"
  InputProps={{
    startAdornment: (
      <InputAdornment position="start">
        <LoginRoundedIcon color="primary" />
      </InputAdornment>
    )
  }}
  sx={{
    '& .MuiOutlinedInput-root': {
      '& fieldset': { borderColor: 'primary.main' },            // default
      '&:hover fieldset': { borderColor: 'primary.main' },      // hover
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: 2 } // focus
    },
    // (optional) make the label blue too:
    '& .MuiInputLabel-root': { color: 'primary.main' },
    // (optional) make end/start adornment icons blue if not using color="primary"
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { color: 'primary.main' }
  }}
/>

<TextField
  label="Password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  type={showPassword ? 'text' : 'password'}
  fullWidth
  margin="normal"
  autoComplete="current-password"
  InputProps={{
    endAdornment: (
      <InputAdornment position="end">
        <IconButton
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          onClick={() => setShowPassword((x) => !x)}
          edge="end"
          size="small"
        >
          {showPassword ? <VisibilityOff /> : <Visibility />}
        </IconButton>
      </InputAdornment>
    )
  }}
  sx={{
    '& .MuiOutlinedInput-root': {
      '& fieldset': { borderColor: 'primary.main' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: 2 }
    },
    '& .MuiInputLabel-root': { color: 'primary.main' },
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { color: 'primary.main' }
  }}
/>


                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 0.5 }}>
                    <FormControlLabel
                      control={<Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} />}
                      label={<Typography variant="body2">Remember TIN on this device</Typography>}
                    />
                    <Tooltip title="Reset your eTax password on the URA web portal">
                      <Button
                        component="a"
                        href="https://ura.go.ug/en/etax-login/"
                        target="_blank"
                        rel="noopener"
                        size="small"
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Forgot password?
                      </Button>
                    </Tooltip>
                  </Box>

                  <CardActions sx={{ mt: 1, position: 'relative' }}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={!canSubmit || loading}
                      sx={{
                        py: 1.3,
                        fontWeight: 800,
                        letterSpacing: 0.3,
                        borderRadius: 2,
                        background: 'linear-gradient(90deg,#2264d1 0%,#12c8ed 100%)',
                        boxShadow: '0 8px 28px rgba(34,100,209,0.22)'
                      }}
                    >
                      {loading ? 'Signing in…' : 'Sign In'}
                    </Button>
                    {loading && (
                      <CircularProgress size={28} sx={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)' }} />
                    )}
                  </CardActions>
                </form>

                <Divider sx={{ my: 3 }} />
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Powered by Uganda Revenue Authority — <b>ITID</b>
                  </Typography>
                </Box>
              </Box>
            </RightPane>
          </GlassCard>
        </Fade>
      </Shell>
    </>
  );
}

// ===== Small presentational pieces
function ChipStat({ icon, label }) {
  return (
    <Box sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1,
      px: 1.2,
      py: 0.7,
      borderRadius: 999,
      backgroundColor: alpha('#e7f0ff', 0.8),
      border: `1px solid ${alpha('#cfe0ff', 0.9)}`,
      boxShadow: '0 2px 10px rgba(26,82,165,0.08)'
    }}>
      <Box sx={{ display: 'grid', placeItems: 'center' }}>{icon}</Box>
      <Typography variant="caption" sx={{ color: '#15315b', fontWeight: 700 }}>{label}</Typography>
    </Box>
  );
}

function QuickLinks({ compact = false }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: compact ? '1fr 1fr' : '1fr 1fr', gap: 2 }}>
      <LinkTile
        href="https://www.eacop.com/"
        title="EACOP Site"
        subtitle="Official project website"
        icon={<PublicIcon />}
      />
      <LinkTile
        href="https://www.pau.go.ug/the-east-african-crude-oil-pipeline-eacop-project/"
        title="PAU Site"
        subtitle="Petroleum Authority of Uganda"
        icon={<AccountBalanceIcon />}
      />
    </Box>
  );
}

function LinkTile({ href, title, subtitle, icon }) {
  return (
    <Card
      component="a"
      href={href}
      target="_blank"
      rel="noopener"
      elevation={0}
      sx={{
        p: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        textDecoration: 'none',
        borderRadius: 2,
        border: `1px solid ${alpha('#cfe0ff', 0.9)}`,
        background: 'linear-gradient(180deg, rgba(255,255,255,0.9), rgba(248,252,255,0.9))',
        '&:hover': { boxShadow: '0 8px 24px rgba(12,42,92,0.12)', transform: 'translateY(-1px)' },
        transition: 'all .15s ease'
      }}
    >
      <Box sx={{ display: 'grid', placeItems: 'center' }}>{icon}</Box>
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#15315b' }}>{title}</Typography>
        <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
      </Box>
    </Card>
  );
}

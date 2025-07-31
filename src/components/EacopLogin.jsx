import keycloak from 'keycloak';
import React, { useState } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    Button,
    TextField,
    Avatar,
    IconButton,
    InputAdornment,Tooltip,
    Checkbox,
    FormControlLabel,
    CircularProgress,
    useTheme,
    useMediaQuery,
    Fade
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';

import useAuth from 'hooks/useAuth';
import { LOGIN } from 'contexts/auth-reducer/auth';
import { useNavigate } from 'react-router-dom';
import Link from '@mui/material/Link';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
//import trial2 from 'assets/images/pexels-ian-panelo-10752598.jpg';
//import trial2 from 'assets/images/laptopTestImage.png';
//import trial2 from 'assets/images/pexels-jan-rune-smenes-reite-221584-3192669.jpg';
//import trial2 from 'assets/images/pexels-yury-kim-181374-585418.jpg';
import trial2 from 'assets/images/pexels-jan-rune-smenes-reite-221584-3192669.jpg';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import PublicIcon from '@mui/icons-material/Public';
import SchoolIcon from '@mui/icons-material/School';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import DomainIcon from '@mui/icons-material/Domain';
import Slide from '@mui/material/Slide';
import Divider from '@mui/material/Divider';
import CloseIcon from '@mui/icons-material/Close';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import PhoneInTalkRoundedIcon from '@mui/icons-material/PhoneInTalkRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
const BackgroundImage = styled(Box)(({ theme }) => ({
    position: 'fixed',
    inset: 0,
    zIndex: -1,
    width: '100vw',
    height: '100vh',
    background: `url(${trial2}) center center / cover no-repeat`,
    '&::after': {
        content: '""',
        display: 'block',
        position: 'absolute',
        inset: 0,

        background:
            'linear-gradient(120deg, rgba(26,38,65,0.62) 0%, rgba(24,68,136,0.30) 50%, rgba(44,100,209,0.18) 100%)',
        zIndex: 1,
        pointerEvents: 'none'
    },
    filter: 'brightness(0.94) blur(0px)'
}));


const CenteredContent = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    width: '100vw',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 2,
    [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(2),
    }
}));


const GlassCard = styled(Card)(({ theme }) => ({
    maxWidth: 420,
    borderRadius: 22,
    boxShadow: '0 8px 36px 0 rgba(44, 62, 80, 0.23)',
    background: 'rgba(255,255,255,0.82)',
    backdropFilter: 'blur(12px) saturate(1.08)',
    border: '1.5px solid #e7edfb',
    margin: theme.spacing(3, 0),
}));

const BrandLogo = styled(Avatar)(({ theme }) => ({
    width: 60,
    height: 60,
    marginBottom: theme.spacing(1.5),
    border: '2px solid #e7edfb',
    background: '#fff'
}));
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
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error_description || 'Invalid credentials');
    }
    const { access_token, refresh_token, id_token } = await res.json();
    kc.token = access_token;
    kc.refreshToken = refresh_token;
    kc.idToken = id_token;
    kc.tokenParsed = JSON.parse(atob(access_token.split('.')[1]));
    kc.authenticated = true;
    kc.onTokenExpired = () => kc.updateToken(30);
}
export default function EacopLoginPage() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [navValue, setNavValue] = useState(0);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [remember, setRemember] = useState(true);
    const [loading, setLoading] = useState(false);
    const [hoverUser, setHoverUser] = useState(false);
    const [forgotOpen, setForgotOpen] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { dispatch } = useAuth();
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            await loginDirectGrant({ username, password });
            // startTokenRefresh(); 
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
                        roles: keycloak.tokenParsed.realm_access?.roles || []
                    }
                }
            });
            navigate('/dashboard', { replace: true });
        } catch (err) {
            console.error(err);
            setError(err.message);
            setLoading(false);
        }
    };
    return (
        <Box>
            <BackgroundImage />
            
            <CenteredContent>

                <Fade in>
                    <Box sx={{ mb: 1.5, textAlign: 'center', color: '#fff', zIndex: 3 }}>
                        <Typography
                            variant={isMobile ? "h4" : "h3"}
                            fontWeight={800}
                            sx={{
                                letterSpacing: 1,
                                textShadow: '0 2px 8px rgba(44,62,80,0.16)',
                            }}
                        >
                            EACOP Certificate Portal
                        </Typography>
                        <Typography
                            variant="h6"
                            sx={{
                                mt: 1,
                                maxWidth: 440,
                                mx: 'auto',
                                color: 'rgba(255,255,255,0.92)',
                                textShadow: '0 2px 10px rgba(44,62,80,0.19)'
                            }}
                        >
                            Manage your certificates, track application status, and access secure services for all East African partners.
                        </Typography>
                    </Box>
                </Fade>

                <Fade in>
                    <GlassCard>
                        <CardContent sx={{ py: isMobile ? 3 : 5, px: isMobile ? 2 : 5 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
                                <BrandLogo src={URALogo} />

                                <Typography variant="h4" fontWeight={700} sx={{ mt: 1, color: '#004080' }}>
                                    URA EACOP Certificate System
                                </Typography>
                                <Typography variant="subtitle1" color="text.secondary">
                                    Sign in with your URA TIN & Password
                                </Typography>
                            </Box>
                            <Box
                                component="form"
                                autoComplete="off"
                                onSubmit={handleSubmit}
                                sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
                            >
                                <TextField
                                    label="URA TIN"
                                    autoFocus
                                    required
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    variant="outlined"


                                    size="medium"
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LoginRoundedIcon color="primary" />
                                            </InputAdornment>
                                        )
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            backgroundColor: 'rgba(255,255,255,0.8)'
                                        },
                                        label: { color: '#004080', fontWeight: 500 }
                                    }}
                                />
                                <TextField
                                    label="Password"
                                    required
                                    type={showPw ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    tabIndex={-1}
                                                    onClick={() => setShowPw(x => !x)}
                                                    edge="end"
                                                    aria-label="toggle password visibility"
                                                    size="small"
                                                    sx={{
                                                        color: showPw ? '#1976d2' : '#adb0b7',
                                                        transition: 'color 0.16s'
                                                    }}
                                                >
                                                    {showPw ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            backgroundColor: 'rgba(255,255,255,0.8)'
                                        },
                                        label: { color: '#004080', fontWeight: 500 }
                                    }}
                                />
                                {error && (
                                    <Typography color="error" variant="body2" sx={{ mt: -1, mb: -1 }}>
                                        {error}
                                    </Typography>
                                )}
                                <Box sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    mt: 0.5, mb: 0.5,
                                }}>
                                   
                                    <Button
                                        //href="https://ura.go.ug/en/etax-login/"
                                        onClick={() => setForgotOpen(true)}
                                        target="_blank"
                                        size="small"
                                        sx={{
                                            textTransform: 'none',
                                            fontWeight: 500,
                                            fontSize: 13,
                                            color: '#2264d1'
                                        }}
                                    >
                                        Forgot password?
                                    </Button>
                                </Box>
                                <Box sx={{ position: 'relative', mt: 1 }}>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        fullWidth
                                        size="large"
                                        disabled={loading}
                                        sx={{
                                            fontWeight: 700,
                                            letterSpacing: 1,
                                            fontSize: 17,
                                            py: 1.3,
                                            borderRadius: 2,
                                            background: 'linear-gradient(90deg,#2463eb 30%,#2dcce4 100%)',
                                            boxShadow: '0 2px 14px 0 rgba(33,150,243,0.10)',
                                            transition: 'box-shadow 0.16s,background 0.13s',
                                            '&:hover': {
                                                background: 'linear-gradient(90deg,#2dcce4 20%,#2463eb 100%)',
                                                boxShadow: '0 8px 24px 0 rgba(33,150,243,0.15)'
                                            }
                                        }}
                                    >
                                        {loading ? 'Signing in...' : 'Sign In'}
                                    </Button>
                                    {loading && (
                                        <CircularProgress
                                            size={30}
                                            sx={{
                                                color: '#1976d2',
                                                position: 'absolute',
                                                top: '50%',
                                                left: '50%',
                                                transform: 'translate(-50%,-50%)'
                                            }}
                                        />
                                    )}
                                </Box>
                            </Box>
                            <Box
  sx={{
    mt: 3,
    display: 'flex',
    justifyContent: 'center',
    gap: 6
  }}
>
  <Tooltip title="Go to EACOP Portal">
    <Box
      component="a"
      href="https://www.eacop.com/"
      target="_blank"
      rel="noopener"
      sx={{
        textAlign: 'center',
        color: 'primary.main',
        textDecoration: 'none',
        '&:hover': { opacity: 0.8 }
      }}
    >
      <PublicIcon  sx={{ mb: 0.5 }} />
      <Typography variant="subtitle2" fontWeight={500}>
        EACOP Portal
      </Typography>
    </Box>
  </Tooltip>

  <Tooltip title="Go to PAU Portal">
    <Box
      component="a"
      href="https://www.pau.go.ug/the-east-african-crude-oil-pipeline-eacop-project/"
      target="_blank"
      rel="noopener"
      sx={{
        textAlign: 'center',
        color: 'primary.main',
        textDecoration: 'none',
        '&:hover': { opacity: 0.8 }
      }}
    >
      <AccountBalanceIcon  sx={{ mb: 0.5 }} />
      <Typography variant="subtitle2" fontWeight={500}>
        PAU Portal
      </Typography>
    </Box>
  </Tooltip>
</Box>
         
                            {/* <Box sx={{ mt: 4, textAlign: 'center' }}>
                                <Typography variant="caption" color="text.secondary">
                                    Powered by Uganda Revenue Authority &mdash; <b>ITID</b>
                                </Typography>
                            </Box> */}
                        </CardContent>
                    </GlassCard>
                </Fade>
                <Box
  sx={{
    mt: 0.5,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.85)',    
    py: 2,
    px: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',   
    borderTop: '1px solid rgba(255,255,255,0.3)',
    borderRadius: 1,
    maxWidth: 360,
    mx: 'auto'
  }}
>
  <Typography variant="caption" sx={{ display: 'block', fontStyle: 'italic' }}>
    Powered by Uganda Revenue Authority-ITID
  </Typography>
 
</Box>
<Dialog
  open={forgotOpen}
  onClose={() => setForgotOpen(false)}
  maxWidth="xs"
  fullWidth
  TransitionComponent={Slide}
  TransitionProps={{ direction: 'up' }}
  aria-labelledby="forgot-password-title"
  PaperProps={{
    sx: {
      borderRadius: 4,
      p: 0,
      boxShadow: '0 12px 36px 0 #1976d240, 0 0 0 6px #E3F2FD',
      background: 'linear-gradient(140deg,#f5faff 60%,#e1ecff 100%)',
      overflow: 'hidden'
    }
  }}
>
 
  <Box
    sx={{
      width: '100%',
      height: 7,
      background: 'linear-gradient(90deg,#2264d1,#FFD600 60%,#12c8ed 100%)',
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      boxShadow: '0 2px 8px #2264d126'
    }}
  />
  <DialogTitle
    id="forgot-password-title"
    sx={{
      display: 'flex',
      alignItems: 'center',
      p: 2.2,
      pb: 1,
      fontWeight: 900,
      fontSize: 20,
      color: '#15315b',
      letterSpacing: 0.15
    }}
  >
    <Box
      sx={{
        background: 'linear-gradient(135deg,#1976d2 40%,#FFD600 100%)',
        boxShadow: '0 2px 8px #1976d230',
        borderRadius: '50%',
        width: 38,
        height: 38,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mr: 1.5
      }}
    >
      <SupportAgentIcon sx={{ color: '#fff', fontSize: 24 }} />
    </Box>
    Need Your Password Reset?
    <IconButton
      aria-label="close"
      onClick={() => setForgotOpen(false)}
      sx={{ ml: 'auto', color: '#90a4ae', transition: 'color 0.2s', '&:hover': { color: '#15315b' } }}
      size="small"
    >
      <CloseIcon />
    </IconButton>
  </DialogTitle>
  <Divider />
  <DialogContent sx={{ py: 3, px: 3, background: 'rgba(255,255,255,0.94)' }}>
    <Typography variant="body1" sx={{ mb: 1.7, color: '#163973', fontWeight: 600 }}>
      For security, kindly reset your eTax password from  the <span style={{ color: '#2264d1', fontWeight: 700 }}>URA Web Portal</span>  
   
    </Typography>
   
    <Button
                                        href="https://ura.go.ug/en/etax-login/"
                                       
                                        target="_blank"
                                        size="small"
                                        sx={{
                                            textTransform: 'none',
                                            fontWeight: 500,
                                            fontSize: 13,
                                            color: '#2264d1'
                                        }}
                                    >
                                        Click here to go to web portal 
                                    </Button>
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{
        mt: 1.5,
        mb: 0.5,
        display: 'block',
        fontWeight: 400,
        fontSize: 13,
        letterSpacing: 0.1
      }}
    >
      <InfoOutlinedIcon sx={{ color: '#FFD600', fontSize: 17, mb: '-3px', mr: '3px' }} />
      Password resets are only handled by the IT Help Desk for your account’s security.
    </Typography>
  </DialogContent>
  <DialogActions sx={{ px: 3, pb: 2.5, bgcolor: 'rgba(240,245,250,0.75)' }}>
    <Button
      onClick={() => setForgotOpen(false)}
      variant="contained"
      color="primary"
      size="large"
      sx={{
        borderRadius: 99,
        px: 4,
        fontWeight: 700,
        background: 'linear-gradient(90deg,#2264d1 70%,#12c8ed 100%)',
        boxShadow: '0 2px 10px #1976d233'
      }}
    >
      OK, Got it!
    </Button>
  </DialogActions>
</Dialog>
            </CenteredContent>

    
        </Box>
    );
}

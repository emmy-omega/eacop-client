// src/components/EacopLoginPage.jsx
import React, { useState } from 'react';
import {
    Box,
    Grid,
    Typography,
    Button,
    IconButton,
    Tooltip,
    TextField,
    Avatar,
    CircularProgress,
    Card,
    CardContent
} from '@mui/material';
import { styled } from '@mui/material/styles';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useNavigate } from 'react-router-dom';

import keycloak from 'keycloak';
import useAuth from 'hooks/useAuth';
import { LOGIN } from 'contexts/auth-reducer/auth';

import pipelineMap from 'assets/images/eacop_client_background_image.png';
import trial2 from 'assets/images/eacop background3.png';
import oil2 from 'assets/images/uganda_oil.png';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

// Carousel slides
const slides = [
    { img: pipelineMap, caption: 'Your gateway to managing EACOP certificates online' },
    { img: trial2, caption: 'Easily apply, upload documents, track status, and pay fees—all in one portal' },
    { img: oil2, caption: 'Secure portal serving five East African nations' }
];

// Full‐viewport container
const FullContainer = styled(Box)({
    height: '100vh',
    width: '100vw',
    backgroundColor: '#e3e8ef',
    display: 'flex',
    alignItems: 'stretch',
    justifyContent: 'stretch',
    overflow: 'hidden'
});

// Carousel image box
const ImgBox = styled(Box)({
    width: '100%',
    height: '90%',
    backgroundSize: 'cover',
    backgroundPosition: 'center'
});

// Glass-effect card with gradient border
const GlassCard = styled(Card)(({ theme }) => ({
    backdropFilter: 'blur(12px)',
    backgroundColor: 'rgba(255,255,255,0.15)',
    border: '2px solid transparent',
    borderImage: 'linear-gradient(45deg, #004080, #0055a5) 1',
    borderRadius: theme.shape.borderRadius * 2,
    boxShadow: theme.shadows[5],
    width: '300%',
    maxWidth: 500,
    margin: 'auto'
}));

// Direct-grant login helper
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
    const [slideIndex, setSlideIndex] = useState(0);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [hoverUser, setHoverUser] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const { dispatch } = useAuth();

    // Carousel controls
    const prevSlide = () => setSlideIndex(i => (i - 1 + slides.length) % slides.length);
    const nextSlide = () => setSlideIndex(i => (i + 1) % slides.length);

    // Login submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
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
        <FullContainer>
            <Grid container sx={{ height: '100%' }}>
                {/* Left: Carousel & Links */}
                <Grid
                    item xs={12} md={5}
                    sx={{ display: 'flex', flexDirection: 'column', bgcolor: '#f0f4fa' }}
                >
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                        <Button
                            href="https://ura.go.ug/en/"
                            target="_blank"
                            sx={{ color: '#004080', '&:hover': { bgcolor: 'rgba(0,64,128,0.1)' } }}
                        >
                            HOME
                        </Button>
                        <Button
                            href="https://ura.go.ug/en/domestic-taxes/tin-application/"
                            target="_blank"
                            sx={{ color: '#004080', '&:hover': { bgcolor: 'rgba(0,64,128,0.1)' } }}
                        >
                            APPLY FOR TIN
                        </Button>
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <ImgBox sx={{ backgroundImage: `url(${slides[slideIndex].img})` }} />
                        <Box sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(0,0,0,0.6)' }}>
                            <Typography variant="h6" color="#fff">
                                {slides[slideIndex].caption}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                                <Button size="small" onClick={prevSlide} sx={{ color: '#fff', mr: 1 }}>
                                    ‹ Prev
                                </Button>
                                <Button size="small" onClick={nextSlide} sx={{ color: '#fff' }}>
                                    Next ›
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                </Grid>

                {/* Right: Login */}
                <Grid
                    item xs={12} md={7}
                    sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}
                >
                    <GlassCard>
                        <CardContent sx={{ p: 4 }}>
                            <Box sx={{ textAlign: 'center', mb: 3 }}>
                                <Avatar
                                    src={URALogo}
                                    alt="URA Logo"
                                    sx={{ width: 80, height: 80, mx: 'auto' }}
                                />
                                <Typography variant="h4" fontWeight={700} sx={{ mt: 1, color: '#004080' }}>
                                    EACOP Certificate System
                                </Typography>
                                <Typography variant="subtitle1" color="text.secondary">
                                    Sign in with your URA TIN & Password
                                </Typography>
                            </Box>
                            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
                                <TextField
                                    label="Username (TIN)"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    required
                                    fullWidth
                                    onMouseEnter={() => setHoverUser(true)}
                                    onMouseLeave={() => setHoverUser(false)}
                                    helperText={hoverUser ? 'Use your official URA TIN' : ' '}
                                    FormHelperTextProps={{ sx: { color: '#004080' } }}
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
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required
                                    fullWidth
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            backgroundColor: 'rgba(255,255,255,0.8)'
                                        },
                                        label: { color: '#004080', fontWeight: 500 }
                                    }}
                                />
                                {error && (
                                    <Typography color="error" variant="body2">
                                        {error}
                                    </Typography>
                                )}
                                <Box sx={{ position: 'relative', mt: 1 }}>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        fullWidth
                                        disabled={loading}
                                        sx={{
                                            py: 1.5,
                                            fontWeight: 600,
                                            borderRadius: 2,
                                            background: 'linear-gradient(45deg, #004080, #0055a5)',
                                            '&:hover': {
                                                background: 'linear-gradient(45deg, #0055a5, #004080)'
                                            }
                                        }}
                                    >
                                        {loading ? 'Signing in…' : 'Sign In'}
                                    </Button>
                                    {loading && (
                                        <CircularProgress
                                            size={24}
                                            sx={{
                                                color: '#fff',
                                                position: 'absolute',
                                                top: '50%',
                                                left: '50%',
                                                transform: 'translate(-50%,-50%)'
                                            }}
                                        />
                                    )}
                                </Box>
                            </Box>
                            <Box sx={{ mt: 2, textAlign: 'right' }}>
                                <Tooltip title="Use your URA TIN & password. If forgotten, visit your nearest URA service center.">
                                    <IconButton>
                                        <InfoOutlinedIcon color="primary" />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </CardContent>
                    </GlassCard>
                </Grid>
            </Grid>
        </FullContainer>
    );
}

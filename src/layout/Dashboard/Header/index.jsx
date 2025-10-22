

import React, { useMemo, useRef, useEffect } from 'react';

import { useTheme, styled, keyframes } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import IconButton from 'components/@extended/IconButton';

import useConfig from 'hooks/useConfig';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import { MenuOrientation, ThemeMode, DRAWER_WIDTH, MINI_DRAWER_WIDTH } from 'config';

import MenuFoldOutlined from '@ant-design/icons/MenuFoldOutlined';
import MenuUnfoldOutlined from '@ant-design/icons/MenuUnfoldOutlined';

import AppBarStyled from './AppBarStyled';
import HeaderContent from './HeaderContent';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import URAEACOPLogo from 'assets/images/EacopLogo.png';

import useAuth from 'hooks/useAuth';

const gradientShift = keyframes`
  0%   { background-position: 0% 50% }
  50%  { background-position: 100% 50% }
  100% { background-position: 0% 50% }
`;

const crossfade = keyframes`
  0%, 45%   { opacity: 1; }
  50%, 95%  { opacity: 0; }
  100%      { opacity: 1; }
`;

const floatIn = keyframes`
  from { opacity: 0; transform: translateY(-4px); }
  to   { opacity: 1; transform: translateY(0); }
`;


const LogoWrap = styled(Box)(({ theme }) => ({
  position: 'relative',
  width: 120,
  height: 36,
  display: 'grid',
  placeItems: 'center',
  overflow: 'hidden',
  borderRadius: 8,
  cursor: 'pointer',
  '& img': {
    position: 'absolute',
    height: '100%',
    width: 'auto',
    objectFit: 'contain',
    transition: 'transform .25s ease',
    userSelect: 'none',
    pointerEvents: 'none'
  },
  '&:hover img': { transform: 'scale(1.04)' },
  '&:hover .logo-ura, &:hover .logo-eacop': { animationPlayState: 'paused' }
}));

const URAImg = styled('img')(({ theme }) => ({
  zIndex: 2,
  animation: `${crossfade} 8s infinite ease-in-out`
}));

const EACOPImg = styled('img')(({ theme }) => ({
  zIndex: 1,
  opacity: 0,
  animation: `${crossfade} 8s -4s infinite ease-in-out`
}));


const GlassPill = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '6px 10px',
  borderRadius: 999,
  background: 'rgba(255,255,255,0.12)',
  border: '1px solid rgba(255,255,255,0.25)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
  animation: `${floatIn} .4s ease both`,
  transition: 'transform .2s ease, background .3s ease',
  whiteSpace: 'nowrap',
  flex: '0 1 auto',        // ← allow shrinking
  minWidth: 0,  
  '&:hover': {
    transform: 'translateY(-1px)',
    background: 'rgba(255,255,255,0.16)'
  }
}));


const StatusDot = styled('span')(({ theme }) => ({
  display: 'inline-block',
  width: 8,
  height: 8,
  borderRadius: '50%',
  background: theme.palette.success.main,
  boxShadow: `0 0 0 3px ${theme.palette.success.main}22`
}));

export default function Header() {
  const theme = useTheme();
  const downLG = useMediaQuery(theme.breakpoints.down('lg'));
  const { user, isLoggedIn } = useAuth();


  if (!isLoggedIn || !user) return null;

  const { mode, menuOrientation } = useConfig();
   const { menuMaster } = useGetMenuMaster();
   // default to closed until state arrives
   const drawerOpen = (menuMaster?.isDashboardDrawerOpened ?? false);
  
   // 1) close the menu once on first load
   const booted = useRef(false);
   useEffect(() => {
     if (!booted.current) {
       handlerDrawerOpen(false);
       booted.current = true;
     }
   }, []);
  const isHorizontal = menuOrientation === MenuOrientation.HORIZONTAL && !downLG;
  const iconBackColor = mode === ThemeMode.DARK ? 'background.default' : 'grey.100';

  const headerContent = useMemo(() => <HeaderContent />, []);

  const firstName = user.firstName || user.given_name || user.username || '';
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'User';

  const initials = useMemo(() => {
    const base = fullName.trim();
    if (!base) return 'U';
    const parts = base.split(' ').filter(Boolean);
    const [a = '', b = ''] = [parts[0], parts[1]];
    return (a[0] || '').toUpperCase() + (b[0] || '').toUpperCase();
  }, [fullName]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

 
  const mainHeader = (
    <Toolbar
      sx={{
        px: { xs: 1, sm: 2 },
        minHeight: 64,
        transition: 'min-height 0.3s ease'
      }}
    >
      
      {!isHorizontal && (
        <Tooltip title={drawerOpen ? 'Close Menu' : 'Open Menu'} arrow>
          {/* <IconButton
            aria-label="toggle drawer"
            onClick={() => handlerDrawerOpen(!drawerOpen)}
            edge="start"
            variant="light"
            sx={{
              color: 'text.primary',
              bgcolor: drawerOpen ? 'transparent' : iconBackColor,
              ml: { xs: 0, lg: -1 },
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'scale(1.05)' }
            }}
          >
            {!drawerOpen ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </IconButton> */}
        </Tooltip>
      )}

      
      <Stack direction="row" alignItems="center" spacing={1} sx={{ ml: { xs: 1, lg: 0 } }}>
        <LogoWrap aria-label="URA / EACOP">
          <URAImg src={URALogo} alt="Uganda Revenue Authority" className="logo-ura" />
          <EACOPImg src={URAEACOPLogo} alt="EACOP" className="logo-eacop" />
        </LogoWrap>
      </Stack>

     
      <Box sx={{ flex: '1 1 0%', minWidth: { xs: 180, sm: 300, md: 350 }  }}>
      {/* flexGrow: 1, minWidth: { xs: 180, sm: 360, md: 520 } */}
        <Tooltip title="East African Crude Oil Pipeline Certificate Applications" arrow>
          <Typography
            variant="h5"
            sx={{
              textAlign: 'center',
              fontWeight: 800,
              letterSpacing: 0.3,
              textTransform: 'uppercase',
              lineHeight: 1.2,
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.95), rgb(225, 230, 170), rgba(255,255,255,0.95))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            URA • EACOP Certificate Applications
          </Typography>
        </Tooltip>

       
        <Box
          sx={{
            mt: 0.5,
            mx: 'auto',
            height: 3,
            width: 220,
            borderRadius: 2,
            background: 'linear-gradient(90deg, #F6E94F 0%, #2E6ACB 50%, #7EC8F1 100%)',
            boxShadow: '0 1px 8px rgba(0,0,0,0.12)'
          }}
        />
      </Box>

  
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Box
          sx={{
            display: { xs: 'none', sm: 'flex' },
            alignItems: 'center'
          }}
        >
          <Tooltip title={`${fullName}${user.email ? ` • ${user.email}` : ''}`} arrow>
            <GlassPill>
              <Avatar
                sx={{
                  width: 26,
                  height: 26,
                  fontSize: 12,
                  bgcolor: 'primary.light',
                  color: 'primary.contrastText',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                }}
                src={user?.picture || user?.photoUrl || ''}
              >
                {initials}
              </Avatar>
              <Typography
          variant="body2"
          sx={{
            fontWeight: 700,
            color: '#fff',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '100%' 
          }}
        >
                {greeting}, {firstName}
              </Typography>
              <StatusDot />
            </GlassPill>
          </Tooltip>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>{headerContent}</Box>
      </Box>
    </Toolbar>
  );


  const appBarProps = {
    position: 'fixed',
    color: 'inherit',
    elevation: 0,
    sx: {
      background: 'linear-gradient(120deg, #002F6C 0%, #1E4F91 35%, #2E6ACB 65%, #7EC8F1 100%)',
      backgroundSize: '200% 200%',
      animation: `${gradientShift} 16s ease infinite`,
      boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
      borderBottom: '5px solid',
      borderBottomColor: 'divider',
      zIndex: 1200,
      width: isHorizontal
        ? '100%'
        : { xs: '100%', lg: drawerOpen ? `calc(100% - ${DRAWER_WIDTH}px)` : `calc(100% - ${MINI_DRAWER_WIDTH}px)` }
    }
  };

  return (
    <>
      {!downLG ? (
        <AppBarStyled open={drawerOpen} {...appBarProps}>
          {mainHeader}
        </AppBarStyled>
      ) : (
        <AppBar {...appBarProps}>{mainHeader}</AppBar>
      )}
    </>
  );
}

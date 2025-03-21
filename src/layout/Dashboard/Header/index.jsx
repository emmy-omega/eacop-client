import { useMemo } from 'react';


import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';

import AppBarStyled from './AppBarStyled';
import HeaderContent from './HeaderContent';
import IconButton from 'components/@extended/IconButton';

import useConfig from 'hooks/useConfig';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import { MenuOrientation, ThemeMode, DRAWER_WIDTH, MINI_DRAWER_WIDTH } from 'config';


import MenuFoldOutlined from '@ant-design/icons/MenuFoldOutlined';
import MenuUnfoldOutlined from '@ant-design/icons/MenuUnfoldOutlined';

import { LOGOUT } from 'contexts/auth-reducer/actions';
import keycloak from 'keycloak';


export default function Header() {
  const theme = useTheme();
  const downLG = useMediaQuery(theme.breakpoints.down('lg'));
  const { mode, menuOrientation } = useConfig();
  const handleLogout = async () => {
    try {

      navigate('/dashboard', { replace: true });

      setTimeout(() => {
        keycloak.logout();
        dispatch({
          type: LOGOUT,
          isLoggedIn: false,
          isInitialized: false
        });
      }, 100);
    } catch (err) {
      console.error(err);
    }
  };

  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  const isHorizontal = menuOrientation === MenuOrientation.HORIZONTAL && !downLG;


  const headerContent = useMemo(() => <HeaderContent />, []);

  const iconBackColor = mode === ThemeMode.DARK ? 'background.default' : 'grey.100';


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
          <IconButton
            aria-label="toggle drawer"
            onClick={() => handlerDrawerOpen(!drawerOpen)}
            edge="start"
            variant="light"
            sx={{
              color: 'text.primary',
              bgcolor: drawerOpen ? 'transparent' : iconBackColor,
              ml: { xs: 0, lg: -1 },
              transition: 'transform 0.3s ease',
              '&:hover': {
                transform: 'scale(1.05)'
              }
            }}
          >
            {!drawerOpen ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </IconButton>
        </Tooltip>
      )}


      <Box sx={{ flexGrow: 1, ml: { xs: 1, lg: -10 }, minWidth: { xs: 200, sm: 400, md: 600 } }}>
        <Typography
          variant="h5"
          sx={{
            color: 'white',
            fontWeight: 'bold',
            textAlign: 'center',
            textTransform: 'uppercase',
            background: 'linear-gradient(to right, rgb(225, 230, 170), rgb(255, 255, 255))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            whiteSpace: 'nowrap'
          }}
        >URA EACOP CERTIFICATE APPLICATIONS
          {/* EAST AFRICAN CRUDE OIL PIPELINE Management System */}
        </Typography>
      </Box>


      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>


        {headerContent}
      </Box>
    </Toolbar>
  );


  const appBar = {
    position: 'fixed',
    color: 'inherit',
    elevation: 0,
    sx: {
      background: '#003366',
      boxShadow: '0 4px 100px rgba(0, 0, 0, 0.15)',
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
        <AppBarStyled open={drawerOpen} {...appBar}>
          {mainHeader}
        </AppBarStyled>
      ) : (
        <AppBar {...appBar}>{mainHeader}</AppBar>
      )}
    </>
  );
}

import { useMemo } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import LogoutOutlined from '@ant-design/icons/LogoutOutlined';
import AppBarStyled from './AppBarStyled';
import HeaderContent from './HeaderContent';
import IconButton from 'components/@extended/IconButton';

import useConfig from 'hooks/useConfig';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import { MenuOrientation, ThemeMode, DRAWER_WIDTH, MINI_DRAWER_WIDTH } from 'config';

// assets
import MenuFoldOutlined from '@ant-design/icons/MenuFoldOutlined';
import MenuUnfoldOutlined from '@ant-design/icons/MenuUnfoldOutlined';

import { LOGOUT } from 'contexts/auth-reducer/actions';
import keycloak from 'keycloak';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

export default function Header() {
  const theme = useTheme();
  const downLG = useMediaQuery(theme.breakpoints.down('lg'));
  const { mode, menuOrientation } = useConfig();
  const handleLogout = async () => {
    try {
      // Clear the routing path by navigating to '/dashboard'
      navigate('/dashboard', { replace: true });
      // Delay logout slightly to ensure the navigation occurs first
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

  // Header content (if any additional header content is needed)
  const headerContent = useMemo(() => <HeaderContent />, []);

  const iconBackColor = mode === ThemeMode.DARK ? 'background.default' : 'grey.100';

  // Main header with title spanning across and additional icons on the right
  const mainHeader = (
    <Toolbar
      sx={{
        px: { xs: 1, sm: 2 },
        minHeight: 64,
        transition: 'min-height 0.3s ease'
      }}
    >
      {/* Drawer Toggle Button with tooltip */}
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

      {/* Title Box */}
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
        >
          EAST AFRICAN CRUDE OIL PIPELINE Management System
        </Typography>
      </Box>

      {/* Right-side action icons */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* <Tooltip title="Notifications" arrow>
          <IconButton
            sx={{
              p: 1,
              bgcolor: 'transparent',
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'scale(1.1)' }
            }}
            aria-label="show notifications"
          >
            <NotificationsNoneOutlinedIcon sx={{ fontSize: 28, color: 'white' }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Settings" arrow>
          <IconButton
            sx={{
              p: 1,
              bgcolor: 'transparent',
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'scale(1.1)' }
            }}
            aria-label="open settings"
          >
            <SettingsOutlinedIcon sx={{ fontSize: 28, color: 'white' }} />
          </IconButton>
        </Tooltip> */}

        {headerContent}
      </Box>
    </Toolbar>
  );

  // App-bar params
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

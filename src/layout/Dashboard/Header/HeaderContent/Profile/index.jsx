import PropTypes from 'prop-types';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import CardContent from '@mui/material/CardContent';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// project import
import Avatar from 'components/@extended/Avatar';
import MainCard from 'components/MainCard';
import Transitions from 'components/@extended/Transitions';
import IconButton from 'components/@extended/IconButton';

import { ThemeMode } from 'config';
import useAuth from 'hooks/useAuth';

// assets
import LogoutOutlined from '@ant-design/icons/LogoutOutlined';
import gender1 from 'assets/images/users/gender1.png'
import avatar1 from 'assets/images/users/avatar-1.png';
import { LOGOUT } from 'contexts/auth-reducer/actions';
import keycloak from 'keycloak';

// TabPanel wrapper
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && children}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  value: PropTypes.number,
  index: PropTypes.number,
  other: PropTypes.any
};

// ==============================|| HEADER CONTENT - PROFILE ||============================== //

export default function Profile() {
  const theme = useTheme();
  const { state, dispatch } = useAuth();
  const user = state.user;
  const navigate = useNavigate();

  const defaultRoles = ["offline_access", "uma_authorization", "default-roles-pdu-auction"];
  const roleMapping = {
    auction_manager: "Auction Manager",
    handling_officer: "Handling Officer",
    system_admin: "PDU Administrator"
  };

  const filteredRoles = user.roles
    .filter(role => !defaultRoles.includes(role))
    .map(role => roleMapping[role] || role);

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

  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);
  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const iconBackColorOpen = theme.palette.mode === ThemeMode.DARK ? 'background.default' : 'grey.100';

  return (
    <Box sx={{ flexShrink: 0, ml: 0.75 }}>
      <ButtonBase
        sx={{
          p: 1,
          bgcolor: open ? iconBackColorOpen : 'transparent',
          borderRadius: 2,
          transition: 'background-color 0.3s ease, transform 0.3s ease',
          '&:hover': {
            bgcolor: theme.palette.mode === ThemeMode.DARK ? 'secondary.light' : 'secondary.lighter',
            transform: 'scale(1.02)'
          },
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.secondary.dark}`,
            outlineOffset: 2
          }
        }}
        aria-label="open profile"
        ref={anchorRef}
        aria-controls={open ? 'profile-grow' : undefined}
        aria-haspopup="true"
        onClick={handleToggle}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 1 }}>
          <Avatar
            alt="profile user"
            src={gender1}
            sx={{ width: 40, height: 40 }}
          />
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Typography
              variant="subtitle1"
              sx={{ textTransform: 'capitalize', color: 'black', fontWeight: 600 }}
            >
              {user.firstName} {user.lastName}
            </Typography>
            <Typography variant="body2" sx={{ color: 'black' }}>
              {filteredRoles.join(', ')}
            </Typography>
          </Box>
        </Stack>
      </ButtonBase>

      <Popper
        placement="bottom-end"
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        popperOptions={{
          modifiers: [
            {
              name: 'offset',
              options: {
                offset: [0, 9]
              }
            }
          ]
        }}
      >
        {({ TransitionProps }) => (
          <Transitions type="grow" position="top-right" in={open} {...TransitionProps}>
            <Paper
              sx={{
                boxShadow: theme.customShadows.z1,
                width: 290,
                minWidth: 240,
                maxWidth: { xs: 250, md: 290 },
                borderRadius: '12px',
                overflow: 'hidden'
              }}
            >
              <ClickAwayListener onClickAway={handleClose}>
                <MainCard elevation={0} border={false} content={false}>
                  {/* Top Section with Subtle Gradient */}
                  <Box
                    sx={{
                      p: 2.5,
                      background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                      color: '#ffffff'
                    }}
                  >
                    <Grid container spacing={1} alignItems="center">
                      <Grid item>
                        <Avatar
                          alt="profile user"
                          src={gender1}
                          sx={{
                            width: 40,
                            height: 40,
                            border: '2px solid #ffffff'
                          }}
                        />
                      </Grid>
                      <Grid item xs>
                        <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                          {user.firstName} {user.lastName}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Logged in as {user?.username}
                        </Typography>
                      </Grid>
                      <Grid item>
                        <Tooltip title="Logout" arrow>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={handleLogout}
                            startIcon={<LogoutOutlined />}
                            sx={{
                              backgroundColor: '#ff5252', // bright color for logout
                              color: '#ffffff',
                              textTransform: 'none',
                              '&:hover': {
                                backgroundColor: '#ff1744'
                              }
                            }}
                          >
                            Logout
                          </Button>
                        </Tooltip>
                      </Grid>
                    </Grid>
                  </Box>
                </MainCard>
              </ClickAwayListener>
            </Paper>
          </Transitions>
        )}
      </Popper>
    </Box>
  );
}

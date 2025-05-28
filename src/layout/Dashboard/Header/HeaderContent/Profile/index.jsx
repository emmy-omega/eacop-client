// src/layout/Profile.jsx
import PropTypes from 'prop-types';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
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
import gender1 from 'assets/images/users/gender1.png';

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
  index: PropTypes.number
};

export default function Profile() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isLoggedIn, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);

  if (!isLoggedIn || !user) {
    return null;
  }

  // Map and filter roles
  const defaultRoles = ['offline_access', 'uma_authorization', 'default-roles-pdu-auction'];
  const roleMapping = {
    auction_manager: 'Auction Manager',
    handling_officer: 'Handling Officer',
    system_admin: 'PDU Administrator'
  };

  const filteredRoles = user.roles
    .filter((r) => !defaultRoles.includes(r))
    .map((r) => roleMapping[r] || r);

  const fullName = `${user.firstName} ${user.lastName}`;

  const handleToggle = () => setOpen((prev) => !prev);
  const handleClose = (event) => {
    if (anchorRef.current?.contains(event.target)) return;
    setOpen(false);
  };

  const handleLogout = () => {
    // navigate back to dashboard (or login) then call context logout
    navigate('/dashboard', { replace: true });
    setTimeout(logout, 100);
  };

  const iconBackColorOpen =
    theme.palette.mode === ThemeMode.DARK ? 'background.default' : 'grey.100';

  return (
    <Box sx={{ flexShrink: 0, ml: 0.75 }}>
      <Grid item>
        <Tooltip title="Logout" arrow>
          <Button
            ref={anchorRef}
            variant="contained"
            size="small"
            onClick={handleLogout}
            startIcon={<LogoutOutlined />}
            sx={{
              backgroundColor: '#ff5252',
              color: '#fff',
              textTransform: 'none',
              '&:hover': { backgroundColor: '#ff1744' }
            }}
          >
            Logout
          </Button>
        </Tooltip>
      </Grid>

      <Popper
        placement="bottom-end"
        open={open}
        anchorEl={anchorRef.current}
        transition
        disablePortal
        popperOptions={{
          modifiers: [{ name: 'offset', options: { offset: [0, 9] } }]
        }}
      >
        {({ TransitionProps }) => (
          <Transitions type="grow" in={open} {...TransitionProps}>
            <Paper
              sx={{
                boxShadow: theme.customShadows.z1,
                width: 290,
                borderRadius: '12px',
                overflow: 'hidden'
              }}
            >
              <ClickAwayListener onClickAway={handleClose}>
                <MainCard elevation={0} border={false} content={false}>
                  <Box
                    sx={{
                      p: 2.5,
                      background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                      color: '#fff'
                    }}
                  >
                    <Grid container spacing={1} alignItems="center">
                      <Grid item>
                        <Avatar
                          alt="profile user"
                          src={gender1}
                          sx={{ width: 40, height: 40, border: '2px solid #fff' }}
                        />
                      </Grid>
                      <Grid item xs>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          {fullName}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Logged in as {user.username}
                        </Typography>
                      </Grid>
                      <Grid item>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={handleLogout}
                          startIcon={<LogoutOutlined />}
                          sx={{
                            backgroundColor: '#ff5252',
                            color: '#fff',
                            textTransform: 'none',
                            '&:hover': { backgroundColor: '#ff1744' }
                          }}
                        >
                          Logout
                        </Button>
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

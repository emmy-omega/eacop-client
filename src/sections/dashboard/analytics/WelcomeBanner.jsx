// src/layout/WelcomeBanner.jsx
import React from 'react';
import {
  Paper,
  Box,
  Typography,
  Button,
  useTheme
} from '@mui/material';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import URAEACOPLogo from 'assets/images/ura_eacop_logo.png';
import useAuth from 'hooks/useAuth';

export default function WelcomeBanner() {
  const theme = useTheme();
  const { user, isLoggedIn, logout } = useAuth();

  // Don't render until we have a logged-in user
  if (!isLoggedIn || !user) {
    return null;
  }

  // Exclude these Keycloak/system roles
  const defaultRoles = ['offline_access', 'uma_authorization', 'default-roles-eacop'];

  const roleMapping = {
    EACOP_L1_Client: 'EACOP CLIENT',
    EACOP_L2_Client: 'L2 SUPPLIER',
    admin: 'SYSTEM ADMINISTRATOR',
    EACOP_approver: 'EACOP ADMINISTRATOR',
    verifier: 'URA PETROLEUM STAFF',
    approver: 'URA PETROLEUM APPROVER'
  };

  // Filter and map roles
  const filteredRoles = (user.roles || [])
    .filter((r) => !defaultRoles.includes(r))
    .map((r) => roleMapping[r] || r.toUpperCase())
    .join(', ');

  // Build the display name
  const fullName = [user.firstName, user.lastName]
    .filter(Boolean)
    .join(' ') || user.username;

  const handleLogout = () => {
    logout();
  };

  return (
    <Paper
      elevation={2}
      sx={{
        px: 3,
        py: 2,
        mb: 3,
        borderRadius: 2,
        display: 'flex',
        alignItems: 'center',
        backgroundColor: theme.palette.primary.dark,
        color: theme.palette.common.white
      }}
    >
      {/* Left logos and welcome */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box component="img" src={URALogo} alt="URA Logo" sx={{ width: 48, height: 48 }} />
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Welcome back,
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {fullName}
        </Typography>
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      {/* Roles */}
      {filteredRoles && (
        <Box sx={{ textAlign: 'right', mr: 3 }}>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            {filteredRoles}
          </Typography>
        </Box>
      )}

      {/* Logout button */}
      <Button
        size="small"
        variant="outlined"
        startIcon={<ExitToAppIcon />}
        onClick={handleLogout}
        sx={{
          color: theme.palette.common.white,
          borderColor: theme.palette.common.white,
          '&:hover': {
            backgroundColor: theme.palette.primary.light,
            borderColor: theme.palette.primary.light
          }
        }}
      >
        Logout
      </Button>

      {/* Right logo */}
      <Box sx={{ ml: 3 }}>
        <Box component="img" src={URAEACOPLogo} alt="URA EACOP Logo" sx={{ height: 48 }} />
      </Box>
    </Paper>
  );
}

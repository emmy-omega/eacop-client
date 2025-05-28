// src/layout/NavUser.jsx
import React from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import useAuth from 'hooks/useAuth';
import { useGetMenuMaster } from 'api/menu';

// ==============================|| DRAWER - USER ||============================== //

export default function NavUser() {
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  // Grab user directly from auth context
  const { user, isLoggedIn } = useAuth();

  // If not logged in or user not loaded yet, render nothing (or a loader)
  if (!isLoggedIn || !user) {
    return null;
  }

  // Define default system roles that should be excluded
  const defaultRoles = ['offline_access', 'uma_authorization', 'default-roles-eacop'];
  // Map specific role values to friendly names
  const roleMapping = {
    EACOP_L1_Client: 'L1 SUPPLIER',
    EACOP_L2_Client: 'L2 SUPPLIER',
    system_admin: 'PDU ADMINISTRATOR'
  };

  // Filter the user's roles and map them to friendly names (uppercase)
  const filteredRoles = user.roles
    .filter(role => !defaultRoles.includes(role))
    .map(role => roleMapping[role] || role.toUpperCase());

  // Full name in uppercase
  const fullName = `${user.firstName} ${user.lastName}`.toUpperCase();

  return (
    <Box
      sx={{
        p: { xs: 1, md: 1 },
        mb: 1,
        borderRadius: '12px',
        border: '1px solid',
        borderColor: 'divider',
        background: '#003366',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        '&:hover': {
          transform: 'scale(1.02)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
        }
      }}
    >
      <List disablePadding sx={{ width: '100%' }}>
        <ListItem
          disablePadding
          sx={{
            width: '40%',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' }
          }}
        >
          <ListItemText
            primary={fullName}
            primaryTypographyProps={{
              variant: 'h6',
              fontWeight: 'bold',
              color: '#FFFFFF',
              textTransform: 'uppercase'
            }}
            secondaryTypographyProps={{
              component: 'div',
              color: 'rgba(255,255,255,0.75)',
              textTransform: 'uppercase'
            }}
            secondary={
              <Box sx={{ mt: { xs: 1, sm: 0 } }}>
                {filteredRoles.map((role, idx) => (
                  <Box
                    key={idx}
                    component="span"
                    sx={{
                      display: 'block',
                      fontSize: '0.8rem',
                      color: 'rgba(255,255,255,0.75)',
                      textTransform: 'uppercase'
                    }}
                  >
                    {role}
                  </Box>
                ))}
              </Box>
            }
          />
        </ListItem>
      </List>
    </Box>
  );
}

// layout/Dashboard/index.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';

import Header from './Header';
import Footer from './Footer';
import Breadcrumbs from 'components/@extended/Breadcrumbs';
import AuthGuard from 'utils/route-guard/AuthGuard';

import useConfig from 'hooks/useConfig';

export default function DashboardLayout() {
  // If you use this "container" flag to control page padding, keep it.
  const { container } = useConfig();

  return (
    <AuthGuard>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
        {/* Full-width header (fixed AppBar inside) */}
        <Header />

       
        <Box component="main" sx={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column' }}>
         
          <Toolbar />

          <Container
            maxWidth={false} 
            sx={{
              ...(container && { px: { xs: 0, sm: 2 } }),
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              position: 'relative'
            }}
          >
            <Breadcrumbs />

            
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <Outlet />
            </Box>

            {/* <Footer /> */}
          </Container>
        </Box>
      </Box>
    </AuthGuard>
  );
}

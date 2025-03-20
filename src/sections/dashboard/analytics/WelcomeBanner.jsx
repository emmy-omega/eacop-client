import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

import Box from '@mui/material/Box';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import { Paper } from '@mui/material';
import useAuth from 'hooks/useAuth';

export default function WelcomeBanner() {
  const { state, dispatch } = useAuth();
  const user = state.user;
  return (
    <>
      <br />
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },
          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#003366',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box>
          <Typography variant="h4" component="div" sx={{ flexGrow: 1, color: '#ffffff' }}>
            Welcome,  {user.firstName} {user.lastName}!
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px', color: '#ffffff' }}>
            Your one-stop dashboard for managing EACOP Transactions,Certificates and Applications.
          </Typography>
        </Box>

        {/* Right Side Image or Icon */}
        <Box
          sx={{
            width: '5%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="70" />
        </Box>
      </Paper>

    </>
  );
}

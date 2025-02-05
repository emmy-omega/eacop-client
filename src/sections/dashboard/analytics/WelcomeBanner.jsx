import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

import Box from '@mui/material/Box';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import { Paper } from '@mui/material';

export default function WelcomeBanner() {
  return (
    <>
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },

          mb: 2,
          borderRadius: '5px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          // Light blue gradient background
          background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          // Slight hover effect for a dynamic feel
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        {/* Left Side Content */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            URA Assets Disposal Dashboard
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Streamline your disposal processes with ease and efficiency. Here, you can manage assets, track disposal requests, and monitor
            approvals seamlessly.
          </Typography>
          <Button
            variant="contained"
            sx={{
              marginTop: '16px',
              backgroundColor: '#1e90ff',
              color: '#ffffff',
              '&:hover': {
                backgroundColor: '#1565c0'
              }
            }}
          >
            Explore Auctions
          </Button>
        </Box>

        {/* Right Side Image or Icon */}
        <Box
          sx={{
            width: '40%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="120" />
        </Box>
      </Paper>

    </>
  );
}

// material-ui
import { useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';

// project import
import MainCard from 'components/MainCard';
import { ThemeDirection, ThemeMode } from 'config';

//asset
import WelcomeImage from 'assets/images/analytics/welcome-banner.png';
import WelcomeImageArrow from 'assets/images/analytics/welcome-arrow.png';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
// ==============================|| ANALYTICS - WELCOME ||============================== //

export default function WelcomeBanner() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        background: 'linear-gradient(to right,rgb(40, 66, 116),rgb(57, 93, 155))', // Blue gradient
        color: '#ffffff',
        padding: '20px 40px',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.1)'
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
    </Box>
  );
}

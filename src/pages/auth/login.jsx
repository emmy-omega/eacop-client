import { Link } from 'react-router-dom';

// material-ui
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

// project import
// import useAuth from 'hooks/useAuth';
import AuthWrapper from 'sections/auth/AuthWrapper';
import AuthLogin from 'sections/auth/auth-forms/AuthLogin';
import AltLogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import { Box } from '@mui/material';

// ================================|| LOGIN ||================================ //

export default function Login() {
  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Box display="flex" justifyContent="center">
            <img src={AltLogo} alt="CMS Logo" width="200" />
          </Box>
          <Stack direction="row" justifyContent="center" alignItems="center">
            <Typography variant="h3" color="primary">
              URA Assets Auction Portal
            </Typography>
          </Stack>
          <Stack direction="column" justifyContent="center" alignItems="center">
            {/* <Typography component={Link} to={'#'} variant="body1" sx={{ textDecoration: 'none' }} color="primary" align="center">
              Credentials
            </Typography> */}
            <Typography
              component={Link}
              to={'#'}
              variant="body1"
              sx={{ textDecoration: 'none', color: '#c1121f', fontStyle: 'italic' }}
              align="center"
            >
              Login Using Your URA Username and Password
            </Typography>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <AuthLogin />
        </Grid>
      </Grid>
    </AuthWrapper>
  );
}

// material-ui
import { Stack, Typography } from '@mui/material';
import Container from '@mui/material/Container';

// ==============================|| FOOTER - AUTHENTICATION ||============================== //

export default function AuthFooter() {
  let currentYear = new Date().getFullYear();
  return (
    <Stack spacing={2} direction="row" justifyContent="center" alignItems="center" sx={{ p: '30px 20px 0px', mt: 'auto' }}>
      <Typography textAlign="center" variant="caption">
        URA Development Team.
        <br />
        &copy; {currentYear} &nbsp;
      </Typography>
    </Stack>
  );
}

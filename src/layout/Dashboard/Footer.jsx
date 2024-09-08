import { Link as RouterLink } from 'react-router-dom';

// material-ui
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function Footer() {
  let currentYear = new Date().getFullYear();
  return (
    <Stack spacing={2} direction="row" justifyContent="center" alignItems="center" sx={{ p: '30px 20px 0px', mt: 'auto' }}>
      <Typography textAlign="center" variant="caption">
        URA Development Team.
        <br />
        &copy; {currentYear} &nbsp;
      </Typography>
      {/* <Link component={RouterLink} to="#" target="_blank" variant="caption" color="text.primary">
          About us
        </Link>
        <Link component={RouterLink} to="#" target="_blank" variant="caption" color="text.primary">
          Privacy
        </Link>
        <Link component={RouterLink} to="#" target="_blank" variant="caption" color="text.primary">
          Terms
        </Link> */}
    </Stack>
  );
}

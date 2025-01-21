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
    </Stack>
  );
}

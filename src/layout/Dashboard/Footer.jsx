import Stack from '@mui/material/Stack';
import { Box } from '@mui/material';
import Typography from '@mui/material/Typography';

export default function Footer() {
  let currentYear = new Date().getFullYear();
  return (

    <Box
      component="footer"
      sx={{
        mt: 'auto',                 // Ensure it sticks to the bottom if using flex layout
        borderTop: '1px solid',
        borderColor: 'divider',     // Uses theme's divider color
        backgroundColor: 'background.default',
        py: 2,
        textAlign: 'center'
      }}
    >
      <Typography variant="body2" color="text.secondary">
        <p>&copy; {new Date().getFullYear()} URA Assets Manager. All rights reserved.</p>
      </Typography>
    </Box>

  );
}

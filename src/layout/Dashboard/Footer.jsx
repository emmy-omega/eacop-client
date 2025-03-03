import { Box } from '@mui/material';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

export default function Footer() {
  const theme = useTheme();
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        mt: 'auto',
        borderTop: '1px solid',
        borderColor: 'divider',
        background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        py: 3,
        textAlign: 'center',
        // Slightly round the top corners for a modern look
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8
      }}
    >
      <Typography variant="body3" color="text.secondary" sx={{ fontWeight: 700 }}>
        &copy; {currentYear} URA Assets Manager. All rights reserved.
      </Typography>
    </Box>
  );
}

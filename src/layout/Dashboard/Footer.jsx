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
        background: '#003366',
        boxShadow: '0 4px 100px rgba(0, 0, 0, 0.15)',
        borderBottom: '5px solid',
        borderBottomColor: 'divider',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        py: 3,
        textAlign: 'center',

        borderTopLeftRadius: 8,
        borderTopRightRadius: 8
      }}
    >
      <Typography variant="body3" color="text.secondary" sx={{
        fontWeight: 700, background: 'linear-gradient(to right, rgb(225, 230, 170), rgb(255, 255, 255))',
        WebkitBackgroundClip: 'text',
      }}>
        &copy; {currentYear} URA IT Devs.
      </Typography>
    </Box>
  );
}

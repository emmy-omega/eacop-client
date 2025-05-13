

import {

  IconButton,

  Tooltip,

  useMediaQuery,
  useTheme
} from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import ReplayIcon from '@mui/icons-material/Replay';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { APP_DEFAULT_PATH } from 'config';


import error from 'assets/images/maintenance/GenericError.png';


export default function GenericError() {
  const theme = useTheme();
  const downSm = useMediaQuery((theme) => theme.breakpoints.down('sm'));

  return (
    <Grid
      container
      direction="column"
      alignItems="center"
      justifyContent="center"
      sx={{
        minHeight: '100vh',

        background: downSm
          ? 'transparent'
          : `radial-gradient(circle at 50% 20%, ${theme.palette.primary.light}11 0%, transparent 60%)`
      }}
    >
      <Grid item xs={12}>
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          sx={{ width: { xs: 280, sm: 420, md: 520 } }}
        >
          <img src={error} alt="Error illustration" style={{ width: '100%', height: 'auto' }} />
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Stack
          alignItems="center"
          spacing={2}
          sx={{ maxWidth: 480, textAlign: 'center', mt: 3 }}
          component={motion.div}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Typography variant={downSm ? 'h3' : 'h2'}>Oops! Something went wrong</Typography>
          <Typography variant="body2" color="text.secondary">
            We ran into an unexpected error while processing your request.
            Please try again—or reach out to&nbsp;
            <Box component="span" sx={{ fontWeight: 500 }}>
              URA&nbsp;IT&nbsp;Support
            </Box>
            &nbsp;if the problem persists.
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ mt: 2 }}
            alignItems="center"
            justifyContent="center"
          >
            <Button
              component={RouterLink}
              to={APP_DEFAULT_PATH}
              variant="contained"
              startIcon={<ArrowBackIcon />}
              sx={{ textTransform: 'none', px: 3 }}
            >
              Back&nbsp;to&nbsp;Home
            </Button>

            <Tooltip title="Reload the page">
              <IconButton
                size="large"
                color="primary"
                onClick={() => window.location.reload()}
              >
                <ReplayIcon />
              </IconButton>
            </Tooltip>


          </Stack>
        </Stack>
      </Grid>
    </Grid>
  );
}

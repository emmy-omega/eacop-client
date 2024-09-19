import { useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import CardMedia from '@mui/material/CardMedia';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project import
import { ThemeDirection } from 'config';
import Reader from 'assets/images/analytics/reader.svg';

// ==============================|| READER CARD ||============================== //

export default function IntegrityRiskSubmissionsCard({ submissions, title, bgColour }) {
  const theme = useTheme();

  return (
    <Grid item xs={12}>
      <Grid container>
        <Grid
          item
          xs={12}
          sm={7}
          lg={12}
          sx={{
            bgcolor: bgColour,
            position: 'relative',
            p: 2.75,
            borderRadius: { xs: 2, sm: '8px 8px px 8px' },
            overflow: 'hidden'
          }}
        >
          <Stack>
            <Typography variant="h5" color="white">
              {title}
            </Typography>
            <Typography variant="h4" color="white" sx={{ pt: 8, pb: 1, zIndex: 1 }}>
              {submissions}
            </Typography>
            {/* <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                ...(theme.direction === ThemeDirection.RTL && { transform: { xs: 'rotateY(180deg)', sm: 'inherit' } })
              }}
            >
              <CardMedia component="img" src={Reader} />
            </Box> */}
          </Stack>
        </Grid>
      </Grid>
    </Grid>
  );
}

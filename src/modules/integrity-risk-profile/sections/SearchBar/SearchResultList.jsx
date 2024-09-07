import React from 'react';
import { Typography, Grid } from '@mui/material';
import Stack from '@mui/material/Stack';

export const SearchResultList = ({ searchResult }) => {
  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={12}>
          <Stack spacing={1}>
            {/* Display Name */}
            <Grid item xs={12} sm={12}>
              <Typography variant="body1">
                <strong>Display Name:</strong> {searchResult.displayName}
              </Typography>

              {/* Title */}
              <Typography variant="body1">
                <strong>Title:</strong> {searchResult.title}
              </Typography>
            </Grid>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

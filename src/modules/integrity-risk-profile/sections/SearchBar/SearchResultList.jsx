import React from 'react';
import { Typography, Grid } from '@mui/material';

export const SearchResultList = ({ searchResult }) => {
  return (
    <>
      <Grid container pb={3}>
        <Grid item xs={12} sm={3}>
          <Typography variant="body1">
            <strong>Supervisor Name:</strong> {searchResult?.displayName}
          </Typography>
        </Grid>

        <Grid item xs={12} sm={3}>
          <Typography variant="body1">
            <strong> Title:</strong> {searchResult?.title}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Typography variant="body1">
            <strong>Supervisor Staff Id:</strong> {searchResult?.staffId}
          </Typography>
        </Grid>
      </Grid>
    </>
  );
};

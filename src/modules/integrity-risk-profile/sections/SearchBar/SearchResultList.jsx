import React from 'react';
import { Typography, Grid } from '@mui/material';
import Stack from '@mui/material/Stack';

export const SearchResultList = ({ searchResult }) => {
  return (
    <>
      <Grid container spacing={0}>
        <Grid item xs={12} sm={6}>
          <Typography variant="body1">
            <strong>Display Name:</strong> {searchResult.displayName}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="body1">
            <strong>Title:</strong> {searchResult.title}
          </Typography>
        </Grid>
      </Grid>
    </>
  );
};

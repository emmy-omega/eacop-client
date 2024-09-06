import React from 'react';
import { Card, CardContent, Typography, Grid } from '@mui/material';

export const SearchResultList = ({ searchResult }) => {
  return (
    <span>
      <Grid container spacing={2}>
        {/* Display Name */}
        <Grid item xs={12} sm={6}>
          <Typography variant="body1">
            <strong>Display Name:</strong> {searchResult.displayName}
          </Typography>
        </Grid>
        {/* Title */}
        <Grid item xs={12} sm={6}>
          <Typography variant="body1">
            <strong>Title:</strong> {searchResult.title}
          </Typography>
        </Grid>
      </Grid>
    </span>
  );
};

import React from 'react';
import { Typography, Grid } from '@mui/material';

export const UserAdSearchResults = ({ searchResult, searchType }) => {
  return (
    <>
      <Grid container pb={3}>
        <Grid item xs={12} sm={3}>
          <Typography variant="body1">
            <strong>{searchType} First Name:</strong> {searchResult?.firstName}
          </Typography>
        </Grid>

        <Grid item xs={12} sm={3}>
          <Typography variant="body1">
            <strong> Last Name:</strong> {searchResult?.lastName}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography variant="body1">
            <strong>{searchType} Email:</strong> {searchResult?.email}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography variant="body1">
            <strong>{searchType} Username:</strong> {searchResult?.username}
          </Typography>
        </Grid>
      </Grid>
    </>
  );
};

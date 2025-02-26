import React from 'react';
import { Typography, Grid } from '@mui/material';

export const UserAdSearchResults = ({ searchResult, searchType }) => {
  return (
    <>
      {Array.isArray(searchResult) && searchResult.length > 0 ? (
        searchResult.map((user, index) => (
          <Grid container pb={3} key={index}>
            <Grid item xs={12} sm={3}>
              <Typography variant="body1">
                <strong>{searchType} First Name:</strong> {user.firstName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography variant="body1">
                <strong> Last Name:</strong> {user.lastName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body1">
                <strong>{searchType} Email:</strong> {user.email}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body1">
                <strong>{searchType} Username:</strong> {user.username}
              </Typography>
            </Grid>
          </Grid>
        ))
      ) : (
        <Typography color="red">
          <b>No search results found</b>
        </Typography>
      )}
    </>
  );
};

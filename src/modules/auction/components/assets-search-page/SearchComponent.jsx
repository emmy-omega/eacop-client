import React, { useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { Box } from '@mui/system';
import Grid from '@mui/material/Grid';

const SearchComponent = ({ onSearch, placeholder }) => {
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    if (query.trim()) {
      onSearch(query); // Pass query to parent
    } else {
      alert('Please enter a search term');
    }
  };

  return (
    <>
      {/*<Grid container>*/}
      {/*  <Grid xs={8}>*/}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1 }}>
            <TextField
              type="text"
              placeholder={ placeholder? placeholder :  `Search assets in ERP...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ flex: 1 }}
            />
            <Button
              type="button"
              variant="contained"
              color="primary"
              size="large"
              onClick={handleSearch}>
              Search
            </Button>

          </Box>
      {/*  </Grid>*/}
      {/*</Grid>*/}
    </>
  );
};

export default SearchComponent;

import React, { useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { Box } from '@mui/system';

const SearchComponent = ({ placeholder }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (query.trim()) {
      try {
        setLoading(true);
        const response = await AuctionPlanApis.searchERPAsset(query);
        console.log('Search results:', response);
        setLoading(false);
      } catch (error) {
        console.error('Error searching assets:', error);
        setLoading(false);
      }
    } else {
      alert('Please enter a search term');
    }
  };

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1 }}>
        <TextField
          type="text"
          placeholder={placeholder ? placeholder : 'Search assets in ERP...'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ flex: 1 }}
          disabled={loading}
        />
        <Button
          type="button"
          variant="contained"
          color="primary"
          size="large"
          onClick={handleSearch}
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </Button>
      </Box>
    </>
  );
};

export default SearchComponent;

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
        setLoading(true); // Set loading state
        const response = await AuctionPlansApi.searchERPAsset(query); // Call the API
        console.log('Search results:', response); // Log the results or handle them as needed
        setLoading(false); // Reset loading state
      } catch (error) {
        console.error('Error searching assets:', error);
        setLoading(false); // Reset loading state in case of error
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

import React, { useState } from 'react';
import { Box, Button, TextField, Snackbar, Alert } from '@mui/material';
import SearchResultsComponent from './SearchResultsComponent';
// Import your real search function here
// e.g., import { searchERPAsset } from 'path/to/api';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';
const SearchComponent = ({ placeholder }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [openResults, setOpenResults] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) {
      setError('Please enter a valid search term.');
      return;
    }

    try {
      setError('');
      setLoading(true);

      // Call your actual API endpoint
      // Optionally, you can use AbortController for cancellation:
      // const controller = new AbortController();
      // const { signal } = controller;
      // const response = await searchERPAsset(query, signal);

      const response = await AuctionPlanApis.searchERPAsset(query);
      setSearchResults(response); // Response is presumably an array of asset objects
      setOpenResults(true);
    } catch (err) {
      console.error('Error searching assets:', err);
      setError('An error occurred while searching. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Closes the modal
  const handleCloseResults = () => {
    setOpenResults(false);
  };

  // Snackbar success message after drafting
  const showSuccessSnackbar = () => {
    setSnackbarOpen(true);
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  return (
    <Box sx={{ my: 2 }}>
      {/* Search Input */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <TextField
          type="text"
          placeholder={placeholder || 'Search assets in ERP...'}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setError('');
          }}
          disabled={loading}
          error={Boolean(error)}
          helperText={error || ''}
        />
        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={handleSearch}
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </Button>
      </Box>

      {/* Modal with Results */}
      {openResults && (
        <SearchResultsComponent
          searchResults={searchResults}
          onClose={handleCloseResults}
          open={openResults}
          showSuccessSnackbar={showSuccessSnackbar}
          existingAssetNumbers={["A-100", "A-200"]}
        />
      )}

      {/* Success Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          Assets successfully added for drafting!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SearchComponent;

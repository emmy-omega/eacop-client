import React from 'react';
import Typography from '@mui/material/Typography';
import { Box } from '@mui/system';
import Button from '@mui/material/Button';
import { Add } from '@mui/icons-material';

const SearchResultsComponent = ({ results, onSelect, onSave }) => {
  return (
    <Box className="results-list">
      <Box sx={{ mb: 3 }}>
        <Typography variant="button">ERP Search Results</Typography>
      </Box>

      {results.length === 0 ? (
        <p>No results found</p>
      ) : (
        <ul>
          {results.map((result, index) => (
            <li key={index} style={{ marginBottom: '10px' }}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onSelect(result); // Pass the selected result to the parent
                }}
                style={{ color: 'blue', textDecoration: 'underline' }}
              >
                {result.assetNumber}
              </a>
              <p>{result.assetDescription}</p>
              <Button
                variant="contained"
                size="small"
                color="info"
                startIcon={<Add />}
                onClick={() => onSave(result)}
                style={{ marginTop: '5px' }}
              >
                Add to List
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Box>
  );
};

export default SearchResultsComponent;

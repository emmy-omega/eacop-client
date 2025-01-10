import React from 'react';
import Typography from '@mui/material/Typography';
import { Box } from '@mui/system';
import Button from '@mui/material/Button';
import { CancelOutlined, CancelRounded } from '@mui/icons-material';
import TextField from '@mui/material/TextField';

const SavedResultsComponent = ({ savedResults, onRemove, onUpdate, onSaveToAuction }) => {
  return (
    <Box className="results-list">
      <Box  sx={{ mb: 3 }}>
        <Typography variant="button">Assets to save</Typography>
      </Box>
      {savedResults.length === 0 ? (
        <p>No assets selected yet.</p>
      ) : (
        <>
          <ul>
            {savedResults.map((result, index) => (
              <li key={index} style={{ marginBottom: '10px', position: 'relative' }}>
                <a href={result.url} target="_blank" rel="noopener noreferrer">
                  {result.assetNumber}
                </a>
                <p>{result.AssetDescription}</p>
                <TextField
                  type="number"
                  value={result.reservePrice || ''}
                  placeholder="Reserve price"
                  onChange={(e) =>
                    onUpdate(result, { reservePrice: e.target.value })
                  }
                  sx={{ mr: 1 }}
                />
                  <Button
                    variant="contained"
                    color="error"
                    size="small"
                    onClick={() => onRemove(result)}
                    sx={{
                      position: 'absolute',
                      top: '5px',
                      right: '5px',
                    }}
                  >
                    x
                  </Button>
              </li>
            ))}
          </ul>
          <Button
            variant="contained"
            onClick={onSaveToAuction}
            fullWidth
          >
            Save assets
          </Button>
        </>
      )}
    </Box>
  );
};

export default SavedResultsComponent;

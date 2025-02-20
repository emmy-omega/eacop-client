// src/components/assets-search-page/AssetSelector.jsx
import React, { useState, useEffect } from 'react';
import AuctionPlanApis from '../../apis/AuctionPlanApis';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  IconButton, Divider,
  Checkbox
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { styled } from '@mui/system';

// Styled components for a professional modal look.
const ModalOverlay = ({ children }) => (
  <Box
    sx={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      bgcolor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1300,
      p: 2
    }}
  >
    {children}
  </Box>
);

const ModalContent = ({ children, elevation = 3 }) => (
  <Box
    sx={{
      bgcolor: 'background.paper',
      borderRadius: 2,
      boxShadow: elevation,
      p: 3,
      width: { xs: '90%', sm: '80%', md: '60%' },
      maxHeight: '90vh',
      overflowY: 'auto'
    }}
  >
    {children}
  </Box>
);
const AssetListBox = ({ children }) => (
  <Box
    sx={{
      maxHeight: 300,
      overflowY: 'auto',
      border: '1px solid',
      borderColor: 'grey.300',
      borderRadius: 1,
      p: 1,
      bgcolor: 'grey.50'
    }}
  >
    {children}
  </Box>
);

const AssetSelector = ({
  onSelectionChange,
  selectedAssets,
  onSubmit,
  onClose
}) => {
  const [assets, setAssets] = useState([]);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch only approved assets on mount.
  useEffect(() => {
    let isMounted = true;

    const fetchApprovedAssets = async () => {
      setLoadingAssets(true);
      setError(null);
      try {
        // Call the new function that hits /v1.0/assets/APPROVED
        const result = await AuctionPlanApis.getApprovedAssets();
        // If the endpoint returns an array directly:
        if (isMounted) {
          setAssets(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoadingAssets(false);
        }
      }
    };

    fetchApprovedAssets();
    return () => {
      isMounted = false;
    };
  }, []);

  // Local filtering by asset number (case-insensitive)
  const filteredAssets = assets.filter((asset) =>
    asset.assetNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Toggle selection for an asset
  const handleToggle = (asset) => {
    const isSelected = selectedAssets.some(
      (sel) => sel.assetNumber === asset.assetNumber
    );
    const updated = isSelected
      ? selectedAssets.filter((sel) => sel.assetNumber !== asset.assetNumber)
      : [...selectedAssets, asset];

    onSelectionChange(updated);
  };

  // "Done" button
  const handleDone = () => {
    onSubmit(selectedAssets);
    onClose();
  };

  return (
    <ModalOverlay>
      <ModalContent elevation={3}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" component="h3">
            Select Assets
          </Typography>
          <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Error Message */}
        {error && (
          <Typography variant="body2" color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        {/* Search Bar */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <TextField
            type="text"
            placeholder="Search assets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            fullWidth
            variant="outlined"
          />
          <Button
            variant="contained"
            color="primary"
            onClick={() => {
              // Trigger refresh/filtering if needed
            }}
          >
            Search
          </Button>
        </Box>

        {/* Asset List */}
        <AssetListBox>
          {loadingAssets ? (
            <Typography variant="body2">Loading assets...</Typography>
          ) : filteredAssets.length > 0 ? (
            filteredAssets.map((asset) => {
              const isChecked = selectedAssets.some(
                (sel) => sel.assetNumber === asset.assetNumber
              );
              return (
                <Box
                  key={asset.assetNumber}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    p: 1,
                    mb: 1,
                    borderRadius: 1,
                    transition: 'background-color 0.2s',
                    '&:hover': { bgcolor: 'action.hover' }
                  }}
                >
                  <Checkbox
                    checked={isChecked}
                    onChange={() => handleToggle(asset)}
                    sx={{ mr: 1 }}
                  />
                  <Typography variant="body2" sx={{ flexGrow: 1 }}>
                    {asset.assetNumber}{' '}
                    <strong>
                      {asset.assetDescription} (Reserve: {new Intl.NumberFormat('en-US').format(asset.reservePrice)})
                    </strong>
                  </Typography>
                </Box>
              );
            })
          ) : (
            <Typography variant="body2">No assets found.</Typography>
          )}
        </AssetListBox>

        <Divider sx={{ my: 2 }} />

        {/* Done Button */}
        <Button onClick={handleDone} variant="outlined" fullWidth>
          Done
        </Button>
      </ModalContent>
    </ModalOverlay>
  );
};

export default AssetSelector;

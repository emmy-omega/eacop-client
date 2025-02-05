// src/components/assets-search-page/AssetSelector.jsx
import React, { useState, useEffect } from 'react';
import AuctionPlanApis from '../../apis/AuctionPlanApis';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  IconButton,
  Checkbox
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { styled } from '@mui/system';

// Styled components for a professional modal look.
const ModalOverlay = styled(Box)(({ theme }) => ({
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000
}));

const ModalContent = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  maxWidth: 500,
  width: '100%',
  position: 'relative'
}));

const AssetListBox = styled(Box)(({ theme }) => ({
  maxHeight: '300px',
  overflowY: 'auto',
  border: '1px solid #e0e0e0',
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(1),
  marginBottom: theme.spacing(2)
}));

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
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
        >
          <Typography variant="h6" component="h3">
            Select Assets
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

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
              // Local filtering is automatic via 'filteredAssets'.
              // This button can serve as a refresh or direct filter trigger if needed.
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
                  sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                >
                  <Checkbox
                    checked={isChecked}
                    onChange={() => handleToggle(asset)}
                  />
                  <Typography variant="body2" sx={{ flexGrow: 1 }}>
                    {asset.assetNumber}{' '}
                    <strong>
                      (Reserve:{' '}
                      {new Intl.NumberFormat('en-US').format(asset.reservePrice)}
                      )
                    </strong>
                  </Typography>
                </Box>
              );
            })
          ) : (
            <Typography variant="body2">No assets found.</Typography>
          )}
        </AssetListBox>

        <Button onClick={handleDone} variant="outlined" fullWidth>
          Done
        </Button>
      </ModalContent>
    </ModalOverlay>
  );
};

export default AssetSelector;

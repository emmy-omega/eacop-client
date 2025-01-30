import React, { useState, useEffect } from 'react';
import AuctionPlanApis from '../../apis/AuctionPlanApis';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { Box } from '@mui/system';

const AssetSelector = ({
  apiUrl,
  onSelectionChange,
  selectedAssets,
  onSubmit,
  onClose
}) => {
  const [assets, setAssets] = useState([]);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch only APPROVED assets on component mount
  useEffect(() => {
    let isMounted = true;

    const fetchAssets = async () => {
      setLoadingAssets(true);
      setError(null);

      try {
        const result = await AuctionPlanApis.getApprovedAssets();
        // e.g. result = { data: [ {assetNumber: "...", status: "APPROVED"}, ... ] }
        if (isMounted) {
          setAssets(result.data);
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

    fetchAssets();
    return () => {
      isMounted = false; // Cleanup on unmount
    };
  }, [apiUrl]);

  // Local filter by assetNumber (case-insensitive)
  const filteredAssets = assets.filter((asset) =>
    asset.assetNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Toggle selection of a particular asset
  const handleToggle = (asset) => {
    const isSelected = selectedAssets.some(
      (sel) => sel.assetNumber === asset.assetNumber
    );
    const updated = isSelected
      ? selectedAssets.filter((sel) => sel.assetNumber !== asset.assetNumber)
      : [...selectedAssets, asset];

    onSelectionChange(updated);
  };

  // "Done" button: pass current selection up, then close
  const handleDone = () => {
    onSubmit(selectedAssets);
    onClose();
  };

  // If you want to re-fetch APPROVED assets or do server-side search:
  // (Otherwise, we simply filter them locally with `filteredAssets` above)
  const handleSearch = async () => {
    // Example: re-fetch from server or just rely on local filtering
    // This snippet does local filtering only, so we do nothing more here:
    // setSearchTerm(...) is done in the onChange, so the displayed list is re-filtered.

    // If you wanted a server search, you could do:
    /*
    try {
      setLoadingAssets(true);
      setError(null);
      const result = await AuctionPlanApis.getApprovedAssets(searchTerm);
      setAssets(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingAssets(false);
    }
    */
  };

  return (
    <div style={modalStyle}>
      <div style={modalContentStyle}>
        <h3>Select Assets</h3>
        <button onClick={onClose} style={closeButtonStyle}>
          ×
        </button>

        {error && <p style={{ color: 'red' }}>{error}</p>}

        {/* Search bar */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1 }}>
          <TextField
            type="text"
            placeholder="Search assets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flex: 1 }}
          />
          <Button
            type="button"
            variant="contained"
            color="primary"
            onClick={handleSearch}
          >
            Search
          </Button>
        </Box>

        {/* Display List */}
        <div
          style={{
            maxHeight: '300px',
            overflowY: 'auto',
            border: '1px solid #ccc',
            padding: '10px'
          }}
        >
          {loadingAssets ? (
            <div>Loading...</div>
          ) : filteredAssets.length > 0 ? (
            filteredAssets.map((asset) => {
              const isChecked = selectedAssets.some(
                (sel) => sel.assetNumber === asset.assetNumber
              );
              return (
                <div key={asset.assetNumber}>
                  <label>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggle(asset)}
                    />
                    {asset.assetNumber} <strong>(Reserve: {new Intl.NumberFormat('en-US').format(asset.reservePrice)})</strong>
                  </label>
                </div>
              );
            })
          ) : (
            <p>No assets found.</p>
          )}
        </div>

        <Button onClick={handleDone} variant="outlined" sx={{ my: 1 }}>
          Done
        </Button>
      </div>
    </div>
  );
};

const modalStyle = {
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
};

const modalContentStyle = {
  backgroundColor: 'white',
  padding: '20px',
  borderRadius: '5px',
  maxWidth: '500px',
  width: '100%',
  position: 'relative'
};

const closeButtonStyle = {
  position: 'absolute',
  top: '10px',
  right: '10px',
  background: 'none',
  border: 'none',
  fontSize: '20px',
  cursor: 'pointer'
};

export default AssetSelector;

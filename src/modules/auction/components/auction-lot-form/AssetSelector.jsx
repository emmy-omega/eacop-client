import React, { useState, useEffect } from "react";
import AuctionPlanApis from '../../apis/AuctionPlanApis';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { Box } from '@mui/system';

const AssetSelector = ({ apiUrl, onSelectionChange, selectedAssets, onSubmit, onClose }) => {
  const [assets, setAssets] = useState([]);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch assets from the API
  useEffect(() => {
    let isMounted = true;

    const fetchAssets = async () => {
      setLoadingAssets(true);
      setError(null);
      try {
        await AuctionPlanApis.getAvailableAssetsForLotting(null ).then((result) => {
          console.log(result.data);
          if (isMounted) setAssets(result.data);
        });
      } catch (err) {
        if (isMounted)  setError(err.message);
      } finally {
        if (isMounted) setLoadingAssets(false);
      }
    };

    fetchAssets();

    return () => {
      isMounted = false; // Cleanup on unmount
    };
  }, [apiUrl]);

  // Filter assets based on the search term
  const filteredAssets = assets.filter((asset) =>
    asset.assetNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle asset selection toggle
  const handleToggle = (asset) => {
    const isSelected = selectedAssets.some((selectedAsset) => selectedAsset.assetNumber === asset.assetNumber);
    const updatedAssets = isSelected
      ? selectedAssets.filter((selectedAsset) => selectedAsset.assetNumber !== asset.assetNumber)
      : [...selectedAssets, asset];
    onSelectionChange(updatedAssets);
  };

  const handleDone = () => {
    onSubmit(selectedAssets);
    onClose();
  };

  const handleSearch = async () =>{
    setLoadingAssets(true);
    setError(null);
    console.log(searchTerm);
    try {
      AuctionPlanApis.getAvailableAssetsForLotting({  'q': searchTerm }).then((result) => {
        console.log(result.data);
        setAssets(result.data);
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingAssets(false);
    }
  }
  
  return (
    <div style={modalStyle}>
      <div style={modalContentStyle}>
        <h3>Select Assets</h3>
        <button onClick={onClose} style={closeButtonStyle}>
          ×
        </button>
        {/*{loadingAssets && <p>Loading assets...</p>}*/}
        {error && <p style={{ color: 'red' }}>{error}</p>}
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
            onClick={handleSearch}>
            Search
          </Button>

        </Box>
        <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ccc', padding: '10px' }}>
          {!loadingAssets &&
            (assets.length > 0 ? (
                assets.map((asset) => (
                  <div key={asset.assetNumber}>
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedAssets.some((selectedAsset) => selectedAsset.assetNumber === asset.assetNumber)}
                        onChange={() => handleToggle(asset)}
                      />
                      {asset.assetNumber} <strong>(Reserve price: {asset.reservePrice}</strong>)
                    </label>
                  </div>
                ))
              ) : (
                <p>No assets found.</p>
              )
            )
          }
          {loadingAssets && (<div>Loading...</div>)}
        </div>
        <Button
          onClick={handleDone}
          variant="outlined"
          sx={{ my: 1 }}
        >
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
  height: "100%",
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalContentStyle = {
  backgroundColor: "white",
  padding: "20px",
  borderRadius: "5px",
  maxWidth: "500px",
  width: "100%",
  position: "relative",
};

const closeButtonStyle = {
  position: "absolute",
  top: "10px",
  right: "10px",
  background: "none",
  border: "none",
  fontSize: "20px",
  cursor: "pointer",
};

export default AssetSelector;

// src/components/AssetsPreview.jsx
import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  IconButton,
  Snackbar,
  Alert,
  Tooltip,
  Modal,
  TextField,
  Badge,
  CircularProgress
} from '@mui/material';
import { Edit, Delete, Preview } from '@mui/icons-material';
import AuctionPlanApis from '../apis/AuctionPlanApis';
// Adjust the import path as needed
import { v4 as uuidv4 } from 'uuid';

const AssetsPreview = ({ assets }) => {
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [previewModal, setPreviewModal] = useState(false);
  const [currentAsset, setCurrentAsset] = useState(null);
  const [assetStatus, setAssetStatus] = useState(
    assets.map((asset) => ({
      ...asset,
      status: 'DRAFTED',
      image: null,
      submitted: false // Indicates if the asset has been successfully submitted
    }))
  );
  const [loading, setLoading] = useState(false);

  // Handle selection of individual assets
  const handleSelect = (asset) => {
    if (asset.submitted) return; // Prevent selecting already submitted assets
    setSelectedAssets((prev) =>
      prev.includes(asset) ? prev.filter((item) => item !== asset) : [...prev, asset]
    );
  };

  // Handle submission of selected assets
  const handleSubmit = async () => {
    setLoading(true);
    setErrorMsg('');

    // Map selected assets to JSON format as per API requirements
    const mappedAssets = {
      data: selectedAssets.map((asset) => ({
        assetNumber: asset['Serial Number'] || 'N/A',
        assetDescription: asset['Asset Type'] || 'N/A',
        tagNumber: asset['Disposal RefNo'] || 'N/A',
        assetCategory: asset['Subject of Disposal'] || 'N/A',
        assetType: 'N/A', // Placeholder as no corresponding field
        serialNumber: asset['Serial Number'] || 'N/A',
        assetCost: asset['Reserve Price'] ? parseFloat(asset['Reserve Price']) : 0,
        engravementNumber: 'N/A', // Placeholder as no corresponding field
        acquisitionDate: 'N/A', // Placeholder as no corresponding field
        assetCondition: 'N/A', // Placeholder as no corresponding field
        department: asset['Department'] || 'N/A',
        location: asset['Location'] || 'N/A'
      }))
    };

    // Debugging: Log the mappedAssets being sent to the backend
    console.log('Mapped Assets to Submit:', mappedAssets);
    console.log('Mapped Assets JSON String:', JSON.stringify(mappedAssets, null, 2));

    try {
      // Fetch existing assets to validate ASSET_NUMBER uniqueness
      const existingAssets = await AuctionPlanApis.getAllAssetsBatch();

      // Debugging: Log the fetched existingAssets
      console.log('Fetched Existing Assets:', existingAssets);
      console.log('Fetched Existing Assets JSON String:', JSON.stringify(existingAssets, null, 2));

      if (!Array.isArray(existingAssets)) {
        throw new Error('Invalid data format received from getAllAssets.');
      }

      const existingAssetNumbers = existingAssets.map((existing) => existing.assetNumber);

      // Identify duplicates based on assetNumber
      const duplicates = mappedAssets.data.filter((asset) =>
        existingAssetNumbers.includes(asset.assetNumber)
      );

      if (duplicates.length > 0) {
        const duplicateNumbers = duplicates.map((asset) => asset.assetNumber).join(', ');
        setErrorMsg(
          `Asset(s) with Asset Number(s) ${duplicateNumbers} already exist in the system. Please deselect and choose another one.`
        );

        // Debugging: Log duplicates
        console.log('Duplicate Assets Found:', duplicates);
        console.log('Duplicate Assets JSON String:', JSON.stringify(duplicates, null, 2));

        // Deselect duplicates by marking them as submitted to disable in UI
        setAssetStatus((prev) =>
          prev.map((item) =>
            duplicates.some((dup) => dup.assetNumber === item['Serial Number'])
              ? { ...item, submitted: true }
              : item
          )
        );

        // Remove duplicates from selectedAssets
        setSelectedAssets((prev) =>
          prev.filter(
            (asset) => !duplicates.some((dup) => dup.assetNumber === asset['Serial Number'])
          )
        );
      }

      // Filter out duplicates for submission
      const assetsToSubmit = mappedAssets.data.filter(
        (asset) => !existingAssetNumbers.includes(asset.assetNumber)
      );

      // Debugging: Log assets to be submitted after filtering duplicates
      console.log('Assets to Submit After Filtering Duplicates:', assetsToSubmit);
      console.log('Assets to Submit After Filtering Duplicates JSON String:', JSON.stringify(assetsToSubmit, null, 2));

      if (assetsToSubmit.length > 0) {
        // Submit assets via API
        await AuctionPlanApis.submitAssets(mappedAssets);

        // Debugging: Confirm submission
        console.log('Assets submitted successfully:', assetsToSubmit);

        setSuccess(true);

        // Mark submitted assets as 'submitted' to disable in UI
        setAssetStatus((prev) =>
          prev.map((item) =>
            selectedAssets.some(
              (selected) => selected['Serial Number'] === item['Serial Number']
            )
              ? { ...item, submitted: true }
              : item
          )
        );

        // Clear selectedAssets
        setSelectedAssets([]);
      }
    } catch (error) {
      console.error('Error submitting assets:', error);
      if (error.response) {
        // Server responded with a status other than 2xx
        setErrorMsg(`Error submitting assets: ${error.response.data.message || 'Server Error'}`);
      } else if (error.request) {
        // No response received
        setErrorMsg('No response from server. Please try again later.');
      } else {
        // Other errors
        setErrorMsg(`Error submitting assets: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle closing of Snackbar alerts
  const handleCloseSnackbar = () => {
    setSuccess(false);
    setDeleteSuccess(false);
    setErrorMsg('');
  };

  // Handle editing an asset (e.g., uploading an image)
  const handleEdit = (asset) => {
    setCurrentAsset(asset);
    setOpenModal(true);
  };

  // Handle saving changes after editing
  const handleSave = (image) => {
    setAssetStatus((prev) =>
      prev.map((item) =>
        item === currentAsset ? { ...item, status: 'Ready for Auction', image } : item
      )
    );
    setOpenModal(false);
  };

  // Handle deletion of an asset
  const handleDelete = (asset) => {
    setCurrentAsset(asset);
    setDeleteMessage(`Record with asset no: ${asset['Serial Number']} has been deleted successfully.`);
    setAssetStatus((prev) => prev.filter((item) => item !== asset));
    setDeleteSuccess(true);
  };

  // Handle previewing an asset
  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModal(true);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Assets Preview
      </Typography>
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={
                    selectedAssets.length > 0 &&
                    selectedAssets.length < assetStatus.filter((a) => !a.submitted).length
                  }
                  checked={
                    assetStatus.filter((a) => !a.submitted).length > 0 &&
                    selectedAssets.length === assetStatus.filter((a) => !a.submitted).length
                  }
                  onChange={(e) =>
                    setSelectedAssets(
                      e.target.checked
                        ? assetStatus.filter((a) => !a.submitted)
                        : []
                    )
                  }
                />
              </TableCell>
              <TableCell>Subject of Disposal</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Financial Year</TableCell>
              <TableCell>Disposal RefNo</TableCell>
              <TableCell>Serial Number</TableCell>
              <TableCell>Asset Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {assetStatus.map((asset, index) => (
              <TableRow key={index} sx={{ opacity: asset.submitted ? 0.5 : 1 }}>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selectedAssets.includes(asset)}
                    onChange={() => handleSelect(asset)}
                    disabled={asset.submitted}
                  />
                </TableCell>
                <TableCell>{asset['Subject of Disposal'] || 'N/A'}</TableCell>
                <TableCell>{asset['Department'] || 'N/A'}</TableCell>
                <TableCell>{asset['Financial year'] || 'N/A'}</TableCell>
                <TableCell>{asset['Disposal RefNo'] || 'N/A'}</TableCell>
                <TableCell>{asset['Serial Number'] || 'N/A'}</TableCell>
                <TableCell>{asset['Asset Type'] || 'N/A'}</TableCell>
                <TableCell>
                  <Badge
                    color={asset.status === 'Ready for Auction' ? 'success' : 'warning'}
                    badgeContent={asset.status}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton
                      color="primary"
                      onClick={() => handleEdit(asset)}
                      disabled={asset.submitted}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(asset)}
                      disabled={asset.submitted}
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Preview">
                    <IconButton
                      color="info"
                      onClick={() => handlePreview(asset)}
                      disabled={!asset.image || asset.submitted}
                    >
                      <Preview />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={handleSubmit}
        disabled={selectedAssets.length === 0 || loading}
        startIcon={loading && <CircularProgress size={20} />}
      >
        {loading ? 'Submitting...' : 'Submit Selected Assets'}
      </Button>
      {errorMsg && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {errorMsg}
        </Alert>
      )}
      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          Assets submitted successfully!
        </Alert>
      </Snackbar>
      <Snackbar
        open={deleteSuccess}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="info" sx={{ width: '100%' }}>
          {deleteMessage}
        </Alert>
      </Snackbar>

      {/* Edit Modal */}
      <Modal open={openModal} onClose={() => setOpenModal(false)}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 600,
            bgcolor: 'background.paper',
            borderRadius: '12px',
            boxShadow: 24,
            p: 4,
            maxHeight: '90vh',
            overflowY: 'auto'
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: 'bold',
              textAlign: 'center',
              mb: 3,
              color: 'primary.main',
              textTransform: 'uppercase'
            }}
          >
            Edit Asset - {currentAsset ? currentAsset['Serial Number'] : 'N/A'}
          </Typography>
          {currentAsset ? (
            <>
              <TextField
                fullWidth
                label="Subject of Disposal"
                value={currentAsset['Subject of Disposal'] || 'N/A'}
                sx={{ mb: 3 }}
                disabled
              />
              <TextField
                fullWidth
                label="Serial Number"
                value={currentAsset['Serial Number'] || 'N/A'}
                sx={{ mb: 3 }}
                disabled
              />
              <TextField
                fullWidth
                label="Department"
                value={currentAsset['Department'] || 'N/A'}
                sx={{ mb: 3 }}
                disabled
              />
              <Typography
                variant="body2"
                sx={{
                  mb: 1,
                  fontWeight: 'bold',
                  color: 'text.secondary'
                }}
              >
                Upload New Image:
              </Typography>
              <TextField
                fullWidth
                type="file"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    const imageURL = URL.createObjectURL(e.target.files[0]);
                    handleSave(imageURL);
                  }
                }}
                sx={{
                  mb: 3,
                  '& .MuiInputBase-root': {
                    p: 1,
                    borderRadius: '8px'
                  }
                }}
              />
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 4
                }}
              >
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => setOpenModal(false)}
                  sx={{
                    textTransform: 'capitalize',
                    px: 3
                  }}
                >
                  Save Changes
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => setOpenModal(false)}
                  sx={{
                    textTransform: 'capitalize',
                    ml: 2,
                    px: 3
                  }}
                >
                  Cancel
                </Button>
              </Box>
            </>
          ) : (
            <Typography
              variant="body1"
              sx={{
                textAlign: 'center',
                color: 'text.secondary',
                mt: 2
              }}
            >
              No asset details available.
            </Typography>
          )}
        </Box>
      </Modal>

      {/* Preview Modal */}
      <Modal open={previewModal} onClose={() => setPreviewModal(false)}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 600,
            bgcolor: 'background.paper',
            borderRadius: '12px',
            boxShadow: 24,
            p: 4,
            maxHeight: '90vh',
            overflowY: 'auto'
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: 'bold',
              textAlign: 'center',
              mb: 2,
              color: 'primary.main',
              textTransform: 'uppercase'
            }}
          >
            Asset Preview
          </Typography>
          {currentAsset ? (
            <>
              <Typography variant="body1" sx={{ fontSize: '1rem', mb: 2, color: 'text.secondary' }}>
                <strong>Subject of Disposal:</strong> {currentAsset['Subject of Disposal'] || 'N/A'}
              </Typography>
              <Typography variant="body1" sx={{ fontSize: '1rem', mb: 2, color: 'text.secondary' }}>
                <strong>Department:</strong> {currentAsset['Department'] || 'N/A'}
              </Typography>
              <Typography variant="body1" sx={{ fontSize: '1rem', mb: 2, color: 'text.secondary' }}>
                <strong>Serial Number:</strong> {currentAsset['Serial Number'] || 'N/A'}
              </Typography>
              {currentAsset.image && (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mb: 3
                  }}
                >
                  <img
                    src={currentAsset.image}
                    alt="Asset"
                    style={{
                      maxWidth: '100%',
                      height: 'auto',
                      borderRadius: '8px',
                      boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                    }}
                  />
                </Box>
              )}
            </>
          ) : (
            <Typography
              variant="body1"
              sx={{
                textAlign: 'center',
                color: 'text.secondary',
                mt: 2
              }}
            >
              No asset details available.
            </Typography>
          )}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mt: 4
            }}
          >
            <Button
              variant="contained"
              color="primary"
              onClick={() => setPreviewModal(false)}
              sx={{
                textTransform: 'capitalize',
                px: 3
              }}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default AssetsPreview;

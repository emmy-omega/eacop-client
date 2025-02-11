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
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip
} from '@mui/material';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import { Edit, Delete, Preview as PreviewIcon, CheckCircle, PreviewOutlined } from '@mui/icons-material';
import AuctionPlanApis from '../apis/AuctionPlanApis';

// Renders a table of assets, allowing the user to:
// - Select them for submission
// - Validate duplicates against AuctionPlanApis.getAllAssetsBatch
// - Preview images if uploaded
// - Mark them as “IN REVIEW” or “Ready for Auction”
// - Delete or edit assets
const AssetsPreview = ({ assets = [] }) => {
  // ------------------------------
  // States
  // ------------------------------
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [assetStatus, setAssetStatus] = useState(
    assets.map((asset) => ({
      ...asset,
      status: 'IN REVIEW', // default status
      image: null,
      submitted: false
    }))
  );

  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState('');

  const [openModal, setOpenModal] = useState(false);
  const [currentAsset, setCurrentAsset] = useState(null);
  const [previewModal, setPreviewModal] = useState(false);

  // For submission logic & modals
  const [loading, setLoading] = useState(false);
  const [loadingModal, setLoadingModal] = useState(false);
  const [missingFieldsModal, setMissingFieldsModal] = useState(false);
  const [missingFieldsRecords, setMissingFieldsRecords] = useState([]);
  const [duplicateModal, setDuplicateModal] = useState(false);
  const [duplicates, setDuplicates] = useState([]);
  const [confirmSubmissionModal, setConfirmSubmissionModal] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  // This is the final mapped format we send to the API if no duplicates.
  const [mappedAssets, setMappedAssets] = useState([]);

  // ------------------------------
  // Selecting assets in the table
  // ------------------------------
  const handleSelect = (asset) => {
    // Don’t allow re‑selecting if already submitted
    if (asset.submitted) return;

    setSelectedAssets((prev) =>
      prev.includes(asset) ? prev.filter((item) => item !== asset) : [...prev, asset]
    );
  };

  // ------------------------------
  // Check for missing required fields
  // ------------------------------
  const checkMissingFields = () => {
    const assetsWithMissing = selectedAssets
      .map((asset) => {
        const missing = [];
        if (!asset['Serial Number'] || asset['Serial Number'].toString().trim() === '') {
          missing.push('Serial Number');
        }
        if (!asset['Asset Description'] || asset['Asset Description'].toString().trim() === '') {
          missing.push('Asset Description');
        }
        if (!asset['Reserve Price'] || asset['Reserve Price'].toString().trim() === '') {
          missing.push('Reserve Price');
        }
        if (!asset['Subject of Disposal'] || asset['Subject of Disposal'].toString().trim() === '') {
          missing.push('Subject of Disposal');
        }
        if (!asset['Department'] || asset['Department'].toString().trim() === '') {
          missing.push('Department');
        }
        return { asset, missing };
      })
      .filter((item) => item.missing.length > 0);

    return assetsWithMissing;
  };

  // ------------------------------
  // Main Submission Handler
  // ------------------------------
  const onSubmitSelectedAssets = async () => {
    // 1. Check for missing required fields
    const missing = checkMissingFields();
    if (missing.length > 0) {
      setMissingFieldsRecords(missing);
      setMissingFieldsModal(true);
      return;
    }

    // 2. Map selected assets into the expected request structure
    const mappedAssetsList = selectedAssets.map((asset) => ({
      assetNumber: asset['Serial Number'] || 'N/A',
      assetDescription: asset['Asset Description'] || 'N/A',
      tagNumber: asset['Disposal RefNo'] || 'N/A',
      assetCategory: asset['Subject of Disposal'] || 'N/A',
      assetType: asset['Asset Type'] || 'N/A',
      serialNumber: asset['Asset Code'] || 'N/A',
      assetCost: asset['Reserve Price'] ? parseFloat(asset['Reserve Price']) : 0,
      engravementNumber: asset['Asset Code'] || 'N/A',
      acquisitionDate: 'string',
      assetCondition: 'string',
      department: asset['Department'] || 'N/A',
      location: asset['Location'] || 'N/A'
    }));
    setMappedAssets(mappedAssetsList);

    // 3. Check duplicates by comparing new assets to existing assets in the system
    setLoadingModal(true);
    let existingAssets = [];
    try {
      existingAssets = await AuctionPlanApis.getAllAssetsBatch();
    } catch (error) {
      console.error('Error fetching existing assets:', error);
      setErrorMsg('Error fetching existing assets. Please try again later.');
      setLoadingModal(false);
      return;
    }
    setLoadingModal(false);

    const existingAssetNumbers = existingAssets.map((existing) => existing.assetNumber);
    const duplicatesFound = mappedAssetsList.filter((asset) =>
      existingAssetNumbers.includes(asset.assetNumber)
    );

    if (duplicatesFound.length > 0) {
      // Found duplicates => show duplicate modal
      setDuplicates(duplicatesFound);
      setDuplicateModal(true);
      return;
    }

    // 4. If no duplicates => show confirmation modal
    setConfirmSubmissionModal(true);
  };

  // ------------------------------
  // Duplicate Handling
  // ------------------------------
  const handleDeselectDuplicates = () => {
    // Deselect those duplicates from the table
    const duplicateAssetNumbers = duplicates.map((dup) => dup.assetNumber);
    setSelectedAssets((prev) =>
      prev.filter((asset) => !duplicateAssetNumbers.includes(asset['Serial Number']))
    );
    setDuplicateModal(false);
    setErrorMsg(
      `Duplicate assets (${duplicateAssetNumbers.join(
        ', '
      )}) were removed. Please review your selection.`
    );
  };

  // ------------------------------
  // After the user confirms submission
  // ------------------------------
  const handleConfirmSubmission = async () => {
    setConfirmSubmissionModal(false);
    setLoading(true);
    try {
      await AuctionPlanApis.submitAssets({ data: mappedAssets });

      // Mark those assets as submitted in the UI
      setAssetStatus((prev) =>
        prev.map((item) =>
          selectedAssets.some(
            (selected) => selected['Serial Number'] === item['Serial Number']
          )
            ? { ...item, submitted: true, status: 'Drafted' }
            : item
        )
      );

      // Clear out selected assets (they’re submitted)
      setSelectedAssets([]);
      setMappedAssets([]);

      // Show success feedback
      setSubmissionSuccess(true);
      setSuccess(true);

      // Hide the success icon after 3s
      setTimeout(() => setSubmissionSuccess(false), 3000);
    } catch (error) {
      console.error('Error submitting assets:', error);
      if (error.response) {
        setErrorMsg(`Error submitting assets: ${error.response.data.message || 'Server Error'}`);
      } else if (error.request) {
        setErrorMsg('No response from server. Please try again later.');
      } else {
        setErrorMsg(`Error submitting assets: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------
  // Handle Notifications
  // ------------------------------
  const handleCloseSnackbar = () => {
    setSuccess(false);
    setDeleteSuccess(false);
    setErrorMsg('');
  };

  // ------------------------------
  // Editing & Deleting
  // ------------------------------
  const handleEdit = (asset) => {
    setCurrentAsset(asset);
    setOpenModal(true);
  };

  // We simulate saving the new image & changing status
  const handleSave = (image) => {
    setAssetStatus((prev) =>
      prev.map((item) =>
        item === currentAsset ? { ...item, status: 'Ready for Auction', image } : item
      )
    );
    setOpenModal(false);
  };

  const handleDelete = (asset) => {
    setCurrentAsset(asset);
    setDeleteMessage(
      `Record with asset no: ${asset['Serial Number']} has been deleted successfully.`
    );
    setAssetStatus((prev) => prev.filter((item) => item !== asset));
    setDeleteSuccess(true);
  };

  // Preview an image if it’s uploaded
  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModal(true);
  };

  // ------------------------------
  // Render
  // ------------------------------
  return (
    <>
      {/* ---- Heading Section ---- */}
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },
          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #e3f2fd 0%, #90caf9 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        {/* Left Side: Title */}
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {/* Added icon on the Assets Preview heading */}
            <PreviewOutlined sx={{ mr: 1, color: 'primary.main', fontSize: '2rem' }} />
            Assets Preview
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Review the selected assets before final submission. Ensure all details are correct.
          </Typography>
        </Box>


        <Box
          sx={{
            width: '40%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="90" />
        </Box>
      </Paper>


      <Paper
        sx={{
          p: 2,
          borderRadius: 2,
          mb: 2,
          width: '100%',
          position: 'relative',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: '5px',
            backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)'
          }
        }}
      >
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
          <Typography variant="h4" gutterBottom sx={{ mb: 2 }}>
            Selected Assets
          </Typography>
          <TableContainer>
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
                      {asset.status === 'Ready for Auction' ? (
                        <Chip label="Ready for Auction" color="success" variant="outlined" />
                      ) : (
                        <Chip label="IN REVIEW" color="warning" variant="outlined" />
                      )}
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

                      <Tooltip title="Preview (only if image uploaded)">
                        <span>
                          <IconButton
                            color="info"
                            onClick={() => handlePreview(asset)}
                            disabled={!asset.image || asset.submitted}
                          >
                            <PreviewIcon />
                          </IconButton>
                        </span>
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
            onClick={onSubmitSelectedAssets}
            disabled={selectedAssets.length === 0 || loading}
            sx={{ mt: 2, fontWeight: 'bold' }}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {loading ? 'Submitting...' : 'Submit Selected Assets'}
          </Button>


          {errorMsg && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {errorMsg}
            </Alert>
          )}
        </Box>
      </Paper>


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
                value={currentAsset['Subject of Disposal'] || ''}
                sx={{ mb: 3 }}
                disabled
              />
              <TextField
                fullWidth
                label="Serial Number"
                value={currentAsset['Serial Number'] || ''}
                sx={{ mb: 3 }}
                disabled
              />
              <TextField
                fullWidth
                label="Department"
                value={currentAsset['Department'] || ''}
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
              <Typography
                variant="body1"
                sx={{ fontSize: '1rem', mb: 2, color: 'text.secondary' }}
              >
                <strong>Subject of Disposal:</strong>{' '}
                {currentAsset['Subject of Disposal'] || 'N/A'}
              </Typography>
              <Typography
                variant="body1"
                sx={{ fontSize: '1rem', mb: 2, color: 'text.secondary' }}
              >
                <strong>Department:</strong> {currentAsset['Department'] || 'N/A'}
              </Typography>
              <Typography
                variant="body1"
                sx={{ fontSize: '1rem', mb: 2, color: 'text.secondary' }}
              >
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


      <Dialog open={missingFieldsModal} onClose={() => setMissingFieldsModal(false)}>
        <DialogTitle>Missing Required Fields</DialogTitle>
        <DialogContent>
          <Typography>
            The following asset records have missing required fields. Please review and update the
            records before submission.
          </Typography>
          {missingFieldsRecords.map((record, index) => (
            <Box key={index} sx={{ mt: 2, p: 1, border: '1px solid #ccc', borderRadius: '8px' }}>
              <Typography variant="subtitle1">
                Asset Serial Number: {record.asset['Serial Number'] || 'N/A'}
              </Typography>
              <Typography variant="body2">
                Missing: {record.missing.join(', ')}
              </Typography>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMissingFieldsModal(false)} color="primary">
            OK
          </Button>
        </DialogActions>
      </Dialog>


      <Dialog open={duplicateModal} onClose={() => setDuplicateModal(false)}>
        <DialogTitle>Duplicate Assets Found</DialogTitle>
        <DialogContent>
          <Typography>
            The following asset(s) already exist in the system:{' '}
            {duplicates.map((dup) => dup.assetNumber).join(', ')}
          </Typography>
          <Typography sx={{ mt: 1 }}>
            Please deselect these duplicates to proceed with the submission.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeselectDuplicates} color="primary">
            Deselect Duplicates
          </Button>
          <Button onClick={() => setDuplicateModal(false)} color="error">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>


      <Dialog open={confirmSubmissionModal} onClose={() => setConfirmSubmissionModal(false)}>
        <DialogTitle>Confirm Submission</DialogTitle>
        <DialogContent>
          <Typography>
            You are about to upload {mappedAssets.length} asset(s) to be drafted for auction.
            Are you sure you want to proceed?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleConfirmSubmission} color="primary">
            Yes, Proceed
          </Button>
          <Button onClick={() => setConfirmSubmissionModal(false)} color="error">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>


      <Dialog open={loadingModal}>
        <DialogContent
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 200
          }}
        >
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Validating...</Typography>
        </DialogContent>
      </Dialog>


      <Dialog open={submissionSuccess} onClose={() => setSubmissionSuccess(false)}>
        <DialogContent
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <CheckCircle
            color="success"
            sx={{ fontSize: 60, mb: 2, animation: 'pop 0.5s ease-in-out' }}
          />
          <Typography variant="h6">Submission Successful!</Typography>
        </DialogContent>
      </Dialog>


      <style>
        {`
          @keyframes pop {
            0% { transform: scale(0); opacity: 0; }
            50% { transform: scale(1.2); opacity: 1; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}
      </style>
    </>
  );
};

export default AssetsPreview;

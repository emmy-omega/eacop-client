import React, { useEffect, useState } from 'react';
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
  IconButton,
  Snackbar,
  Alert,
  Tooltip,
  Modal,
  TablePagination
} from '@mui/material';
import { Add, Preview, SearchSharp } from '@mui/icons-material';
import { AssetsData } from '../data/AssetsData';
import { useNavigate } from 'react-router-dom';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { openSnackbar } from '../../../api/snackbar';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import SearchComponent from '../components/assets-search-page/SearchComponent';
import Grid from '@mui/material/Grid';

const AssetsListTable = () => {
  const [currentAsset, setCurrentAsset] = useState(null);
  const [previewModal, setPreviewModal] = useState(false);
  const [auctionableAssets, setAuctionableAssets] = useState(AssetsData);
  const [rejectedAssets, setRejectedAssets] = useState([]);
  const [readyForLotting, setReadyForLotting] = useState([]);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [showSnackbar, setShowSnackbar] = useState(false);
  // const [page, setPage] = useState(0);
  // const [rowsPerPage, setRowsPerPage] = useState(5);

  const [rows, setRows] = useState([]); // Data to display
  const [totalItems, setTotalItems] = useState(1000); // Total records from the API
  const [page, setPage] = useState(0); // Current page (zero-based index)
  const [rowsPerPage, setRowsPerPage] = useState(10); // Records per page



  const navigate = useNavigate();

  const handleCloseSnackbar = () => {
    setShowSnackbar(false);
  };

  // Fetch auction plans
  useEffect(() => {


    if (page * rowsPerPage >= totalItems && totalItems > 0) {
      // Adjust page if the current page exceeds the total available pages
      setPage(Math.max(0, Math.ceil(totalItems / rowsPerPage) - 1));
    } else {
      fetchData(page, 'instanceId', rowsPerPage);
    }

    // const controller = new AbortController();
    // fetchData(page, 'instanceId', rowsPerPage);
    // return () => {
    //   controller.abort();
    // };
    //
    console.log(page);
  }, [page, rowsPerPage, totalItems]);

  const fetchData = (page, orderBy, pageSize) => {
    AuctionPlanApis.getAllAssets({ 'page-size': pageSize, 'order-by': orderBy, 'page-number': page }).then((result) => {
      setAuctionableAssets(result.data);
      setRows(result.data || []);
      console.log(auctionableAssets);
      console.log(rows);
    });
  };

  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModal(true);
  };

  const handleApprove = async () => {

    console.log('submitting');

    try {
      const formattedData = {
        data: currentAsset
      };

      console.log(formattedData);

      let response = await AuctionPlanApis.approveAssetForLotting(formattedData);
      if (response.header.response_code === 200) {
        // setReadyForLotting((prev) => [...prev, updatedAsset]);
        setAuctionableAssets((prev) => prev.filter((item) => item !== currentAsset));
        setSnackbarMessage(`Asset ${currentAsset.assetNumber} is now available for lotting.`);
        setSnackbarSeverity('success');
        setShowSnackbar(true);
        setPreviewModal(false);
        fetchData(page, 'instanceId', rowsPerPage)
      } else {
        throw new Error('Error occurred approving lot');
      }
    } catch (error) {
      let message = '';

      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.response?.data) {
        message = JSON.stringify(error.response.data);
      } else if (typeof error === 'string') {
        message = error;
      } else {
        message = 'An error occurred';
      }
      openSnackbar({
        open: true,
        message: message,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('API Error:', error);
    }
  };

  const handleDisapprove = () => {
    setRejectedAssets((prev) => [...prev, { ...currentAsset, status: 'Rejected' }]);
    setAuctionableAssets((prev) => prev.filter((item) => item !== currentAsset));
    setSnackbarMessage(`Asset ${currentAsset['Serial Number']} moved back to Assets Preview as Rejected.`);
    setSnackbarSeverity('warning');
    setShowSnackbar(true);
    setPreviewModal(false);
  };

  // Pagination Handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearch = async (query) => {

    const requestData = {
      filter: 'assetNumber::'+query,
      'page-size': rowsPerPage,
      'order-by': 'instanceId',
      'page-number': page
    };

    AuctionPlanApis.getAllAssets(requestData).then((result) => {
      setAuctionableAssets(result.data);
      setRows(result.data || []);
      console.log(auctionableAssets);
      console.log(rows);
    });
  };

  const goToSearchERPAsset = () => {
    navigate('/assets-management/search-erp');
  };

  return (
    <Box sx={{ p: 3 }}>
      <Button
        onClick={goToSearchERPAsset}
        variant='contained'
        sx={{ mb: 2 }}
        startIcon={<Add />}
      >
        Add asset
      </Button>
      <Grid container>
        <Grid xs={8}>
          <SearchComponent onSearch={handleSearch} placeholder={`Search asset...`} />
        </Grid>
      </Grid>

      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Asset number</TableCell>
              <TableCell>Asset category</TableCell>
              <TableCell>Asset description</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Reserve price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {auctionableAssets && auctionableAssets.length > 0 ? (
              // auctionableAssets.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((asset, index) => (
                auctionableAssets.map((asset, index) => (
              <TableRow key={index}>
                  <TableCell>{asset.assetNumber}</TableCell>
                  <TableCell>{asset.assetCategory}</TableCell>
                  <TableCell>{asset.assetDescription}</TableCell>
                  <TableCell>{asset.location}</TableCell>
                <TableCell>{asset.reservePrice}</TableCell>
                <TableCell>{asset.status}</TableCell>
                  <TableCell>
                    {
                      asset.status === 'REGISTERED'?
                        <>
                          <Button
                            variant="contained"
                            size="small"
                            color={ asset.status === `APPROVED`? `primary`: `warning` }
                            onClick={() => handlePreview(asset)}
                          >
                            Approve
                          </Button>

                        </>
                        :
                        <>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={true}
                                color="primary"
                              />
                            }
                            label={"Approved"}
                          />
                        </>

                    }

                    {/*<Tooltip title="Preview">*/}
                    {/*  <IconButton color="info" onClick={() => handlePreview(asset)}>*/}
                    {/*    <Preview />*/}
                    {/*  </IconButton>*/}
                    {/*</Tooltip>*/}
                  </TableCell>
                </TableRow>
                  ))
              // ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No assets available for auction.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[10, 20, 30]}
          component="div"
          count={totalItems}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      <Snackbar open={showSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>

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
            p: 4
          }}
        >
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold', textAlign: 'center' }}>
            Asset Preview
          </Typography>
          {currentAsset && (
            <>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Department:</strong> {currentAsset.department}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Asset Number:</strong> {currentAsset.assetNumber}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Asset Category:</strong> {currentAsset.assetCategory}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Tag number:</strong> {currentAsset.tagNumber}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Asset Description:</strong> {currentAsset.assetDescription}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Quantity:</strong> {currentAsset.quantity}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Reserve Price:</strong> {currentAsset.reservePrice}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Location:</strong> {currentAsset.location}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="contained" color="primary" onClick={handleApprove} sx={{ px: 3 }}>
                  Approve
                </Button>
                <Button variant="contained" color="error" onClick={handleDisapprove} sx={{ px: 3 }}>
                  Disapprove
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default AssetsListTable;

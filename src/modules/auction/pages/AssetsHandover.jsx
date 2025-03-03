import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  Card,
  TableRow, Paper,
  TablePagination,
  Typography
} from '@mui/material';
import { FileDownload } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import LoadingScreen from 'components/LoadingScreen';
import ErrorScreen from 'components/ErrorScreen';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import AssignmentTurnedIn from '@mui/icons-material/AssignmentTurnedIn';

const ROWS_PER_PAGE_OPTIONS = [5, 10, 15];
const INITIAL_PAGE = 0;
const INITIAL_ROWS_PER_PAGE = 10;

const AssetsHandover = () => {
  const navigate = useNavigate();
  const [state, setState] = useState({
    page: INITIAL_PAGE,
    rowsPerPage: INITIAL_ROWS_PER_PAGE,
    fullyPaidLots: [],
    isLoading: true,
    error: null
  });

  const { page, rowsPerPage, fullyPaidLots, isLoading, error } = state;

  const fetchData = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const result = await AuctionPlanApis.getFullyPaidLots({
        'page-size': rowsPerPage,
        'order-by': 'instanceId',
        'page-number': page
      });
      setState((prev) => ({
        ...prev,
        fullyPaidLots: result.data,
        isLoading: false
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error.message || 'Failed to fetch data',
        isLoading: false
      }));
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePageChange = (event, newPage) => {
    setState((prev) => ({ ...prev, page: newPage }));
  };

  const handleRowsPerPageChange = (event) => {
    setState((prev) => ({
      ...prev,
      rowsPerPage: parseInt(event.target.value, 10),
      page: 0
    }));
  };

  const handleViewLotDetails = useCallback(
    (fullyPaidLot) => {
      navigate(`/assets-management/lot-details/${fullyPaidLot.instanceId}`, {
        state: fullyPaidLot
      });
    },
    [navigate]
  );

  const handleExport = useCallback(() => {
    const headers = ['Lot Number', 'Description', 'Status', 'Bidder TIN', 'Year'];
    const csvData = fullyPaidLots.map((lot) => {
      const winningBid = lot.bids.find((bid) => bid.currentHighest === 'Y');
      return [lot.lotNumber, lot.description, lot.status, winningBid?.tin || 'N/A', winningBid?.year || 'N/A'].join(',');
    });

    const csvContent = [headers.join(','), ...csvData].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'initiate_handover_list.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }, [fullyPaidLots]);

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={error} />;

  return (
    <>
      <br />
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },

          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',

          background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          // Slight hover effect for a dynamic feel
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            <AssignmentTurnedIn sx={{ mr: 1, color: 'primary.main' }} />
            Assets Handover
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Oversee the transfer of assets seamlessly. Initiate handovers, track progress, and confirm successful completions.
          </Typography>
        </Box>

        {/* Right Side Image or Icon */}
        <Box
          sx={{
            width: '5%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="70" />
        </Box>
      </Paper>
      <Box sx={{ padding: '20px' }}>
        <Typography variant="h4" sx={{ mb: 3 }}>
          Assets Handover
        </Typography>

        <Card sx={{ padding: '20px', mb: 2 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Lot Number</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Bidder TIN</TableCell>
                  <TableCell>Year</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fullyPaidLots.map((lot) => {
                  const winningBid = lot.bids.find((bid) => bid.currentHighest === 'Y');
                  return (
                    <TableRow key={lot.instanceId}>
                      <TableCell>{lot.lotNumber}</TableCell>
                      <TableCell>{lot.description}</TableCell>
                      <TableCell>{winningBid?.tin || 'N/A'}</TableCell>
                      <TableCell>{winningBid?.year || 'N/A'}</TableCell>
                      <TableCell>
                        <Button onClick={() => handleViewLotDetails(lot)} variant="contained" color="primary">
                          Initiate Handover
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
            component="div"
            count={fullyPaidLots.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </Card>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={handleExport} startIcon={<FileDownload />} disabled={fullyPaidLots.length === 0}>
            Export CSV
          </Button>
        </Box>
      </Box>
    </>
  );
};

export default AssetsHandover;

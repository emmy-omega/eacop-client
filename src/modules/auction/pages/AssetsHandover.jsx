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
  TableRow,
  TablePagination,
  Typography
} from '@mui/material';
import { FileDownload } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import LoadingScreen from 'components/LoadingScreen';
import ErrorScreen from 'components/ErrorScreen';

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
                {/* <TableCell>Status</TableCell> */}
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
                    {/* <TableCell>{lot.status}</TableCell> */}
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
  );
};

export default AssetsHandover;

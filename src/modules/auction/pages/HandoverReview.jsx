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
  Paper,
  TablePagination,
  IconButton,
  Tooltip,
  Typography
} from '@mui/material';
import { Visibility, FileDownload } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import useAuth from 'hooks/useAuth';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import RateReview from '@mui/icons-material/RateReview';
import LoadingScreen from 'components/LoadingScreen';
import GenericError from 'pages/maintenance/GenericError';

const ROWS_PER_PAGE_OPTIONS = [5, 10, 15];
const INITIAL_PAGE = 0;
const INITIAL_ROWS_PER_PAGE = 10;

const HandoverReview = () => {
  const navigate = useNavigate();
  const {
    state: { user }
  } = useAuth();

  const [state, setState] = useState({
    page: INITIAL_PAGE,
    rowsPerPage: INITIAL_ROWS_PER_PAGE,
    handovers: [],
    isLoading: true,
    error: null
  });

  const { page, rowsPerPage, handovers, isLoading, error } = state;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        const result = await AuctionPlanApis.retrieveHandovers({
          'page-size': rowsPerPage,
          'order-by': 'instanceId',
          'page-number': page
        });
        setState((prev) => ({
          ...prev,
          handovers: result.data,
          isLoading: false
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error.message || 'Failed to fetch data',
          isLoading: false
        }));
      }
    };
    fetchData();
  }, [page, rowsPerPage]);

  const handlePageChange = useCallback((event, newPage) => {
    setState((prev) => ({ ...prev, page: newPage }));
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    setState((prev) => ({
      ...prev,
      rowsPerPage: parseInt(event.target.value, 10),
      page: 0
    }));
  }, []);

  const handleViewHandoverDetails = useCallback(
    (handover) => {
      navigate(`/assets-management/handover-details/${handover.instanceId}/${handover.auctionLot.instanceId}`, {
        state: handover
      });
    },
    [navigate]
  );

  const handleExport = useCallback(() => {
    const headers = ['Lot ID', 'Bidder Name', 'Status', 'Date'];
    const csvData = handovers.map((handover) => [handover.lotID, handover.bidderName, handover.status, handover.date].join(','));

    const csvContent = [headers.join(','), ...csvData].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'asset_handovers.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }, [handovers]);

  const getActionButton = useCallback(
    (handover) => {
      if (handover.status === 'REVIEW' && user.roles.includes('auction_manager')) {
        return (
          <Button onClick={() => handleViewHandoverDetails(handover)} variant="contained" color="primary">
            Review
          </Button>
        );
      }

      if (handover.status === 'APPROVED' && handover.attachments.length <= 1 && user.roles.includes('handling_officer')) {
        return (
          <Button onClick={() => handleViewHandoverDetails(handover)} variant="contained" color="primary">
            Upload signed certificate
          </Button>
        );
      }

      return (
        <Tooltip title="View handover Details">
          <IconButton onClick={() => handleViewHandoverDetails(handover)} color="primary">
            <Visibility />
          </IconButton>
        </Tooltip>
      );
    },
    [handleViewHandoverDetails, user.roles]
  );

  if (error) return <GenericError />;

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

          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            <RateReview sx={{ mr: 1, color: 'primary.main' }} />
            Handover Review
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Review and provide feedback on completed asset handovers. Ensure compliance and address any discrepancies in the process.
          </Typography>
        </Box>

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
      {isLoading ? (
        <LoadingScreen />
      ) : (
        <Box
          sx={{
            p: { xs: 2, md: 3 },
            backgroundColor: '#f5f5f5',
            borderRadius: 0,
            position: 'relative',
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
          <Typography variant="h4" component="div" fontWeight="bold" sx={{ mb: 2, color: 'primary.main' }}>
            Handover Review Table
            <Box
              sx={{
                height: '2px',
                mt: 0.5,
                background: 'linear-gradient(to right, #1976d2, #42a5f5)'
              }}
            />
          </Typography>
          <Card sx={{ padding: '20px', mb: 2 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Handover ID</TableCell>
                    <TableCell>Lot Number</TableCell>
                    <TableCell>Remarks</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Author</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {handovers.map((handover) => (
                    <TableRow key={handover.instanceId}>
                      <TableCell>{handover.instanceId}</TableCell>
                      <TableCell>{handover.auctionLot.lotNumber}</TableCell>
                      <TableCell>{handover.comments.findLast((comment) => comment.status === handover.status).remarks}</TableCell>
                      <TableCell>{handover.status}</TableCell>
                      <TableCell>{handover.comments[0]?.author}</TableCell>
                      <TableCell>{getActionButton(handover)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
              component="div"
              count={handovers.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
            />
          </Card>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={handleExport} startIcon={<FileDownload />} disabled={handovers.length === 0}>
              Export CSV
            </Button>
          </Box>
        </Box>
      )}
    </>
  );
};

export default HandoverReview;

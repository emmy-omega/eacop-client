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
  Typography,
  Tooltip,
  Snackbar, Chip,
  Alert
} from '@mui/material';
import { format } from 'date-fns';
import { FileDownload, Download as DownloadIcon } from '@mui/icons-material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import LoadingScreen from 'components/LoadingScreen';
import ErrorScreen from 'components/ErrorScreen';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import AssignmentTurnedIn from '@mui/icons-material/AssignmentTurnedIn';
import { utils, writeFile } from 'xlsx';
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

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const { page, rowsPerPage, fullyPaidLots, isLoading, error } = state;

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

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


  const handleDownloadExcel = () => {
    try {
      const worksheetData = fullyPaidLots.map((lot, winningBid) => ({
        lotNumber: lot.lotNumber,
        description: lot.description,
        status: lot.status,
        bidderTin: winningBid?.tin || 'N/A',
        year: winningBid?.year || 'N/A'
      }));
      const worksheet = utils.json_to_sheet(worksheetData);
      const workbook = utils.book_new();
      utils.book_append_sheet(workbook, worksheet, 'Assets');
      writeFile(workbook, 'initiate_handover_list.xlsx');
      console.log('AssetsListTable: Excel downloaded');
      showSnackbar('Excel downloaded!', 'success');
    } catch (error) {
      console.error('Error downloading Excel:', error);
      showSnackbar('Failed to download Excel.', 'error');
    }
  };

  const handleDownloadPdf = useCallback(() => {
    try {
      const doc = new jsPDF('p', 'pt');
      const marginLeft = 30;
      const imgWidth = 100;
      const imgHeight = 50;
      // Add URA logo at the top
      doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('URA PDU Assets List', marginLeft + 120, 50);

      const columns = [
        { header: 'Lot Number', dataKey: 'lotNumber' },
        { header: 'Description', dataKey: 'description' },
        { header: 'Status', dataKey: 'status' },
        { header: 'Bidder TIN', dataKey: 'bidderTin' },
        { header: 'Year', dataKey: 'year' }
      ];

      const tableData = fullyPaidLots.map((lot) => {
        const winningBid = lot.bids.find((bid) => bid.currentHighest === 'Y');
        return {
          lotNumber: lot.lotNumber,
          description: lot.description,
          status: lot.status,
          bidderTin: winningBid?.tin || 'N/A',
          year: winningBid?.year || 'N/A'
        };
      });

      autoTable(doc, {
        startY: 80,
        head: [columns.map((col) => col.header)],
        body: tableData.map((row) => columns.map((col) => row[col.dataKey])),
        styles: { fontSize: 10, halign: 'left', valign: 'middle' },
        headStyles: {
          fillColor: [173, 216, 230],
          textColor: [0, 0, 0],
          fontSize: 12,
          fontStyle: 'bold'
        },
        alternateRowStyles: { fillColor: [240, 248, 255] },
        theme: 'grid',
        margin: { left: marginLeft, right: marginLeft },
        didDrawPage: (data) => {
          const pageSize = doc.internal.pageSize;
          const pageHeight = pageSize.height || pageSize.getHeight();
          doc.setFontSize(10);
          doc.text(
            `Generated on: ${new Date().toLocaleDateString()} | Page ${doc.internal.getNumberOfPages()}`,
            data.settings.margin.left,
            pageHeight - 10
          );
        }
      });

      const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 80;
      doc.setFontSize(12);
      doc.text("Reviewed by: ___________________________", marginLeft, finalY + 30);
      doc.text("Approved by: ___________________________", marginLeft, finalY + 50);
      doc.text("Date: ___________________________", marginLeft, finalY + 70);

      doc.save('URA_PDU_Handover.pdf');
      showSnackbar('PDF downloaded!', 'success');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      showSnackbar('Failed to download PDF.', 'error');
    }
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
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h4" component="div" fontWeight="bold" sx={{ color: 'primary.main' }}>
              Assets Handover Table
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Download Excel" arrow>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleDownloadExcel}
                  disabled={fullyPaidLots.length === 0}
                  startIcon={<DownloadIcon />}
                  sx={{
                    borderRadius: '50px',
                    textTransform: 'none',
                    '&:hover': { backgroundColor: '#1e88e5' }
                  }}
                >
                  Excel
                </Button>
              </Tooltip>
              <Tooltip title="Download PDF" arrow>
                <Button
                  variant="contained"
                  color="error"
                  onClick={handleDownloadPdf}
                  disabled={fullyPaidLots.length === 0}
                  startIcon={<PictureAsPdfIcon />}
                  sx={{
                    borderRadius: '500px',
                    textTransform: 'none',
                    '&:hover': { backgroundColor: '#d32f2f' }
                  }}
                >
                  PDF
                </Button>
              </Tooltip>
            </Box>
          </Box>
          <Box
            sx={{
              height: '2px',
              mt: 1,
              background: 'linear-gradient(to right, #1976d2, #42a5f5)',
              width: '100%'
            }}
          />
        </Box>



        {/* Assets Table */}
        <Card sx={{ padding: '20px', mb: 2 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>

                  <TableCell>Lot Number</TableCell>
                  <TableCell>Bidder TIN</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date Paid</TableCell>

                  <TableCell>Year</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fullyPaidLots.map((lot, index) => {
                  const winningBid = lot.bids.find((bid) => bid.currentHighest === 'Y');
                  return (
                    <TableRow key={lot.instanceId}>

                      <TableCell>{lot.lotNumber}</TableCell>
                      <TableCell>{winningBid?.tin || 'N/A'}</TableCell>
                      <TableCell>
                        {winningBid?.fullyPaid === "Y" ? (
                          <Chip label="Fully Paid" color="success" sx={{ borderRadius: '50px' }} />
                        ) : (
                          <Chip label="Not Paid" color="error" sx={{ borderRadius: '9999px' }} />
                        )}
                      </TableCell>
                      <TableCell>
                        {winningBid?.fullyPaidDate
                          ? format(new Date(winningBid.fullyPaidDate), "EEE do MMM yyyy hh.mma")
                            .replace("AM", "am")
                            .replace("PM", "pm")
                          : 'N/A'}
                      </TableCell>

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
      </Box>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AssetsHandover;

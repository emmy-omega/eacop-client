import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Snackbar, Alert } from '@mui/material';
import { useParams, useHistory } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';
import LoadingScreen from 'components/LoadingScreen';
import ErrorScreen from 'components/ErrorScreen';

/**
 * Helper function to build a bid details row.
 * For bids with fullyPaid === "Y", extra buyer/PRN details are added.
 */
const getBidReportRow = (handover, bid, index) => {
    const buyerDetails = bid.fullyPaid === "Y" ? {
        nameOfBuyer: handover.recipientName || 'N/A',
        buyerAddress: handover.recipientEmail || 'N/A',
        buyerContact: handover.recipientNumber || 'N/A',
        prn: handover.auctionLot?.prns?.find((p) => p.TIN === bid.tin)?.prn || 'N/A',
        prnStatus: handover.auctionLot?.prns?.find((p) => p.TIN === bid.tin)?.status || 'N/A'
    } : {
        nameOfBuyer: 'N/A',
        buyerAddress: 'N/A',
        buyerContact: 'N/A',
        prn: 'N/A',
        prnStatus: 'N/A'
    };

    return {
        serialNumber: index + 1,
        bidAmount: bid.bidAmount || 'N/A',
        currentHighest: bid.currentHighest || 'N/A',
        tin: bid.tin || 'N/A',
        lotPrice: bid.lotPrice || 'N/A',
        year: bid.year || 'N/A',
        nameOfBuyer: buyerDetails.nameOfBuyer,
        buyerAddress: buyerDetails.buyerAddress,
        buyerContact: buyerDetails.buyerContact,
        prn: buyerDetails.prn,
        prnStatus: buyerDetails.prnStatus
    };
};

const BidDetailsTable = () => {
    // Retrieve auctionId from URL parameters
    const { auctionId } = useParams();
    const history = useHistory();

    const [auctionDetail, setAuctionDetail] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        const fetchAuctionDetail = async () => {
            try {
                setIsLoading(true);
                // Retrieve all handovers and then filter by instanceId
                const result = await AuctionPlanApis.retrieveHandovers({
                    'page-size': 1000,
                    'order-by': 'instanceId',
                    'page-number': 0
                });
                const auction = result.data.find(h => String(h.instanceId) === auctionId);
                if (auction) {
                    setAuctionDetail(auction);
                } else {
                    setError('Auction not found');
                }
            } catch (err) {
                setError(err.message || 'Failed to fetch auction details');
            } finally {
                setIsLoading(false);
            }
        };
        fetchAuctionDetail();
    }, [auctionId]);

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    // Download the auction lot details and bid details as a PDF document
    const handleDownloadPDF = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;
            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            const lotNumber = auctionDetail.auctionLot?.lotNumber || 'N/A';
            doc.text(`Auction Details for Lot ${lotNumber}`, marginLeft + 120, 50);

            // Lot details table
            const lotDetails = [
                ['Description', auctionDetail.auctionLot?.description || 'N/A'],
                ['Asset Type', auctionDetail.auctionLot?.items?.[0]?.assetType || 'N/A'],
                ['Location', auctionDetail.auctionLot?.items?.[0]?.location || 'N/A'],
                ['Reserve Price', auctionDetail.auctionLot?.reservePrice ? auctionDetail.auctionLot.reservePrice.toLocaleString() : 'N/A']
            ];
            doc.autoTable({
                startY: 80,
                body: lotDetails,
                styles: { fontSize: 10 },
                theme: 'striped'
            });

            // Bid details table
            const bidRows = auctionDetail.auctionLot?.bids?.map((bid, idx) => {
                const row = getBidReportRow(auctionDetail, bid, idx);
                return [
                    row.serialNumber,
                    row.bidAmount,
                    row.currentHighest,
                    row.tin,
                    row.lotPrice,
                    row.year,
                    row.nameOfBuyer,
                    row.buyerAddress,
                    row.buyerContact
                ];
            }) || [];
            const bidHeaders = [[
                'S/N', 'Bid Amount', 'Current Highest', 'TIN', 'Lot Price', 'Year', 'Buyer Name', 'Buyer Address', 'Buyer Contact'
            ]];
            doc.autoTable({
                startY: doc.lastAutoTable.finalY + 20,
                head: bidHeaders,
                body: bidRows,
                styles: { fontSize: 8 },
                headStyles: { fillColor: [173, 216, 230] }
            });
            doc.save(`Auction_Details_Lot_${lotNumber}.pdf`);
            setSnackbar({ open: true, message: 'PDF downloaded successfully', severity: 'success' });
        } catch (error) {
            console.error(error);
            setSnackbar({ open: true, message: 'Failed to download PDF', severity: 'error' });
        }
    };

    // Download the bid details as an Excel file
    const handleDownloadExcel = () => {
        try {
            const lotNumber = auctionDetail.auctionLot?.lotNumber || 'N/A';
            const data = auctionDetail.auctionLot?.bids?.map((bid, idx) => {
                const row = getBidReportRow(auctionDetail, bid, idx);
                return {
                    'S/N': row.serialNumber,
                    'Bid Amount': row.bidAmount,
                    'Current Highest': row.currentHighest,
                    'TIN': row.tin,
                    'Lot Price': row.lotPrice,
                    'Year': row.year,
                    'Buyer Name': row.nameOfBuyer,
                    'Buyer Address': row.buyerAddress,
                    'Buyer Contact': row.buyerContact
                };
            }) || [];
            const worksheet = utils.json_to_sheet(data);
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'BidDetails');
            writeFile(workbook, `Auction_Details_Lot_${lotNumber}.xlsx`);
            setSnackbar({ open: true, message: 'Excel downloaded successfully', severity: 'success' });
        } catch (error) {
            console.error(error);
            setSnackbar({ open: true, message: 'Failed to download Excel', severity: 'error' });
        }
    };

    if (isLoading) return <LoadingScreen />;
    if (error) return <ErrorScreen error={error} />;
    if (!auctionDetail) return null;

    const lot = auctionDetail.auctionLot;
    const bidRows = lot?.bids?.map((bid, idx) => getBidReportRow(auctionDetail, bid, idx)) || [];

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ mb: 2, textDecoration: 'underline' }}>
                Auction Details for Lot {lot?.lotNumber || 'N/A'}
            </Typography>
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1">
                    <strong>Description:</strong> {lot?.description || 'N/A'}
                </Typography>
                <Typography variant="subtitle1">
                    <strong>Asset Type:</strong> {lot?.items?.[0]?.assetType || 'N/A'}
                </Typography>
                <Typography variant="subtitle1">
                    <strong>Location:</strong> {lot?.items?.[0]?.location || 'N/A'}
                </Typography>
                <Typography variant="subtitle1">
                    <strong>Reserve Price:</strong> {lot?.reservePrice ? lot.reservePrice.toLocaleString() : 'N/A'}
                </Typography>
            </Box>
            <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table>
                    <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                        <TableRow>
                            {[
                                'S/N',
                                'Bid Amount',
                                'Current Highest',
                                'TIN',
                                'Lot Price',
                                'Year',
                                'Buyer Name',
                                'Buyer Address',
                                'Buyer Contact'
                            ].map(header => (
                                <TableCell key={header} sx={{ fontWeight: 'bold' }}>
                                    {header}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {bidRows.map(row => (
                            <TableRow key={row.serialNumber}>
                                <TableCell>{row.serialNumber}</TableCell>
                                <TableCell>{row.bidAmount}</TableCell>
                                <TableCell>{row.currentHighest}</TableCell>
                                <TableCell>{row.tin}</TableCell>
                                <TableCell>{row.lotPrice}</TableCell>
                                <TableCell>{row.year}</TableCell>
                                <TableCell>{row.nameOfBuyer}</TableCell>
                                <TableCell>{row.buyerAddress}</TableCell>
                                <TableCell>{row.buyerContact}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                <Button variant="contained" color="error" startIcon={<PictureAsPdfIcon />} onClick={handleDownloadPDF}>
                    Download PDF
                </Button>
                <Button variant="contained" color="success" startIcon={<GridOnIcon />} onClick={handleDownloadExcel}>
                    Download Excel
                </Button>
            </Box>
            <Button variant="outlined" onClick={() => history.goBack()}>
                Back
            </Button>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default BidDetailsTable;

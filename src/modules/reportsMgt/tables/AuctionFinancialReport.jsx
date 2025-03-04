import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Button,
    TextField,
    Modal,
    Tooltip,
    InputAdornment
} from '@mui/material';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import InfoIcon from '@mui/icons-material/Info';
import SearchIcon from '@mui/icons-material/Search';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip as ChartTooltip,
    Legend
} from 'chart.js';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartTooltip, Legend);

const AuctionFinancialReport = () => {
    const [handovers, setHandovers] = useState([]);
    const [filteredHandovers, setFilteredHandovers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedHandover, setSelectedHandover] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);


    useEffect(() => {
        const fetchHandovers = async () => {
            try {
                const data = await AuctionPlanApis.getHandoverDetails();
                console.log("Raw handover data:", JSON.stringify(data, null, 2));

                const sorted = data.sort((a, b) => (b.instanceId || 0) - (a.instanceId || 0));
                setHandovers(sorted);
                setFilteredHandovers(sorted);
            } catch (error) {
                console.error('Error fetching handover details:', error);
            }
        };

        fetchHandovers();
    }, []);


    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        if (query === '') {
            setFilteredHandovers(handovers);
        } else {
            const filtered = handovers.filter((handover) => {
                return (
                    (handover.recipientName &&
                        handover.recipientName.toLowerCase().includes(query.toLowerCase())) ||
                    (handover.recipientEmail &&
                        handover.recipientEmail.toLowerCase().includes(query.toLowerCase())) ||
                    (handover.recipientTin &&
                        handover.recipientTin.toLowerCase().includes(query.toLowerCase())) ||
                    (handover.lotNumber && handover.lotNumber.toString().includes(query))
                );
            });
            setFilteredHandovers(filtered);
        }
    };


    const handleOpenModal = (handover) => {
        setSelectedHandover(handover);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedHandover(null);
    };


    const chartData = () => {
        const dataByInstance = {};
        handovers.forEach((item) => {
            if (item.lotDetails && Array.isArray(item.lotDetails)) {
                item.lotDetails.forEach((lot) => {

                    const instanceID = lot.instanceID || 'Unknown';

                    const projectedPrice = lot.lotPrice ? lot.lotPrice * 1.1 : 0;
                    dataByInstance[instanceID] = (dataByInstance[instanceID] || 0) + projectedPrice;
                });
            }
        });
        return {
            labels: Object.keys(dataByInstance),
            datasets: [
                {
                    label: 'Projected Lot Price (UGX)',
                    data: Object.values(dataByInstance).map((val) => Number(val.toFixed(2))),
                    backgroundColor: 'rgba(75, 192, 192, 0.6)'
                }
            ]
        };
    };


    const handleDownloadPdf = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;


            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text('Auction Financial Report', marginLeft + 120, 50);

            const columns = [
                { header: 'Lot Number', dataKey: 'lotNumber' },
                { header: 'Recipient', dataKey: 'recipientName' },
                { header: 'TIN', dataKey: 'recipientTin' },
                { header: 'Lot Price (UGX)', dataKey: 'lotPrice' },
                { header: 'Instance ID', dataKey: 'instanceID' },
                { header: 'Status', dataKey: 'status' }
            ];


            const tableData = [];
            filteredHandovers.forEach((handover) => {
                if (handover.lotDetails && Array.isArray(handover.lotDetails)) {
                    handover.lotDetails.forEach((lot) => {
                        tableData.push({
                            lotNumber: handover.lotNumber,
                            recipientName: handover.recipientName || handover.recipientEmail,
                            recipientTin: handover.recipientTin,
                            lotPrice: lot.lotPrice ? Number(lot.lotPrice).toLocaleString('en-UG') : '0',
                            instanceID: lot.instanceID || 'Unknown',
                            status: handover.status
                        });
                    });
                }
            });

            doc.autoTable({
                startY: 80,
                head: [columns.map((col) => col.header)],
                body: tableData.map((row) => [
                    row.lotNumber,
                    row.recipientName,
                    row.recipientTin,
                    row.lotPrice,
                    row.instanceID,
                    row.status
                ]),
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
            doc.text('Reviewed by: ___________________________', marginLeft, finalY + 30);
            doc.text('Approved by: ___________________________', marginLeft, finalY + 50);
            doc.text('Date: ___________________________', marginLeft, finalY + 70);

            doc.save('URA_PDU_Auction_Financial_Report.pdf');
            console.log('PDF downloaded');
        } catch (error) {
            console.error('Error downloading PDF:', error);
        }
    };


    const handleDownloadExcel = () => {
        const dataForExcel = [];
        filteredHandovers.forEach((handover) => {
            if (handover.lotDetails && Array.isArray(handover.lotDetails)) {
                handover.lotDetails.forEach((lot) => {
                    dataForExcel.push({
                        'Lot Number': handover.lotNumber,
                        'Recipient': handover.recipientName || handover.recipientEmail,
                        'TIN': handover.recipientTin,
                        'Lot Price (UGX)': lot.lotPrice,
                        'Instance ID': lot.instanceID || 'Unknown',
                        'Status': handover.status
                    });
                });
            }
        });
        const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Financial Report');
        XLSX.writeFile(workbook, 'URA_PDU_Auction_Financial_Report.xlsx');
    };

    return (
        <Box p={3}>

            <Paper
                elevation={2}
                sx={{
                    p: { xs: 3, md: 2 },
                    mb: 3,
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
                        Auction Financial Report Dashboard
                    </Typography>
                    <Typography variant="subtitle1" sx={{ mt: 1 }}>
                        View detailed financial transactions, projections per auction lot, and estimates for each bid.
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


            <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
                <TextField
                    label="Search"
                    variant="outlined"
                    size="small"
                    value={searchQuery}
                    onChange={handleSearch}
                    placeholder="Type to filter assets"
                    helperText="Filter by recipient, email, TIN or lot number"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: 'blue' }} />
                            </InputAdornment>
                        )
                    }}
                    sx={{
                        width: 400,
                        '& .MuiOutlinedInput-root': {
                            borderRadius: '8px',
                            transition: 'all 0.3s ease-in-out',
                            '& fieldset': {
                                borderColor: 'grey.400'
                            },
                            '&:hover fieldset': {
                                borderColor: 'primary.main'
                            },
                            '&.Mui-focused fieldset': {
                                borderColor: 'primary.main',
                                boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.25)'
                            }
                        },
                        '& .MuiInputLabel-root': {
                            color: 'grey.600'
                        },
                        '& .MuiFormHelperText-root': {
                            color: 'grey.500'
                        }
                    }}
                />
                <Box>
                    <Button variant="contained" color="primary" onClick={handleDownloadPdf} sx={{ mr: 1 }}>
                        Download PDF
                    </Button>
                    <Button variant="contained" color="secondary" onClick={handleDownloadExcel}>
                        Download Excel
                    </Button>
                </Box>
            </Box>


            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Lot Number</TableCell>
                            <TableCell>Recipient</TableCell>
                            <TableCell>TIN</TableCell>
                            <TableCell>Lot Price (UGX)</TableCell>
                            <TableCell>Instance ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Details</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredHandovers.map((handover) => {
                            if (handover.lotDetails && Array.isArray(handover.lotDetails)) {
                                return handover.lotDetails.map((lot, i) => (
                                    <TableRow key={`${handover.instanceId}-${i}`}>
                                        <TableCell>{handover.lotNumber}</TableCell>
                                        <TableCell>{handover.recipientName || handover.recipientEmail}</TableCell>
                                        <TableCell>{handover.recipientTin}</TableCell>
                                        <TableCell>
                                            {lot.lotPrice ? Number(lot.lotPrice).toLocaleString('en-UG') : '0'}
                                        </TableCell>
                                        <TableCell>{lot.instanceID || 'Unknown'}</TableCell>
                                        <TableCell>{handover.status}</TableCell>
                                        <TableCell>
                                            <Tooltip title="View Details">
                                                <IconButton onClick={() => handleOpenModal(handover)}>
                                                    <InfoIcon color="action" />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ));
                            }
                            return null;
                        })}
                    </TableBody>
                </Table>
            </TableContainer>


            <Modal open={modalOpen} onClose={handleCloseModal} aria-labelledby="detail-modal-title">
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 600,
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 4,
                        borderRadius: 2
                    }}
                >
                    {selectedHandover && (
                        <>
                            <Typography id="detail-modal-title" variant="h6" gutterBottom>
                                Handover Details - Lot {selectedHandover.lotNumber}
                            </Typography>
                            <Typography variant="body1" gutterBottom>
                                Recipient: {selectedHandover.recipientName || selectedHandover.recipientEmail}
                            </Typography>
                            <Typography variant="body1" gutterBottom>
                                TIN: {selectedHandover.recipientTin}
                            </Typography>
                            <Typography variant="body1" gutterBottom>
                                Status: {selectedHandover.status}
                            </Typography>
                            <Button onClick={handleCloseModal} variant="contained" color="primary" sx={{ mt: 2 }}>
                                Close
                            </Button>
                        </>
                    )}
                </Box>
            </Modal>


            <Box mt={4}>
                <Typography variant="h6" gutterBottom>
                    Financial Projections per Auction Lot
                </Typography>
                <Bar data={chartData()} options={{ responsive: true, plugins: { legend: { position: 'top' } } }} />
            </Box>
        </Box>
    );
};

export default AuctionFinancialReport;

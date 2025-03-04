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
    InputAdornment,
    Card,
    CardHeader,
    CardContent
} from '@mui/material';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';
import GroupIcon from '@mui/icons-material/Group';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip as ChartTooltip,
    Legend
} from 'chart.js';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

ChartJS.register(ArcElement, ChartTooltip, Legend);

const CustomerReport = () => {
    const [handovers, setHandovers] = useState([]);
    const [uniqueCustomers, setUniqueCustomers] = useState([]);
    const [filteredCustomers, setFilteredCustomers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);


    useEffect(() => {
        const fetchHandovers = async () => {
            try {
                const data = await AuctionPlanApis.getHandoverDetails();

                const sorted = data.sort((a, b) => (b.instanceId || 0) - (a.instanceId || 0));
                setHandovers(sorted);

                const seen = new Set();
                const uniques = sorted.filter(record => {
                    if (record.recipientTin && !seen.has(record.recipientTin)) {
                        seen.add(record.recipientTin);
                        return true;
                    }
                    return false;
                });
                setUniqueCustomers(uniques);
                setFilteredCustomers(uniques);
            } catch (error) {
                console.error('Error fetching handover details:', error);
            }
        };
        fetchHandovers();
    }, []);


    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchTerm(query);
        if (query === '') {
            setFilteredCustomers(uniqueCustomers);
        } else {
            const filtered = uniqueCustomers.filter((customer) => {
                return (
                    (customer.recipientName &&
                        customer.recipientName.toLowerCase().includes(query.toLowerCase())) ||
                    (customer.recipientEmail &&
                        customer.recipientEmail.toLowerCase().includes(query.toLowerCase())) ||
                    (customer.recipientNumber &&
                        customer.recipientNumber.toLowerCase().includes(query.toLowerCase())) ||
                    (customer.recipientTin &&
                        customer.recipientTin.toLowerCase().includes(query.toLowerCase()))
                );
            });
            setFilteredCustomers(filtered);
        }
    };


    const handleOpenModal = (customer) => {
        setSelectedCustomer(customer);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedCustomer(null);
    };


    const chartData = () => {
        const statusCounts = {};
        uniqueCustomers.forEach(customer => {
            const status = customer.status || 'Unknown';
            statusCounts[status] = (statusCounts[status] || 0) + 1;
        });
        return {
            labels: Object.keys(statusCounts),
            datasets: [
                {
                    data: Object.values(statusCounts),
                    backgroundColor: ['#36A2EB', '#FF6384', '#FFCE56', '#4BC0C0', '#9966FF']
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
            doc.text('Auction Bidder Report ', marginLeft + 120, 50);


            const columns = [
                { header: 'Name', dataKey: 'recipientName' },
                { header: 'Email', dataKey: 'recipientEmail' },
                { header: 'Number', dataKey: 'recipientNumber' },
                { header: 'TIN', dataKey: 'recipientTin' },
                { header: 'Status', dataKey: 'status' }
            ];

            const tableData = filteredCustomers.map((customer) => [
                customer.recipientName,
                customer.recipientEmail,
                customer.recipientNumber,
                customer.recipientTin,
                customer.status
            ]);

            doc.autoTable({
                startY: 80,
                head: [columns.map(col => col.header)],
                body: tableData,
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

            doc.save('URA_PDU_Auction_Bidders_Report.pdf');
            console.log('PDF downloaded');
        } catch (error) {
            console.error('Error downloading PDF:', error);
        }
    };


    const handleDownloadExcel = () => {
        const dataForExcel = filteredCustomers.map((customer) => ({
            'Name': customer.recipientName,
            'Email': customer.recipientEmail,
            'Number': customer.recipientNumber,
            'TIN': customer.recipientTin,
            'Status': customer.status
        }));
        const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Customer Report');
        XLSX.writeFile(workbook, 'URA_PDU_Auction_Bidders_Report.xlsx');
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
                        <GroupIcon sx={{ mr: 1, color: 'primary.main' }} />
                        Bidder Report Dashboard
                    </Typography>
                    <Typography variant="subtitle1" sx={{ mt: 1 }}>
                        Easily manage, validate, and track customer and vendor records.
                        View performance metrics and detailed information for all unique records.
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


            <Card
                sx={{
                    borderRadius: 2,
                    boxShadow: 3,
                    overflow: 'visible',
                    paddingBottom: 2,
                    mb: 3
                }}
            >
                <CardHeader
                    title={
                        <Box>
                            <Box display="flex" alignItems="center">
                                <GroupIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="h5" component="div" fontWeight="bold">
                                    Customer Status Distribution
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    height: '2px',
                                    mt: 0.5,
                                    background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                                }}
                            />
                        </Box>
                    }
                />
                <CardContent>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        Overview of handovers that have been approved,rejected and pending review .
                    </Typography>

                    <Box sx={{ maxWidth: 300, mx: 'auto' }}>
                        <Pie data={chartData()} />
                    </Box>
                </CardContent>
            </Card>

            <Typography variant="h5" component="div" fontWeight="bold">
                <ShoppingCartIcon sx={{ fontSize: 25, color: 'blue', mr: 1 }} />
                Auction Bidders Report
                <Box
                    sx={{
                        height: '2px',
                        mt: 0.5,
                        background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                    }}
                />
            </Typography>
            <br />


            <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
                <TextField
                    label="Search"
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={handleSearch}
                    placeholder="Type to filter assets"
                    helperText="Filter by asset number, category, location, or description"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon color="action" sx={{ color: 'blue' }} />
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
                            <TableCell>Name</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Number</TableCell>
                            <TableCell>TIN</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Details</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredCustomers.map((customer, index) => (
                            <TableRow key={index}>
                                <TableCell>{customer.recipientName}</TableCell>
                                <TableCell>{customer.recipientEmail}</TableCell>
                                <TableCell>{customer.recipientNumber}</TableCell>
                                <TableCell>{customer.recipientTin}</TableCell>
                                <TableCell>{customer.status}</TableCell>
                                <TableCell>
                                    <Tooltip title="View Details">
                                        <IconButton onClick={() => handleOpenModal(customer)}>
                                            <VisibilityIcon sx={{ color: 'blue' }} />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>


            <Modal open={modalOpen} onClose={handleCloseModal} aria-labelledby="customer-detail-modal-title">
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
                    {selectedCustomer && (
                        <>

                            <Box
                                display="flex"
                                alignItems="center"
                                sx={{
                                    borderBottom: '2px solid',
                                    borderImage: 'linear-gradient(to right, #1976d2, #42a5f5) 1',
                                    mb: 2,
                                    pb: 1
                                }}
                            >
                                <PersonIcon sx={{ color: '#1976d2', mr: 1, fontSize: 28 }} />
                                <Typography id="customer-detail-modal-title" variant="h6" sx={{ fontWeight: 'bold' }}>
                                    Bidder Details - {selectedCustomer.recipientName}
                                </Typography>
                            </Box>


                            <Box display="flex" alignItems="center" mb={1}>
                                <EmailIcon sx={{ color: '#42a5f5', mr: 1 }} />
                                <Typography variant="body1">Email: {selectedCustomer.recipientEmail}</Typography>
                            </Box>
                            <Box display="flex" alignItems="center" mb={1}>
                                <PhoneIcon sx={{ color: '#42a5f5', mr: 1 }} />
                                <Typography variant="body1">Number: {selectedCustomer.recipientNumber}</Typography>
                            </Box>
                            <Box display="flex" alignItems="center" mb={1}>
                                <AccountBalanceIcon sx={{ color: '#42a5f5', mr: 1 }} />
                                <Typography variant="body1">TIN: {selectedCustomer.recipientTin}</Typography>
                            </Box>
                            <Box display="flex" alignItems="center" mb={1}>
                                <CheckCircleIcon sx={{ color: '#42a5f5', mr: 1 }} />
                                <Typography variant="body1">Status: {selectedCustomer.status}</Typography>
                            </Box>

                            <Button onClick={handleCloseModal} variant="contained" color="primary" sx={{ mt: 2 }}>
                                Close
                            </Button>
                        </>
                    )}
                </Box>
            </Modal>


        </Box>
    );
};

export default CustomerReport;

import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead, Card,
    TableRow,
    Paper, TextField, MenuItem, IconButton, Tooltip,
    Snackbar,
    Alert,
    Modal,
    TablePagination
} from '@mui/material';
import { Edit, Delete, Visibility, FileDownload } from "@mui/icons-material";

import { useNavigate } from 'react-router-dom';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

import AuctionPlanApis from '../apis/AuctionPlanApis';

const mockHandovers = [
    { id: 1, lotID: "L001", bidderName: "William Sentamu", status: "Pending", date: "2025-01-20" },
    { id: 2, lotID: "L002", bidderName: "Baguma Moses", status: "Completed", date: "2025-01-15" },
    { id: 3, lotID: "L003", bidderName: "Peter Kimera", status: "Ongoing", date: "2025-01-18" },
];

const AssetsHandover = () => {
    const [handovers, setHandovers] = useState(mockHandovers);
    const [filters, setFilters] = useState({ lotID: "", bidderName: "", status: "", dateRange: "" });
    // const [page, setPage] = useState(0);
    // const [rowsPerPage, setRowsPerPage] = useState(5);
    const [selectedHandover, setSelectedHandover] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);
    const [isAddModalOpen, setAddModalOpen] = useState(false);

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handlePageChange = (event, newPage) => setPage(newPage);

    const handleRowsPerPageChange = (event) => setRowsPerPage(parseInt(event.target.value, 10));

    const openModal = (handover) => {
        setSelectedHandover(handover);
        setModalOpen(true);
    };

    const closeModal = () => {
        setSelectedHandover(null);
        setModalOpen(false);
    };

    const handleAddNew = () => setAddModalOpen(true);

    const closeAddModal = () => setAddModalOpen(false);

    const handleExport = () => {
        const csvContent = "data:text/csv;charset=utf-8," +
            ["Lot ID,Bidder Name,Status,Date"].join(",") + "\n" +
            handovers.map(h => `${h.lotID},${h.bidderName},${h.status},${h.date}`).join("\n");
        const link = document.createElement("a");
        link.href = encodeURI(csvContent);
        link.download = "asset_handovers.csv";
        link.click();
    };


    const [rows, setRows] = useState([]); // Data to display
    const [totalItems, setTotalItems] = useState(1000); // Total records from the API
    const [page, setPage] = useState(0); // Current page (zero-based index)
    const [rowsPerPage, setRowsPerPage] = useState(10); // Records per page

    const navigate = useNavigate();
    const handleViewLotDetails = (lotID) => {
        navigate(`/assets-management/lot-details/${lotID}`);
    };


    // Fetch auction plans
    useEffect(() => {
        if (page * rowsPerPage >= totalItems && totalItems > 0) {
            // Adjust page if the current page exceeds the total available pages
            setPage(Math.max(0, Math.ceil(totalItems / rowsPerPage) - 1));
        } else {
            fetchData(page, 'instanceId', rowsPerPage);
        }
    }, [page, rowsPerPage, totalItems]);

    const fetchData = (page, orderBy, pageSize) => {
        AuctionPlanApis.getAllAssets({ 'page-size': pageSize, 'order-by': orderBy, 'page-number': page }).then((result) => {
            setAuctionableAssets(result.data);
            setRows(result.data || []);
        });
    };





    return (
        <>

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
                {/* Left Side Content */}
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                        Asset Handover Management
                    </Typography>
                    <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>

                        Manage your Hand-over process. Review the assets scheduled for handover. Ensure that all documentation is in order and that the assets have been verified before proceeding
                    </Typography>

                </Box>

                {/* Right Side Image or Icon */}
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



            <Box sx={{ padding: "20px" }}>
                {/* Table */}
                <Card sx={{ padding: "20px" }}>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Lot ID</TableCell>
                                    <TableCell>Bidder Name</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {handovers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((handover) => (
                                    <TableRow key={handover.id}>
                                        <TableCell>{handover.lotID}</TableCell>
                                        <TableCell>{handover.bidderName}</TableCell>
                                        <TableCell>{handover.status}</TableCell>
                                        <TableCell>{handover.date}</TableCell>
                                        <TableCell>
                                            <Tooltip title="View Lot Details">
                                                <IconButton
                                                    onClick={() => handleViewLotDetails(handover.lotID)}
                                                    color="primary"
                                                >
                                                    <Visibility />
                                                </IconButton>
                                            </Tooltip>
                                            <IconButton>

                                                <Edit />
                                            </IconButton>
                                            <IconButton>

                                                <Delete />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 15]}
                        component="div"
                        count={handovers.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                    />
                </Card>

                {/* Add and Export */}
                <Box sx={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>

                    <Button variant="outlined" onClick={handleExport} startIcon={<FileDownload />}>
                        Export CSV
                    </Button>
                </Box>


            </Box>
        </>
    );
};

export default AssetsHandover;

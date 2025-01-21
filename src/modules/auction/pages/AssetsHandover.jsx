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
import { Add } from '@mui/icons-material';
import { AssetsData } from '../data/AssetsData';
import { useNavigate } from 'react-router-dom';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { openSnackbar } from '../../../api/snackbar';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import SearchComponent from '../components/assets-search-page/SearchComponent';
import Grid from '@mui/material/Grid';
import { Container } from '@mui/system';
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
    const [currentAsset, setCurrentAsset] = useState(null);
    const [previewModal, setPreviewModal] = useState(false);
    const [auctionableAssets, setAuctionableAssets] = useState(AssetsData);
    const [rejectedAssets, setRejectedAssets] = useState([]);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [showSnackbar, setShowSnackbar] = useState(false);

    const [rows, setRows] = useState([]); // Data to display
    const [totalItems, setTotalItems] = useState(1000); // Total records from the API
    const [page, setPage] = useState(0); // Current page (zero-based index)
    const [rowsPerPage, setRowsPerPage] = useState(10); // Records per page

    const navigate = useNavigate();
    const handleViewLotDetails = (lotID) => {
        navigate(`/assets-management/lot-details/${lotID}`);
    };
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
    }, [page, rowsPerPage, totalItems]);

    const fetchData = (page, orderBy, pageSize) => {
        AuctionPlanApis.getAllAssets({ 'page-size': pageSize, 'order-by': orderBy, 'page-number': page }).then((result) => {
            setAuctionableAssets(result.data);
            setRows(result.data || []);
        });
    };

    const handlePreview = (asset) => {
        setCurrentAsset(asset);
        setPreviewModal(true);
    };

    const handleApprove = async () => {
        try {
            const formattedData = {
                data: currentAsset
            };

            let response = await AuctionPlanApis.approveAssetForLotting(formattedData);
            if (response.header.response_code === 200) {
                // setReadyForLotting((prev) => [...prev, updatedAsset]);
                setAuctionableAssets((prev) => prev.filter((item) => item !== currentAsset));
                setSnackbarMessage(`Asset ${currentAsset.assetNumber} is now available for lotting.`);
                setSnackbarSeverity('success');
                setShowSnackbar(true);
                setPreviewModal(false);
                fetchData(page, 'instanceId', rowsPerPage);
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
            filter: 'assetNumber::' + query,
            'page-size': rowsPerPage,
            'order-by': 'instanceId',
            'page-number': page
        };

        AuctionPlanApis.getAllAssets(requestData).then((result) => {
            setAuctionableAssets(result.data);
            setRows(result.data || []);
        });
    };

    const goToSearchERPAsset = () => {
        navigate('/assets-management/search-erp');
    };

    return (
        <>

            <Box sx={{ padding: "20px" }}>
                <Typography variant="h4" sx={{ marginBottom: "20px", fontWeight: "600" }}>
                    Asset Handover Management
                </Typography>

                {/* Filters */}
                <Card sx={{ padding: "20px", marginBottom: "20px" }}>
                    <Typography variant="h6" sx={{ marginBottom: "10px" }}>Filters</Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                label="Lot ID"
                                name="lotID"
                                value={filters.lotID}
                                onChange={handleFilterChange}
                                fullWidth
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                label="Bidder Name"
                                name="bidderName"
                                value={filters.bidderName}
                                onChange={handleFilterChange}
                                fullWidth
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                select
                                label="Status"
                                name="status"
                                value={filters.status}
                                onChange={handleFilterChange}
                                fullWidth
                            >
                                <MenuItem value="">All</MenuItem>
                                <MenuItem value="Pending">Pending</MenuItem>
                                <MenuItem value="Ongoing">Ongoing</MenuItem>
                                <MenuItem value="Completed">Completed</MenuItem>
                            </TextField>
                        </Grid>
                    </Grid>
                </Card>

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
                    <Button variant="contained" onClick={handleAddNew} startIcon={<Add />}>
                        Add New Handover
                    </Button>
                    <Button variant="outlined" onClick={handleExport} startIcon={<FileDownload />}>
                        Export CSV
                    </Button>
                </Box>

                {/* Modals */}
                {isModalOpen && selectedHandover && (
                    <Modal open={isModalOpen} onClose={closeModal}>
                        <Box
                            sx={{
                                position: "absolute",
                                top: "50%",
                                left: "50%",
                                transform: "translate(-50%, -50%)",
                                width: 400,
                                bgcolor: "background.paper",
                                boxShadow: 24,
                                borderRadius: 2,
                                p: 4,
                            }}
                        >
                            <Typography variant="h6">Handover Details</Typography>
                            <Typography>Lot ID: {selectedHandover.lotID}</Typography>
                            <Typography>Bidder Name: {selectedHandover.bidderName}</Typography>
                            <Typography>Status: {selectedHandover.status}</Typography>
                            <Typography>Date: {selectedHandover.date}</Typography>
                            <Button onClick={closeModal}>Close</Button>
                        </Box>
                    </Modal>
                )}

                {isAddModalOpen && (
                    <Modal open={isAddModalOpen} onClose={closeAddModal}>
                        <Box
                            sx={{
                                position: "absolute",
                                top: "50%",
                                left: "50%",
                                transform: "translate(-50%, -50%)",
                                width: 400,
                                bgcolor: "background.paper",
                                boxShadow: 24,
                                borderRadius: 2,
                                p: 4,
                            }}
                        >
                            <Typography variant="h6">Add New Handover</Typography>
                            {/* Add form fields here */}
                            <Button onClick={closeAddModal}>Close</Button>
                        </Box>
                    </Modal>
                )}
            </Box>
        </>
    );
};

export default AssetsHandover;

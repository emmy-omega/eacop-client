import React, { useEffect, useState, useMemo } from 'react';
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
    Modal,
    IconButton,
    Chip,
    CircularProgress,
    TablePagination,
    Grid,
    Card,
    CardContent,
    Tooltip,
    Tabs,
    Tab,
    Snackbar,
    Alert,
    TextField,
    InputAdornment
} from '@mui/material';
import { Visibility, GetApp as DownloadIcon, PictureAsPdf as PdfIcon } from '@mui/icons-material';
import SearchIcon from '@mui/icons-material/Search';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import SubjectOutlinedIcon from '@mui/icons-material/SubjectOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip as ReTooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { utils, writeFile } from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';

const AssetsDashboardView = () => {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [previewModalOpen, setPreviewModalOpen] = useState(false);
    const [currentAsset, setCurrentAsset] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [consentModalOpen, setConsentModalOpen] = useState(true);

    // Search handler for filtering assets by various fields.
    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    // Combine status and search filtering.
    const filteredAssets = useMemo(() => {
        let filtered = assets;
        if (filterStatus !== 'all') {
            filtered = filtered.filter((asset) => asset.status === filterStatus);
        }
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            filtered = filtered.filter(
                (asset) =>
                    (asset.assetNumber &&
                        asset.assetNumber.toString().toLowerCase().includes(lowerTerm)) ||
                    (asset.assetCategory &&
                        asset.assetCategory.toLowerCase().includes(lowerTerm)) ||
                    (asset.assetDescription &&
                        asset.assetDescription.toLowerCase().includes(lowerTerm)) ||
                    (asset.location && asset.location.toLowerCase().includes(lowerTerm))
            );
        }
        return filtered;
    }, [assets, filterStatus, searchTerm]);

    const startIndex = page * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const pageData = filteredAssets.slice(startIndex, endIndex);

    const showSnackbar = (message, severity = 'success') => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setSnackbarOpen(true);
    };

    const fetchAssets = async () => {
        setLoading(true);
        try {
            const data = await AuctionPlanApis.getAllAssetsBatch();
            setAssets(data);
        } catch (error) {
            console.error('Error fetching assets:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAssets();
    }, []);

    const statusCounts = useMemo(() => {
        return assets.reduce((acc, asset) => {
            const status = asset.status;
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});
    }, [assets]);

    const statusData = useMemo(() => {
        return [
            { status: 'DRAFTED', count: statusCounts['DRAFTED'] || 0 },
            { status: 'SUBMITTED', count: statusCounts['SUBMITTED'] || 0 },
            { status: 'APPROVED', count: statusCounts['APPROVED'] || 0 }
        ];
    }, [statusCounts]);

    const categoryCounts = useMemo(() => {
        return assets.reduce((acc, asset) => {
            const category = asset.assetCategory || 'Unknown';
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {});
    }, [assets]);

    const categoryData = useMemo(() => {
        return Object.entries(categoryCounts).map(([key, value]) => ({
            category: key,
            count: value
        }));
    }, [categoryCounts]);

    const tabOptions = useMemo(
        () => [
            { label: 'ALL', value: 'all', count: assets.length, color: '#1E88E5' },
            {
                label: 'DRAFTED',
                value: 'DRAFTED',
                count: assets.filter((a) => a.status === 'DRAFTED').length,
                color: '#90A4AE'
            },
            {
                label: 'SUBMITTED',
                value: 'SUBMITTED',
                count: assets.filter((a) => a.status === 'SUBMITTED').length,
                color: '#64B5F6'
            },
            {
                label: 'APPROVED',
                value: 'APPROVED',
                count: assets.filter((a) => a.status === 'APPROVED').length,
                color: '#42A5F5'
            }
        ],
        [assets]
    );

    const handlePreview = (asset) => {
        setCurrentAsset(asset);
        setPreviewModalOpen(true);
    };

    const handleClosePreview = () => {
        setPreviewModalOpen(false);
        setCurrentAsset(null);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleDownloadExcel = () => {
        try {
            const worksheetData = filteredAssets.map((asset) => ({
                'Asset Number': asset.assetNumber,
                Category: asset.assetCategory,
                Description: asset.assetDescription,
                Location: asset.location,
                'Reserve Price': asset.reservePrice,
                Status: asset.status
            }));
            const worksheet = utils.json_to_sheet(worksheetData);
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'Assets');
            writeFile(workbook, 'assets.xlsx');
            console.log('Excel downloaded');
            showSnackbar('Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading Excel:', error);
            showSnackbar('Failed to download Excel.', 'error');
        }
    };

    // Modified PDF download function with logo, title, formatted table and footer fields.
    const handleDownloadPdf = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;

            // Load and add URA Logo
            const imgWidth = 100;
            const imgHeight = 40;
            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);

            // Title
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text('URA PDU Assets List', marginLeft + 120, 50);

            // Column Definitions
            const columns = [
                { header: 'Asset Number', dataKey: 'assetNumber' },
                { header: 'Category', dataKey: 'assetCategory' },
                { header: 'Description', dataKey: 'assetDescription' },
                { header: 'Location', dataKey: 'location' },
                { header: 'Reserve Price (UGX)', dataKey: 'reservePrice' },
                { header: 'Status', dataKey: 'status' }
            ];

            // Table Data with formatted Reserve Price
            const tableData = filteredAssets.map((asset) => [
                asset.assetNumber,
                asset.assetCategory,
                asset.assetDescription,
                asset.location,
                asset.reservePrice
                    ? Number(asset.reservePrice).toLocaleString('en-UG')
                    : '0',
                asset.status
            ]);

            doc.autoTable({
                startY: 80,
                head: [columns.map((col) => col.header)],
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

            // Add custom fields at the bottom
            const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 80;
            doc.setFontSize(12);
            doc.text("Reviewed by: ___________________________", marginLeft, finalY + 30);
            doc.text("Approved by: ___________________________", marginLeft, finalY + 50);
            doc.text("Date: ___________________________", marginLeft, finalY + 70);

            doc.save('URA_PDU_assets.pdf');
            console.log('AssetsListTable: PDF downloaded');
            showSnackbar('PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading PDF:', error);
            showSnackbar('Failed to download PDF.', 'error');
        }
    };

    const pieColors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#8dd1e1', '#a4de6c'];

    return (
        <Box sx={{ p: 3 }}>
            {/* Banner with enhanced description */}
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
                        URA Assets Disposal Dashboard
                    </Typography>
                    <Typography variant="subtitle1" sx={{ mt: 1 }}>
                        Streamline your disposal processes with ease and efficiency.
                        Manage and monitor URA PDU asset details, statuses, and key metrics
                        all in one place.
                    </Typography>
                </Box>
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

            {/* Top cards row */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            borderRadius: 2,
                            boxShadow: 3,
                            overflow: 'visible',
                            paddingBottom: 2
                        }}
                    >
                        <Box sx={{ p: 2 }}>
                            <Box display="flex" alignItems="center">
                                <AccountBalanceWalletIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="h6" fontWeight="bold">
                                    Total Assets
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
                        <CardContent>
                            <Typography variant="h4" color="primary">
                                {assets.length}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            borderRadius: 2,
                            boxShadow: 3,
                            overflow: 'visible',
                            paddingBottom: 2,
                            height: '100%'
                        }}
                    >
                        <Box sx={{ p: 2 }}>
                            <Box display="flex" alignItems="center">
                                <BarChartOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="h6" fontWeight="bold">
                                    Asset Status Distribution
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
                        <CardContent>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={statusData}>
                                    <XAxis dataKey="status" stroke="#8884d8" />
                                    <YAxis />
                                    <ReTooltip />
                                    <Bar dataKey="count" fill="#82ca9d" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            borderRadius: 2,
                            boxShadow: 3,
                            overflow: 'visible',
                            paddingBottom: 2,
                            height: '100%'
                        }}
                    >
                        <Box
                            sx={{
                                p: 2,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}
                        >
                            <Box display="flex" alignItems="center">
                                <CategoryOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="h6" fontWeight="bold">
                                    Asset Category Distribution
                                </Typography>
                            </Box>
                        </Box>
                        <Box
                            sx={{
                                height: '2px',
                                ml: 2,
                                mr: 2,
                                mt: 0.5,
                                background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                            }}
                        />
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {categoryData.map((item) => (
                                <Box key={item.category} sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Box
                                        sx={{
                                            width: 12,
                                            height: 12,
                                            backgroundColor:
                                                pieColors[categoryData.indexOf(item) % pieColors.length],
                                            mr: 0.5
                                        }}
                                    />
                                    <Typography variant="caption">{item.category}</Typography>
                                </Box>
                            ))}
                        </Box>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        dataKey="count"
                                        nameKey="category"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={60}
                                        label
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                                        ))}
                                    </Pie>
                                    <ReTooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Search Filter Card */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            borderRadius: 2,
                            boxShadow: 3,
                            overflow: 'visible',
                            paddingBottom: 2
                        }}
                    >
                        <CardContent>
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
                                            <SearchIcon color="action" />
                                        </InputAdornment>
                                    )
                                }}
                                sx={{
                                    width: '100%',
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
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Toolbar above table */}
            <Paper elevation={2} sx={{ p: 2, mb: 2 }}>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}
                >
                    <Tabs
                        value={filterStatus}
                        onChange={(event, newValue) => {
                            setFilterStatus(newValue);
                            setPage(0);
                        }}
                        textColor="primary"
                        indicatorColor="primary"
                    >
                        {tabOptions.map((tab) => (
                            <Tab
                                key={tab.value}
                                value={tab.value}
                                label={
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Typography variant="body1" sx={{ fontWeight: 'bold', mr: 0.5 }}>
                                            {tab.label}
                                        </Typography>
                                        <Chip
                                            label={tab.count}
                                            size="small"
                                            sx={{
                                                backgroundColor: tab.color,
                                                color: 'white',
                                                fontWeight: 'bold',
                                                height: '24px',
                                                padding: '0 10px',
                                                borderRadius: '16px'
                                            }}
                                        />
                                    </Box>
                                }
                            />
                        ))}
                    </Tabs>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
                        PDU Assets List
                    </Typography>
                    <Box sx={{ mt: { xs: 1, md: 0 } }}>
                        <Button
                            variant="outlined"
                            color="primary"
                            onClick={handleDownloadExcel}
                            sx={{ mr: 1 }}
                            startIcon={<DownloadIcon />}
                        >
                            Download Excel
                        </Button>
                        <Button
                            variant="outlined"
                            color="error"
                            onClick={handleDownloadPdf}
                            startIcon={<PdfIcon />}
                        >
                            Download PDF
                        </Button>
                    </Box>
                </Box>
            </Paper>

            {/* Assets Table */}
            <Paper elevation={2} sx={{ p: 2 }}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        <TableContainer>
                            <Table>
                                <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Asset Number</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Location</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Reserve Price</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Details</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {pageData.map((asset) => (
                                        <TableRow
                                            key={asset.assetNumber}
                                            sx={{ '&:hover': { backgroundColor: '#fafafa' } }}
                                        >
                                            <TableCell
                                                sx={{
                                                    maxWidth: '120px',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                <Typography variant="subtitle1" fontWeight="bold">
                                                    {asset.assetNumber}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{asset.assetCategory}</TableCell>
                                            <TableCell>{asset.assetDescription}</TableCell>
                                            <TableCell>{asset.location}</TableCell>
                                            <TableCell>
                                                UGX{' '}
                                                {new Intl.NumberFormat('en-UG', {
                                                    minimumFractionDigits: 0
                                                }).format(asset.reservePrice)}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={asset.status}
                                                    color={
                                                        asset.status === 'APPROVED'
                                                            ? 'success'
                                                            : asset.status === 'SUBMITTED'
                                                                ? 'info'
                                                                : 'default'
                                                    }
                                                    variant="outlined"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Tooltip title="View Details">
                                                    <IconButton color="primary" onClick={() => handlePreview(asset)}>
                                                        <Visibility />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <TablePagination
                            rowsPerPageOptions={[5, 10, 20, 50]}
                            component="div"
                            count={filteredAssets.length}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                        />
                    </>
                )}
            </Paper>

            {/* Preview Modal */}
            <Modal open={previewModalOpen} onClose={handleClosePreview}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: 300, md: 600 },
                        bgcolor: 'background.paper',
                        borderRadius: '12px',
                        boxShadow: 24,
                        p: 4,
                        maxHeight: '80vh',
                        overflowY: 'auto'
                    }}
                >
                    <Typography
                        variant="h5"
                        sx={{
                            mb: 2,
                            fontWeight: 'bold',
                            textAlign: 'center',
                            textDecoration: 'underline',
                            textDecorationColor: 'blue',
                            textDecorationThickness: '4px'
                        }}
                    >
                        Asset Details
                    </Typography>
                    {currentAsset && (
                        <>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <FingerprintIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="body1" color="text.secondary" fontWeight="bold">
                                    <strong>Asset Number:</strong> {currentAsset.assetNumber}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <CategoryOutlinedIcon sx={{ color: '#42a5f5', mr: 1 }} />
                                <Typography variant="body1" color="text.secondary">
                                    <strong>Category:</strong> {currentAsset.assetCategory}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <SubjectOutlinedIcon sx={{ color: '#64b5f6', mr: 1 }} />
                                <Typography variant="body1" color="text.secondary">
                                    <strong>Description:</strong> {currentAsset.assetDescription}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <LocationOnOutlinedIcon sx={{ color: '#ff8042', mr: 1 }} />
                                <Typography variant="body1" color="text.secondary">
                                    <strong>Location:</strong> {currentAsset.location}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <AttachMoneyOutlinedIcon sx={{ color: '#8dd1e1', mr: 1 }} />
                                <Typography variant="body1" color="text.secondary">
                                    <strong>Reserve Price:</strong>{' '}
                                    {new Intl.NumberFormat('en-UG', {
                                        style: 'currency',
                                        currency: 'UGX',
                                        minimumFractionDigits: 0
                                    }).format(currentAsset.reservePrice)}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <InfoOutlinedIcon sx={{ color: '#1565c0', mr: 1 }} />
                                <Chip
                                    label={currentAsset.status}
                                    color={
                                        currentAsset.status === 'APPROVED'
                                            ? 'success'
                                            : currentAsset.status === 'SUBMITTED'
                                                ? 'info'
                                                : 'default'
                                    }
                                    variant="outlined"
                                />
                            </Box>
                        </>
                    )}
                    <Box sx={{ textAlign: 'right', mt: 2 }}>
                        <Button
                            variant="outlined"
                            onClick={handleClosePreview}
                            sx={{
                                fontWeight: 'bold',
                                textTransform: 'none',
                                '&:hover': { backgroundColor: '#1976d2' },
                                boxShadow: 2
                            }}
                        >
                            Close
                        </Button>
                    </Box>
                </Box>
            </Modal>

            {/* Consent Modal (no close button, only proceed) */}
            <Modal open={consentModalOpen}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: 300, md: 400 },
                        bgcolor: 'background.paper',
                        borderRadius: '12px',
                        boxShadow: 24,
                        p: 4
                    }}
                >
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                        Consent Required
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 3 }}>
                        Please provide your consent to proceed and access the dashboard.
                    </Typography>
                    <Box sx={{ textAlign: 'right' }}>
                        <Button variant="contained" color="primary" onClick={() => setConsentModalOpen(false)}>
                            Proceed
                        </Button>
                    </Box>
                </Box>
            </Modal>

            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000}
                onClose={() => setSnackbarOpen(false)}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AssetsDashboardView;

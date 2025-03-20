import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    IconButton,
    Modal,
    Button,
    TextField
} from '@mui/material';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import TableChartIcon from '@mui/icons-material/TableChart';
import { useNavigate } from 'react-router-dom';
import Lvl1VerificationTable from '../tables/Lvl1VerificationTable';

const dummyData = [
    { id: 'EACOPDT231218001', type: 'EACOP Certificate', status: 'Pending', date: '2025-03-01', amount: '1,000', isNew: true },
    { id: 'EACOPDT231218002', type: 'EACOP Certificate', status: 'Pending', date: '2025-03-03', amount: '2,500', isNew: true },
    { id: 'EACOPDT231218003', type: 'EACOP Certificate', status: 'Verified', date: '2025-02-28', amount: '3,000', isNew: false },
    { id: 'EACOPDT231218004', type: 'EACOP Certificate', status: 'Rejected', date: '2025-03-02', amount: '1,500', isNew: false },
    { id: 'EACOPDT231218005', type: 'EACOP Certificate', status: 'Pending', date: '2025-03-04', amount: '2,000', isNew: true }
];

const Level1VerificationPage = () => {
    const [applications, setApplications] = useState(dummyData);
    const [searchQuery, setSearchQuery] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const navigate = useNavigate();

    // Filter applications based on search query (by ID or Type)
    const filteredApplications = applications.filter(
        (app) =>
            app.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Summary statistics (excluding a dedicated new applications card)
    const totalApplications = applications.length;
    const pendingCount = applications.filter(app => app.status === 'Pending').length;
    const verifiedCount = applications.filter(app => app.status === 'Verified').length;
    const rejectedCount = applications.filter(app => app.status === 'Rejected').length;

    const handleView = (appId) => {
        // Mark application as not new
        const updatedApps = applications.map((app) =>
            app.id === appId ? { ...app, isNew: false } : app
        );
        setApplications(updatedApps);
        // Navigate to detail page (adjust your route as needed)
        navigate(`/verifications/verification/${appId}`);

    };

    const handleOpenModal = () => {
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TableChartIcon sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        Level 1 Contractor Verification
                    </Typography>
                    <IconButton onClick={handleOpenModal} sx={{ ml: 2 }}>
                        <InfoOutlined sx={{ color: 'primary.main' }} />
                    </IconButton>
                </Box>
            </Box>

            {/* Verification Process Modal */}
            <Modal open={modalOpen} onClose={handleCloseModal} aria-labelledby="verification-process-modal">
                <Box sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: { xs: '90%', md: 500 },
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    boxShadow: 24,
                    p: 4
                }}>
                    <Typography id="verification-process-modal" variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                        Verification Process Details
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                        1. Log in to your account and navigate to "Verification of Level 2 Contractor EACOP Transaction Certificate Applications".
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                        2. Review the details of the submitted application and capture your remarks.
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                        3. If satisfied, verify the application (it will be forwarded to EACOP Ltd). Otherwise, reject it – a notification will be sent to the applicant.
                    </Typography>
                    <Button variant="contained" onClick={handleCloseModal}>
                        Close
                    </Button>
                </Box>
            </Modal>

            {/* Summary Statistics */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Total Applications
                        </Typography>
                        <Typography variant="h4">{totalApplications}</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={4} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Pending
                        </Typography>
                        <Typography variant="h4">{pendingCount}</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={4} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Verified
                        </Typography>
                        <Typography variant="h4">{verifiedCount}</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={4} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Rejected
                        </Typography>
                        <Typography variant="h4">{rejectedCount}</Typography>
                    </Paper>
                </Grid>
            </Grid>

            {/* Search Bar */}
            <Box sx={{ mb: 3 }}>
                <TextField
                    label="Search by ID or Type"
                    variant="outlined"
                    fullWidth
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </Box>

            {/* Data Table Section */}
            <Lvl1VerificationTable data={filteredApplications} onView={handleView} />
        </Box>
    );
};

export default Level1VerificationPage;

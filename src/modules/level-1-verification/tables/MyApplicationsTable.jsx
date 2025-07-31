

import React, { useState, useEffect, useMemo } from 'react';
import {
    Box,
    Backdrop,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Snackbar,
    Alert,
    IconButton,
    Button,
    Typography,List,ListItem,ListItemText,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Divider,
    FormControl,DialogContentText,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    useTheme,
} from '@mui/material';
import Slide from '@mui/material/Slide';
import {
    Visibility as VisibilityIcon} from '@mui/icons-material';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import BadgeIcon from '@mui/icons-material/Badge';
import LabelImportantIcon from '@mui/icons-material/LabelImportant';
import PersonIcon from '@mui/icons-material/Person'
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import { useNavigate } from 'react-router-dom';


function formatEnumLabel(enumValue) {
    if (!enumValue) return '—';
    return enumValue
        .toLowerCase()
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}


function getStatusChipProps(status) {
    const label = formatEnumLabel(status);
    switch (status) {
        case 'DRAFTED':
            return { color: 'default', label };
        case 'SUBMITTED':
            return { color: 'info', label };
        case 'CONTRACTOR_VERIFIED':
            return { color: 'success', label };
        case 'CONTRACTOR_REJECTED':
            return { color: 'error', label };
        case 'CONFIRMED':
            return { color: 'success', label };
        case 'RECOMMENDED':
            return { color: 'success', label };
        case 'NOT_RECOMMENDED':
            return { color: 'warning', label };
        case 'VERIFIED':
            return { color: 'success', label };
        case 'CLARIFICATION_REQUESTED':
            return { color: 'warning', label };
        case 'RE_VERIFIED':
            return { color: 'info', label };
        case 'REJECTED':
            return { color: 'error', label };
        case 'APPROVED':
            return { color: 'success', label };
        default:
            return { color: 'default', label };
    }
}

export default function MyApplications() {
    const theme = useTheme();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedApp, setSelectedApp] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info',
    });


    const [statusFilter, setStatusFilter] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    useEffect(() => {
        setLoading(true);
        ApplicationsApis.getMyApplications()
            .then((data) => {
                let list = [];
                if (Array.isArray(data)) {
                    list = data;
                } else if (Array.isArray(data.data)) {
                    list = data.data;
                }
                setApplications(list);
            })
            .catch((err) => {
                console.error('[MyApplications] Error fetching applications:', err);
                openSnackbar('Failed to load applications.', 'error');
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const openSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };
    const closeSnackbar = () =>
        setSnackbar((prev) => ({ ...prev, open: false }));

    const formatDate = (isoString) => {
        if (!isoString) return '—';
        const d = new Date(isoString);
        return d.toLocaleString();
    };

    const handleOpenModal = (app) => {
        setSelectedApp(app);
        setModalOpen(true);
    };
    const nav = useNavigate();
    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedApp(null);
    };


    const filteredApplications = useMemo(() => {
        return applications.filter((app) => {

            if (statusFilter && app.status !== statusFilter) return false;


            if (dateFrom) {
                const from = new Date(dateFrom);
                const created = new Date(app.createdOn);
                if (created < from) return false;
            }

            if (dateTo) {
                const to = new Date(dateTo);
                const created = new Date(app.createdOn);
                if (created > to) return false;
            }
            return true;
        });
    }, [applications, statusFilter, dateFrom, dateTo]);

    return (
        <Box sx={{ p: 1 }}>


           <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        flexWrap: 'wrap',
                                        gap: 2,
                                        mb: 2,
                                    }}
                                >


<Typography variant="h6" fontWeight={700} color="primary">
                                                 MY APPLICATIONS
                                              </Typography>

                <FormControl sx={{ minWidth: 200 }} size="small">
                    <InputLabel id="status-filter-label">Filter by Status</InputLabel>
                    <Select
                        labelId="status-filter-label"
                        value={statusFilter}
                        label="Filter by Status"
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <MenuItem value="">All Statuses</MenuItem>
                        <MenuItem value="DRAFTED">Drafted</MenuItem>
                        <MenuItem value="SUBMITTED">Submitted</MenuItem>
                        <MenuItem value="CONTRACTOR_VERIFIED">
                            Contractor Verified
                        </MenuItem>
                        <MenuItem value="CONTRACTOR_REJECTED">
                            Contractor Rejected
                        </MenuItem>
                        <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                        <MenuItem value="RECOMMENDED">Recommended</MenuItem>
                        <MenuItem value="NOT_RECOMMENDED">Not Recommended</MenuItem>
                        <MenuItem value="VERIFIED">Verified</MenuItem>
                        <MenuItem value="CLARIFICATION_REQUESTED">
                            Clarification Requested
                        </MenuItem>
                        <MenuItem value="RE_VERIFIED">Re-Verified</MenuItem>
                        <MenuItem value="REJECTED">Rejected</MenuItem>
                        <MenuItem value="APPROVED">Approved</MenuItem>
                    </Select>
                </FormControl>

                <TextField
                    label="From Date"
                    type="date"
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                />

                <TextField
                    label="To Date"
                    type="date"
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                />

                <Button
                    variant="contained"
                    onClick={() => {
                        setStatusFilter('');
                        setDateFrom('');
                        setDateTo('');
                    }}
                    sx={{ ml: 'auto' }}
                >
                    Clear Filters
                </Button>
            </Box>


            <Backdrop
                open={loading}
                sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
            >
                <CircularProgress color="inherit" />
            </Backdrop>


            {!loading && filteredApplications.length === 0 && (
  <Box
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    textAlign="center"
    mt={6}
    px={2}
  >
    <SearchOffIcon sx={{ fontSize: 64, color: '#90caf9', mb: 2 }} />
    <Typography variant="h6" color="text.secondary" gutterBottom>
      No applications found
    </Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 360 }}>
      It looks like there aren’t any applications matching your criteria.
      Try clearing your filters or start a new application below.
    </Typography>
    <Button
      variant="contained"
      size="medium"
      onClick={() => nav('/applications/new-application')}
     
    >
      + New Application
    </Button>
  </Box>
)}


            {!loading && filteredApplications.length > 0 && (
                <TableContainer component={Paper}
                    sx={{
                        borderRadius: 1,
                        boxShadow: 2,
                        overflow: 'hidden',
                    }}>
                    <Table>
                        <TableHead>
                            <TableRow
                                sx={{
                                    background: '#e3f2fd',
                                    fontSize: 6,
                                    height: 10,
                                    fontWeight: 400,
                                    letterSpacing: 0.2,
                                    borderBottom: '2px solid #90caf9',
                                    color: '#184488'
                                }}
                            >
                                <TableCell sx={{ fontWeight: 'bold' }}>Reference No</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                    Application Purpose
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Created On</TableCell>


                                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                                    Action
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredApplications.map((app, index) => (
                                <TableRow
                                    key={app.instanceId}
                                    sx={{
                                        backgroundColor:
                                            index % 2 === 0
                                                ? theme.palette.background.default
                                                : theme.palette.action.hover,
                                        '&:hover': { backgroundColor: theme.palette.action.selected },
                                    }}
                                >
                                    <TableCell sx={{ py: 0.5 }}>
                                        {app.referenceNo || '—'}
                                    </TableCell>
                                    <TableCell sx={{ py: 0.5 }}>
                                        {formatEnumLabel(app.applicationPurpose).toUpperCase()}
                                    </TableCell>
                                    <TableCell sx={{ py: 0.5 }}>
                                        {app.supplierDetails?.legalName || '—'}
                                    </TableCell>
                                    <TableCell sx={{ py: 0.5 }}>
                                        {formatDate(app.createdOn)}
                                    </TableCell>



                                    <TableCell sx={{ py: 0.5 }}>
                                        <Chip
                                            variant="outlined"
                                            size="small"
                                            {...{
                                                ...getStatusChipProps(app.status),
                                                label: getStatusChipProps(app.status).label?.toUpperCase(),
                                            }}
                                            sx={{ borderRadius: '16px' }}
                                        />
                                    </TableCell>
                                    {/* <TableCell align="center" sx={{ py: 0.5 }}>
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleOpenModal(app)}
                                            size="small"
                                        >
                                            <InfoIcon />
                                        </IconButton>
                                        
                                    </TableCell> */}
                                     <TableCell sx={{ border: '1px solid #C6D4EB', py: 0.5}}>
                                                                            <Button size="small" startIcon={<VisibilityIcon />}  onClick={() => handleOpenModal(app)}>
                                                                                View
                                                                            </Button>
                                                                        </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}


            <Divider
                sx={{
                    my: 2,
                    height: '3px',
                    background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
                }}
            />




<Dialog
  open={modalOpen}
  onClose={handleCloseModal}
  fullWidth
  maxWidth="sm"
  TransitionComponent={Slide}
  TransitionProps={{ direction: 'up' }}
  aria-labelledby="app-details-title"
  PaperProps={{
    sx: {
      borderRadius: 0,                           // match your other dialog
      boxShadow: '0 8px 32px 0 #1976d222',
      background: 'rgba(255,255,255,0.98)'
    }
  }}
>
  {/* ---------- Header ---------- */}
  <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
    <DescriptionRoundedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
    <DialogTitle
      id="app-details-title"
      sx={{
        p: 0,
        fontWeight: 800,
        fontSize: { xs: 18, sm: 20 },
        color: 'primary.main',
        letterSpacing: 0.2
      }}
    >
      Application&nbsp;Details
    </DialogTitle>
  </Box>

  {/* decorative accent bar */}
  <Box
    sx={{
      height: 3,
      width: '100%',
      background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)',
      mb: 2,
      borderRadius: 2,
      boxShadow: '0 1px 7px #2196f33c'
    }}
  />

 
  <DialogContent dividers>
    {selectedApp ? (
      <Box
        sx={{
          p: 2,
          borderRadius: 3,
          bgcolor: 'rgba(33,150,243,0.07)',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          columnGap: 2,
          rowGap: 1.5
        }}
      >
        <DialogContentText>
          <strong>Reference&nbsp;No:</strong>&nbsp;{selectedApp.referenceNo}
        </DialogContentText>

        <DialogContentText>
          <strong>Application&nbsp;Purpose:</strong>&nbsp;
          {formatEnumLabel(selectedApp.applicationPurpose).toUpperCase()}
        </DialogContentText>

        <DialogContentText>
          <strong>Name:</strong>&nbsp;{selectedApp.supplierDetails?.legalName || '—'}
          
        </DialogContentText>

        <DialogContentText>
          <strong>Created&nbsp;On:</strong>&nbsp;{formatDate(selectedApp.createdOn)}
        </DialogContentText>

       
        <Box sx={{ display: 'flex', alignItems: 'center', gridColumn: '1 / -1', gap: 1 }}>
          <strong>Status:&nbsp;</strong>
          <Chip
            variant="outlined"
            size="small"
            {...getStatusChipProps(selectedApp.status)}
            sx={{ borderRadius: 2, fontWeight: 600 }}
          />
        </Box>
        {selectedApp?.remarks?.length > 0 && (
  <Box sx={{ gridColumn: '1 / -1' }}>
    <strong>Remarks&nbsp;Given:</strong>
    <List dense sx={{ mt: 0.5 }}>
      {selectedApp.remarks.map((r) => (
        <ListItem key={r.instanceId} disableGutters sx={{ pl: 0 }}>
          <ListItemText primary={r.message} />
        </ListItem>
      ))}
    </List>
  </Box>
)}
      </Box>
    ) : (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    )}
  </DialogContent>

  
  <DialogActions
    sx={{
      py: 1,
      px: 2,
      bgcolor: 'grey.50',
      borderBottomLeftRadius: 4,
      borderBottomRightRadius: 4
    }}
  >
    <Button
      onClick={handleCloseModal}
      startIcon={<CloseIcon />}
      variant="contained"
      color="primary"
      sx={{
        borderRadius: 2,
        fontWeight: 700,
        minWidth: 100,
        fontSize: 16,
        boxShadow: '0 2px 8px #1976d218',
        background: 'linear-gradient(93deg,#2463eb 40%,#1976d2 100%)',
        '&:hover': {
          background: 'linear-gradient(93deg,#1976d2 10%,#2463eb 100%)'
        }
      }}
    >
      Close
    </Button>
  </DialogActions>
</Dialog>


            <Snackbar
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={closeSnackbar}
            >
                <Alert
                    onClose={closeSnackbar}
                    severity={snackbar.severity}
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}

import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CardMedia,
    Button,
    TextField,
    MenuItem,
    Stepper, Modal, Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow, List, Chip,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Step,
    StepLabel, Autocomplete,
    Paper,
    Tooltip,
} from '@mui/material';
import { UploadFile, Delete } from "@mui/icons-material";
import laptopImage from '../../../assets/images/laptopTestImage.png';
import chairImage from '../../../assets/images/officeChairTest.png';
const steps = [
    'Confirm Winning Bidder Details',
    'Inspection and Verification',
    'Handover Authorization',
    'Submit to Supervisor',
];
const mockBidderData = {
    name: "William Sentamu",
    tinNumber: "100029971",
    bidAmount: "UGX 15,000,000",
    contactNumber: "0784230554",
    email: "wwsentamu@gmail.com",
    prn: "PRN0987654321",
    prnStatus: "Paid",
};

const mockAssets = [
    {
        assetNumber: 'A123',
        category: 'Electronics',
        description: 'Laptop',
        image: laptopImage,
    },
    {
        assetNumber: 'A124',
        category: 'Furniture',
        description: 'Office Chair',
        image: chairImage,
    },
];
const mockOfficers = [
    { name: "Byamukama William", staffId: "1054662", title: "Manager", department: "ITID" },
    { name: "Byamukama Anthony", staffId: "154510", title: "Supervisor", department: "CGO" },
    { name: "Catherine Byenkya", staffId: "100054", title: "Officer", department: "CCS" },
    { name: "Carol Nanziri", staffId: "135484", title: "Officer", department: "CCS" },
];

const documentTypes = [
    "Payment Confirmation",
    "Inspection Certificate",
    "Government-issued Buyer ID",
    "Delivery or Handover Note",
    "Tax Clearance Certificate",
    "Logbook",
    "Inspection Report",
    "Others",
];
const AuctionedLotDetails = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [handoverDetails, setHandoverDetails] = useState({
        winningBidderName: '',
        id: '',
        contactDetails: '',
        handoverDate: '',
        location: '',
        documents: null,
        inspectionLog: '',
        handoverMethod: '',
        authorizationCode: '',
        supervisorComments: '',
        handoverDate: "",
        location: "",
        documents: null,
        releasingOfficer: null,
    });
    const [editableDetails, setEditableDetails] = useState({
        contactNumber: mockBidderData.contactNumber,
        email: mockBidderData.email,
    });
    const [uploadedDocuments, setUploadedDocuments] = useState([]);
    const [currentFile, setCurrentFile] = useState(null);
    const [selectedDocumentType, setSelectedDocumentType] = useState("");
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteIndex, setDeleteIndex] = useState(null);
    const handleDeleteClick = (index) => {
        setDeleteIndex(index);
        setDeleteModalOpen(true);
    };
    const handleInputChange = (e) => {
        setEditableDetails({
            ...editableDetails,
            [e.target.name]: e.target.value,
        });
    };
    const handleNext = () => {
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const handleFileUpload = (e) => {
        setCurrentFile(e.target.files[0]);
    };
    const handleAddDocument = () => {
        if (currentFile && selectedDocumentType) {
            setUploadedDocuments([
                ...uploadedDocuments,
                { file: currentFile, type: selectedDocumentType },
            ]);
            setCurrentFile(null);
            setSelectedDocumentType("");
        } else {
            alert("Please select a document and specify its type.");
        }
    };

    const handleRemoveDocument = () => {
        const updatedDocuments = [...uploadedDocuments];
        updatedDocuments.splice(deleteIndex, 1);
        setUploadedDocuments(updatedDocuments);
        setDeleteModalOpen(false);
        setDeleteIndex(null);
    };


    const handleOfficerSelect = (event, value) => {
        setHandoverDetails({ ...handoverDetails, releasingOfficer: value });
    };
    return (
        <Box sx={{ padding: '20px' }}>
            <Typography variant="h4" sx={{ fontWeight: '600', mb: 4 }}>
                Lot Details - Lot ID: L123
            </Typography>

            {/* Assets Table */}
            <Grid container spacing={3} sx={{ marginBottom: '20px' }}>
                {mockAssets.map((asset, index) => (
                    <Grid item xs={12} key={index}>
                        <Card
                            sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                padding: 2,
                                transition: 'box-shadow 0.3s, transform 0.3s',
                                '&:hover': {
                                    boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.15)',
                                    transform: 'scale(1.02)',
                                },
                                '&:hover .image-hover': {
                                    display: 'block',
                                },
                            }}
                        >
                            {/* Image Section */}
                            <Box
                                sx={{
                                    display: 'none',
                                    flexShrink: 0,
                                    height: '100px',
                                    width: '150px',
                                    overflow: 'hidden',
                                    borderRadius: '8px',
                                    marginRight: 2,
                                    '& img': {
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                    },
                                }}
                                className="image-hover"
                            >
                                <img
                                    src={asset.image || '/assets/images/placeholder.png'}
                                    alt={asset.description || 'Default description'}
                                />
                            </Box>

                            {/* Content Section */}
                            <CardContent sx={{ flex: 1, padding: '8px 16px' }}>
                                <Typography variant="h6" sx={{ fontWeight: '600', marginBottom: '8px' }}>
                                    {asset.assetNumber}
                                </Typography>
                                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                    Category: {asset.category}
                                </Typography>
                                <Typography variant="body2" sx={{ color: 'text.secondary', marginTop: '4px' }}>
                                    Description: {asset.description}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Stepper */}
            <Paper sx={{ padding: 4 }}>
                <Stepper activeStep={activeStep}>
                    {steps.map((label, index) => (
                        <Step key={index}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>
                <Box sx={{ marginTop: '20px' }}>
                    {activeStep === 0 && (
                        <Box>
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 'bold',
                                    marginBottom: '16px',
                                    color: 'primary.main',
                                    borderBottom: '2px solid',
                                    borderColor: 'primary.light',
                                    paddingBottom: '4px',
                                    textTransform: 'capitalize', // Makes titles consistent
                                }}
                            >
                                Confirm Winning Bidder Details
                            </Typography>
                            <Paper sx={{ padding: "20px", marginBottom: "20px" }}>

                                <Grid container spacing={2}>
                                    {/* Name and TIN Number Row */}
                                    <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                                        <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                                            Name:
                                        </Typography>
                                        <Typography sx={{ marginLeft: "8px" }}>{mockBidderData.name}</Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                                        <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                                            TIN Number:
                                        </Typography>
                                        <Typography sx={{ marginLeft: "8px" }}>{mockBidderData.tinNumber}</Typography>
                                    </Grid>

                                    {/* Bid Amount and PRN Row */}
                                    <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                                        <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                                            Bid Amount:
                                        </Typography>
                                        <Typography sx={{ marginLeft: "8px" }}>{mockBidderData.bidAmount}</Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                                        <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                                            PRN (Payment Registration Number):
                                        </Typography>
                                        <Typography sx={{ marginLeft: "8px" }}>{mockBidderData.prn}</Typography>
                                    </Grid>

                                    {/* PRN Status Row */}
                                    <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                                        <Typography variant="body1" sx={{ fontWeight: "bold", marginRight: "8px" }}>
                                            PRN Status:
                                        </Typography>
                                        <Chip
                                            label={mockBidderData.prnStatus}
                                            sx={{
                                                backgroundColor: mockBidderData.prnStatus === "Paid" ? "green" : "red",
                                                color: "white",
                                                fontWeight: "bold",
                                                borderRadius: "16px", // Rounded corners
                                                padding: "0 8px", // Adds padding for a more defined shape
                                                height: "28px", // Ensures a consistent height
                                                border: "2px solid", // Adds an edged border
                                                borderColor: mockBidderData.prnStatus === "Paid" ? "darkgreen" : "darkred",
                                            }}
                                        />
                                    </Grid>

                                    {/* Contact Number and Email Address Row */}
                                    <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                                        <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                                            Contact Number:
                                        </Typography>
                                        <Typography sx={{ marginLeft: "8px" }}>{editableDetails.contactNumber}</Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                                        <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                                            Email Address:
                                        </Typography>
                                        <Typography sx={{ marginLeft: "8px" }}>{editableDetails.email}</Typography>
                                    </Grid>
                                </Grid>
                            </Paper>



                            <Paper sx={{ padding: "20px", marginBottom: "20px" }}>
                                <Typography variant="h6" sx={{ marginBottom: "20px", fontWeight: "600" }}>
                                    Handover Details
                                </Typography>

                                {/* Handover Date */}
                                <TextField
                                    type="date"
                                    label="Handover Date"
                                    fullWidth
                                    sx={{ mt: 2 }}
                                    InputLabelProps={{ shrink: true }}
                                    value={handoverDetails.handoverDate}
                                    onChange={(e) =>
                                        setHandoverDetails({ ...handoverDetails, handoverDate: e.target.value })
                                    }
                                />

                                {/* Location */}
                                <TextField
                                    select
                                    label="Location"
                                    fullWidth
                                    sx={{ mt: 2 }}
                                    value={handoverDetails.location}
                                    onChange={(e) =>
                                        setHandoverDetails({ ...handoverDetails, location: e.target.value })
                                    }
                                >
                                    <MenuItem value="Warehouse">Warehouse</MenuItem>
                                    <MenuItem value="Office">Office</MenuItem>
                                </TextField>

                                {/* Releasing Officer */}
                                <Autocomplete
                                    options={mockOfficers}
                                    getOptionLabel={(option) =>
                                        `${option.name} (${option.staffId}) - ${option.title}, ${option.department}`
                                    }
                                    onChange={handleOfficerSelect}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Releasing Officer"
                                            placeholder="Search and select"
                                            fullWidth
                                            sx={{ mt: 2 }}
                                        />
                                    )}
                                />

                                {/* Upload Documents Section */}
                                <Box sx={{ padding: "20px", marginTop: "20px" }}>
                                    <Typography variant="h6" sx={{ marginBottom: "20px", fontWeight: "600" }}>
                                        Upload Documents
                                    </Typography>

                                    {/* File Upload Field */}
                                    <Button
                                        variant="contained"
                                        component="label"
                                        startIcon={<UploadFile sx={{ fontSize: "1rem" }} />}
                                        sx={{
                                            marginBottom: "8px",
                                            display: "block",
                                            backgroundColor: "#007BFF",
                                            color: "white",
                                            textTransform: "none",
                                            fontWeight: "normal",
                                            padding: "6px 12px",
                                            borderRadius: "4px",
                                            boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
                                            '&:hover': {
                                                backgroundColor: "#0056b3",
                                            },
                                        }}
                                    >
                                        Select File
                                        <input
                                            type="file"
                                            hidden
                                            onChange={handleFileUpload}
                                        />
                                    </Button>


                                    {/* Selected File Name */}
                                    {currentFile && (
                                        <Typography variant="body2" sx={{ marginBottom: "10px", fontStyle: "italic" }}>
                                            Selected File: {currentFile.name}
                                        </Typography>
                                    )}

                                    {/* Document Type Dropdown */}
                                    <TextField
                                        select
                                        label="Document Type"
                                        fullWidth
                                        sx={{ marginBottom: "20px" }}
                                        value={selectedDocumentType}
                                        onChange={(e) => setSelectedDocumentType(e.target.value)}
                                    >
                                        {documentTypes.map((type, index) => (
                                            <MenuItem key={index} value={type}>
                                                {type}
                                            </MenuItem>
                                        ))}
                                    </TextField>

                                    {/* Add Document Button */}
                                    <Button
                                        variant="contained"
                                        onClick={handleAddDocument}
                                        disabled={!currentFile || !selectedDocumentType}
                                        sx={{ marginBottom: "20px" }}
                                    >
                                        Add Document
                                    </Button>


                                    {/* Uploaded Documents Table */}
                                    {uploadedDocuments.length > 0 && (
                                        <TableContainer component={Paper} sx={{ marginTop: "20px" }}>
                                            <Table>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell><b>File Name</b></TableCell>
                                                        <TableCell><b>Document Type</b></TableCell>
                                                        <TableCell><b>Action</b></TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {uploadedDocuments.map((doc, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell>{doc.file.name}</TableCell>
                                                            <TableCell>{doc.type}</TableCell>
                                                            <TableCell>
                                                                <IconButton
                                                                    edge="end"
                                                                    color="error"
                                                                    onClick={() => handleDeleteClick(index)}
                                                                >
                                                                    <Delete />
                                                                </IconButton>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    )}

                                    {/* Delete Confirmation Modal */}
                                    <Modal
                                        open={deleteModalOpen}
                                        onClose={() => setDeleteModalOpen(false)}
                                        aria-labelledby="delete-modal-title"
                                        aria-describedby="delete-modal-description"
                                    >
                                        <Box
                                            sx={{
                                                position: "absolute",
                                                top: "50%",
                                                left: "50%",
                                                transform: "translate(-50%, -50%)",
                                                width: 400,
                                                bgcolor: "background.paper",
                                                borderRadius: 2,
                                                boxShadow: 24,
                                                p: 4,
                                            }}
                                        >
                                            <Typography id="delete-modal-title" variant="h6">
                                                Are you sure?
                                            </Typography>
                                            <Typography id="delete-modal-description" sx={{ mt: 2 }}>
                                                Do you really want to delete this document? This action cannot be undone.
                                            </Typography>
                                            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 4 }}>
                                                <Button
                                                    variant="outlined"
                                                    onClick={() => setDeleteModalOpen(false)}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    color="error"
                                                    onClick={handleRemoveDocument}
                                                >
                                                    Delete
                                                </Button>
                                            </Box>
                                        </Box>
                                    </Modal>
                                </Box>
                            </Paper>
                        </Box>
                    )}

                    {/* Other steps */}
                    {activeStep === 1 && (
                        <Box>
                            <Typography variant="h5"
                                sx={{
                                    fontWeight: 'bold',
                                    marginBottom: '16px',
                                    color: 'primary.main',
                                    borderBottom: '2px solid',
                                    borderColor: 'primary.light',
                                    paddingBottom: '4px',
                                    textTransform: 'capitalize', // Makes titles consistent
                                }}>Step 2: Inspection and Verification</Typography>
                            <TextField
                                label="Inspection Log"
                                multiline
                                rows={4}
                                fullWidth
                                sx={{ mt: 2 }}
                                value={handoverDetails.inspectionLog}
                                onChange={(e) =>
                                    setHandoverDetails({
                                        ...handoverDetails,
                                        inspectionLog: e.target.value,
                                    })
                                }
                            />
                        </Box>
                    )}

                    {activeStep === 2 && (
                        <Box>
                            <Typography variant="h5"
                                sx={{
                                    fontWeight: 'bold',
                                    marginBottom: '16px',
                                    color: 'primary.main',
                                    borderBottom: '2px solid',
                                    borderColor: 'primary.light',
                                    paddingBottom: '4px',
                                    textTransform: 'capitalize', // Makes titles consistent
                                }}>Step 3: Handover Authorization</Typography>
                            <TextField
                                label="Handover Method"
                                fullWidth
                                sx={{ mt: 2 }}
                                value={handoverDetails.handoverMethod}
                                onChange={(e) =>
                                    setHandoverDetails({
                                        ...handoverDetails,
                                        handoverMethod: e.target.value,
                                    })
                                }
                            />
                            <Tooltip title="Generated Automatically">
                                <TextField
                                    label="Authorization Code"
                                    fullWidth
                                    sx={{ mt: 2 }}
                                    value="AUTO-GENERATED"
                                    disabled
                                />
                            </Tooltip>
                        </Box>
                    )}

                    {activeStep === 3 && (
                        <Box>
                            <Typography variant="h5"
                                sx={{
                                    fontWeight: 'bold',
                                    marginBottom: '16px',
                                    color: 'primary.main',
                                    borderBottom: '2px solid',
                                    borderColor: 'primary.light',
                                    paddingBottom: '4px',
                                    textTransform: 'capitalize', // Makes titles consistent
                                }}>Step 4: Submit to Supervisor</Typography>
                            <Typography variant="body1" sx={{ mt: 2 }}>
                                Review the details below and submit them for approval.
                            </Typography>
                            <Typography sx={{ mt: 2 }}>Winning Bidder: {handoverDetails.winningBidderName}</Typography>
                            <Typography>Contact: {handoverDetails.contactDetails}</Typography>
                            <Typography>Location: {handoverDetails.location}</Typography>
                            <Typography>Inspection Log: {handoverDetails.inspectionLog}</Typography>
                        </Box>
                    )}

                    {/* Navigation Buttons */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                        <Button
                            disabled={activeStep === 0}
                            onClick={handleBack}
                            variant="outlined"
                        >
                            Back
                        </Button>
                        <Button
                            onClick={handleNext}
                            variant="contained"
                            color="primary"
                            disabled={activeStep === steps.length - 1}
                        >
                            Next
                        </Button>
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
};

export default AuctionedLotDetails;

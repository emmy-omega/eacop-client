import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    InputLabel,
    Input,
    Button,
    Divider,
    FormControl,
    Select,
    MenuItem,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';

// Define required document lists for different application purposes
const localSuppliesDocs = [
    { type: "Local Purchase Order", mandatory: true },
    { type: "Contract", mandatory: true },
    { type: "Bills of Quantities", mandatory: true },
    { type: "Technical drawings", mandatory: true },
    { type: "Work program", mandatory: true },
    { type: "Schedule of prices", mandatory: true },
    { type: "Others", mandatory: false }
];

const tempImportDocs = [
    { type: "Contract", mandatory: true },
    { type: "Commercial invoice", mandatory: true },
    { type: "Proforma invoice", mandatory: false },
    { type: "Airway bill", mandatory: false },
    { type: "Bill of lading", mandatory: true },
    { type: "Road Consignment Notes", mandatory: false },
    { type: "Railway Consignment Notes", mandatory: false },
    { type: "Packing list", mandatory: false },
    { type: "Others", mandatory: false }
];

const importGoodsDocs = [
    { type: "Contract", mandatory: true },
    { type: "Commercial invoice", mandatory: true },
    { type: "Proforma invoice", mandatory: false },
    { type: "Airway bill", mandatory: false },
    { type: "Bill of lading", mandatory: true },
    { type: "Road Consignment Notes", mandatory: false },
    { type: "Railway Consignment Notes", mandatory: false },
    { type: "Packing list", mandatory: false },
    { type: "Others", mandatory: false }
];

const AttachmentsStep = ({ formData, setFormData, onNext, onBack }) => {
    const { attachments, purpose } = formData;

    // Determine document options based on application purpose
    let docOptions = [];
    if (purpose.includes("Local Supplies")) {
        docOptions = localSuppliesDocs;
    } else if (purpose.includes("Temporary Importation")) {
        docOptions = tempImportDocs;
    } else if (purpose.includes("Importation of Goods")) {
        docOptions = importGoodsDocs;
    }

    // Get existing records (or an empty array)
    const records = attachments.records || [];

    // For mandatory types, remove those already attached
    const usedMandatoryDocTypes = records
        .filter(rec => docOptions.find(doc => doc.type === rec.docType && doc.mandatory))
        .map(rec => rec.docType);

    const availableDocOptions = docOptions.filter(doc => {
        if (doc.mandatory && usedMandatoryDocTypes.includes(doc.type)) {
            return false;
        }
        return true;
    });

    // Local state for an attachment record form
    const [attachmentForm, setAttachmentForm] = useState({
        docType: '',
        file: null,
        specification: ''
    });
    // Track edit index (-1 means new record)
    const [editIndex, setEditIndex] = useState(-1);
    // Delete confirmation dialog state
    const [deleteIndex, setDeleteIndex] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    // Overall validation: All mandatory document types must have at least one record.
    const isValid = docOptions
        .filter(doc => doc.mandatory)
        .every(mandDoc => records.some(rec => rec.docType === mandDoc.type));

    // Handler to add or update an attachment record
    const handleAddOrUpdateAttachment = () => {
        if (attachmentForm.docType === '' || !attachmentForm.file) {
            alert("Please select a document type and upload a file.");
            return;
        }
        if (attachmentForm.docType === "Others" && attachmentForm.specification.trim() === '') {
            alert("Please specify the document type for 'Others'.");
            return;
        }
        const newRecords = [...records];
        if (editIndex === -1) {
            newRecords.push({ ...attachmentForm });
        } else {
            newRecords[editIndex] = { ...attachmentForm };
            setEditIndex(-1);
        }
        setFormData({
            ...formData,
            attachments: { ...attachments, records: newRecords }
        });
        setAttachmentForm({ docType: '', file: null, specification: '' });
    };

    const handleEditAttachment = (index) => {
        setAttachmentForm({ ...records[index] });
        setEditIndex(index);
    };

    const handleDeleteAttachment = (index) => {
        setDeleteIndex(index);
        setOpenDeleteDialog(true);
    };

    const confirmDeleteAttachment = () => {
        const newRecords = [...records];
        newRecords.splice(deleteIndex, 1);
        setFormData({
            ...formData,
            attachments: { ...attachments, records: newRecords }
        });
        setOpenDeleteDialog(false);
        setDeleteIndex(null);
    };

    // Render preview table of attachments with blue header styling
    const renderAttachmentsTable = () => {
        if (records.length === 0) return null;
        return (
            <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                    Attached Documents
                </Typography>
                <TableContainer component={Paper}>
                    <Table size="small">
                        <TableHead sx={{ backgroundColor: '#2196f3' }}>
                            <TableRow>
                                <TableCell sx={{ color: '#fff' }}>S/N</TableCell>
                                <TableCell sx={{ color: '#fff' }}>Document Type</TableCell>
                                <TableCell sx={{ color: '#fff' }}>File Name</TableCell>
                                <TableCell sx={{ color: '#fff' }}>Specification</TableCell>
                                <TableCell align="center" sx={{ color: '#fff' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {records.map((record, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell>{record.docType}</TableCell>
                                    <TableCell>{record.file ? record.file.name : ''}</TableCell>
                                    <TableCell>{record.docType === "Others" ? record.specification : '-'}</TableCell>
                                    <TableCell align="center">
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => handleEditAttachment(idx)}
                                            sx={{ mr: 0.5 }}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="error"
                                            onClick={() => handleDeleteAttachment(idx)}
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        );
    };

    // Next click handler: If not valid, alert user which mandatory documents are missing.
    const handleNextClick = () => {
        if (!isValid) {
            const missing = docOptions
                .filter(doc => doc.mandatory && !records.some(rec => rec.docType === doc.type))
                .map(doc => doc.type)
                .join(', ');
            alert(`The following mandatory document types are missing: ${missing}. Please attach them for successful submission.`);
            return;
        }
        onNext();
    };

    return (
        <Box>
            {/* Header with icon and blue gradient */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AttachFileIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    Step 6: Attachments
                </Typography>
            </Box>
            <Divider
                sx={{
                    height: '2px',
                    width: '100%',
                    background: 'linear-gradient(to right, #2196F3, #21CBF3)',
                    mb: 2
                }}
            />
            <Typography variant="body2" sx={{ mb: 2, color: 'red' }}>
                Document types marked with an asterisk (*) are mandatory for successful submission.
            </Typography>


            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                        <InputLabel id="doc-type-label">Document Type *</InputLabel>
                        <Select
                            labelId="doc-type-label"
                            label="Document Type *"
                            value={attachmentForm.docType}
                            onChange={(e) =>
                                setAttachmentForm({ ...attachmentForm, docType: e.target.value })
                            }
                        >
                            {availableDocOptions.map((doc) => (
                                <MenuItem key={doc.type} value={doc.type}>
                                    {doc.type} {doc.mandatory ? '*' : ''}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <InputLabel>Upload File *</InputLabel>
                    <Input
                        type="file"
                        fullWidth
                        onChange={(e) =>
                            setAttachmentForm({
                                ...attachmentForm,
                                file: e.target.files[0]
                            })
                        }
                    />
                </Grid>
                {attachmentForm.docType === "Others" && (
                    <Grid item xs={12} sm={4}>
                        <TextField
                            label="Specify Document Type"
                            fullWidth
                            value={attachmentForm.specification}
                            onChange={(e) =>
                                setAttachmentForm({
                                    ...attachmentForm,
                                    specification: e.target.value
                                })
                            }
                        />
                    </Grid>
                )}
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button variant="contained" onClick={handleAddOrUpdateAttachment}>
                    {editIndex === -1 ? 'Add Attachment' : 'Update Attachment'}
                </Button>
            </Box>

            {renderAttachmentsTable()}

            <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this attachment?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteAttachment}>Delete</Button>
                </DialogActions>
            </Dialog>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" onClick={handleNextClick} disabled={!isValid}>
                    Next
                </Button>
            </Box>
        </Box>
    );
};

export default AttachmentsStep;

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
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

/* 
  EACOPDocument class converts a file into Base64.
  The file content is stored as a string.
*/
class EACOPDocument {
    #file;
    constructor(file, attachmentType) {
        this.fileName = file.name;
        this.attachmentType = attachmentType;
        this.fileContent = null;
        // fileType is taken from file extension as lowercase (matching enum expectations)
        this.fileType = file.name.split('.').pop().toLowerCase();
        this.#file = file;
    }
    async loadFileContent() {
        this.fileContent = await this._fileToBinary();
    }
    _fileToBinary() {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const arrayBuffer = reader.result;
                const uint8Array = new Uint8Array(arrayBuffer);
                const binary = Array.from(uint8Array)
                    .map(byte => String.fromCharCode(byte))
                    .join('');
                const base64 = btoa(binary);
                resolve(base64);
            };
            reader.onerror = error => reject(error);
            reader.readAsArrayBuffer(this.#file);
        });
    }
}

// Document options defined to exactly match the backend enum values.
const localSuppliesDocs = [
    { type: "LOCAL_PURCHASE_ORDER", mandatory: true },
    { type: "CONTRACT", mandatory: true },
    { type: "BILLS_OF_QUANTITIES", mandatory: true },
    { type: "TECHNICAL_DRAWINGS", mandatory: true },
    { type: "WORK_PROGRAM", mandatory: true },
    { type: "SCHEDULE_OF_PRICES", mandatory: true },
    { type: "OTHERS", mandatory: false }
];

const importGoodsDocs = [
    { type: "CONTRACT", mandatory: true },
    { type: "COMMERCIAL_INVOICE", mandatory: true },
    { type: "PROFORMA_INVOICE", mandatory: false },
    { type: "BILL_OF_LADING", mandatory: true },
    { type: "ROAD_CONSIGNMENT_NOTE", mandatory: false },
    { type: "RAILWAY_CONSIGNMENT_NOTE", mandatory: false },
    { type: "PACKING_LIST", mandatory: false },
    { type: "OTHERS", mandatory: false }
];

const tempImportDocs = [
    { type: "CONTRACT", mandatory: true },
    { type: "COMMERCIAL_INVOICE", mandatory: true },
    { type: "PROFORMA_INVOICE", mandatory: false },
    { type: "BILL_OF_LADING", mandatory: true },
    { type: "ROAD_CONSIGNMENT_NOTE", mandatory: false },
    { type: "RAILWAY_CONSIGNMENT_NOTE", mandatory: false },
    { type: "PACKING_LIST", mandatory: false },
    { type: "OTHERS", mandatory: false }
];

const AttachmentsStep = ({ formData, setFormData, onNext, onBack }) => {
    // Ensure applicationPurpose exists.
    const applicationPurpose = formData.applicationPurpose || "";
    // Use attachments from formData; default to empty array.
    const attachments = formData.attachments || [];

    // Determine document options based on application purpose value.
    let docOptions = [];
    if (applicationPurpose === "IMPORTATION_OF_GOODS") {
        docOptions = importGoodsDocs;
    } else if (
        applicationPurpose === "LOCAL_SUPPLY_PAYMENT_FIRST_TIME" ||
        applicationPurpose === "LOCAL_SUPPLY_PAYMENT_AMENDMENT"
    ) {
        docOptions = localSuppliesDocs;
    } else if (
        applicationPurpose === "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME" ||
        applicationPurpose === "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL"
    ) {
        docOptions = tempImportDocs;
    } else {
        // If application purpose is not recognized, show only "Others (Specify)"
        docOptions = [{ type: "Others (Specify)", mandatory: false }];
    }

    // In this modification, validation is simply: at least one attachment must be present.
    const isValid = attachments && attachments.length > 0;

    // Filter available options so that if a mandatory type is already used, do not show it again.
    // (We still keep the dropdown options if desired.)
    const usedMandatoryTypes = attachments
        .filter(rec => docOptions.find(doc => doc.type === rec.attachmentType && doc.mandatory))
        .map(rec => rec.attachmentType);
    const availableDocOptions = docOptions.filter(doc => {
        if (doc.mandatory && usedMandatoryTypes.includes(doc.type)) {
            return false;
        }
        return true;
    });

    // Local state for the attachment input form.
    const [attachmentForm, setAttachmentForm] = useState({
        attachmentType: '',
        file: null,            // stores the selected File object
        fileDescription: ''    // optional description
    });

    const [editIndex, setEditIndex] = useState(-1);
    const [deleteIndex, setDeleteIndex] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [openInfoDialog, setOpenInfoDialog] = useState(false);

    // Handler for file selection.
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const maxSize = 5 * 1024 * 1024; // 5MB
            if (file.size > maxSize) {
                alert("The selected file exceeds the 5MB limit. Please choose a smaller file.");
                return;
            }
            setAttachmentForm({
                ...attachmentForm,
                file: file
            });
        }
    };

    // Async function to add or update the attachment.
    const handleAddOrUpdateAttachment = async () => {
        if (attachmentForm.attachmentType === '' || !attachmentForm.file) {
            alert("Please select a document type and upload a file.");
            return;
        }
        if (attachmentForm.attachmentType === "Others (Specify)" && attachmentForm.fileDescription.trim() === '') {
            alert("Please specify the document type for 'Others'.");
            return;
        }
        try {
            const documentInstance = new EACOPDocument(attachmentForm.file, attachmentForm.attachmentType);
            await documentInstance.loadFileContent();
            const newAttachment = {
                attachmentType: attachmentForm.attachmentType,
                fileName: attachmentForm.file.name,
                fileDescription: attachmentForm.fileDescription,
                fileType: documentInstance.fileType,
                fileContent: documentInstance.fileContent
            };
            let newAttachments = [...attachments];
            if (editIndex === -1) {
                newAttachments.push(newAttachment);
            } else {
                newAttachments[editIndex] = newAttachment;
                setEditIndex(-1);
            }
            setFormData({
                ...formData,
                attachments: newAttachments
            });
            // Reset the input form.
            setAttachmentForm({
                attachmentType: '',
                file: null,
                fileDescription: ''
            });
        } catch (error) {
            console.error('Error loading file content:', error);
            alert("Error reading file content. Please try again.");
        }
    };

    const handleEditAttachment = (index) => {
        const record = attachments[index];
        setAttachmentForm({
            attachmentType: record.attachmentType,
            file: null, // Cannot restore the File object; user must re-upload if editing.
            fileDescription: record.fileDescription
        });
        setEditIndex(index);
    };

    const handleDeleteAttachment = (index) => {
        setDeleteIndex(index);
        setOpenDeleteDialog(true);
    };

    const confirmDeleteAttachment = () => {
        const newAttachments = [...attachments];
        newAttachments.splice(deleteIndex, 1);
        setFormData({
            ...formData,
            attachments: newAttachments
        });
        setOpenDeleteDialog(false);
        setDeleteIndex(null);
    };

    const renderAttachmentsTable = () => {
        if (attachments.length === 0) return null;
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
                                <TableCell sx={{ color: '#fff' }}>Attachment Type</TableCell>
                                <TableCell sx={{ color: '#fff' }}>File Name</TableCell>
                                <TableCell sx={{ color: '#fff' }}>Description</TableCell>
                                <TableCell sx={{ color: '#fff' }}>File Extension</TableCell>
                                <TableCell align="center" sx={{ color: '#fff' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {attachments.map((record, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell>{record.attachmentType}</TableCell>
                                    <TableCell>{record.fileName}</TableCell>
                                    <TableCell>{record.fileDescription || '-'}</TableCell>
                                    <TableCell>{record.fileType}</TableCell>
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

    const handleNextClick = () => {
        // If no attachments provided, set attachments to an empty array and warn the user.
        if (attachments.length === 0) {
            alert("At least one attachment is required for submission.");
            return;
        }
        console.log("Form Data at Attachments Step Next:", JSON.stringify(formData, null, 2));
        onNext();
    };

    return (
        <Box>
            {/* Header with Info Icon */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AttachFileIcon sx={{ color: '#1976d2', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2', flex: 1 }}>
                    Step 6: Attachments
                </Typography>
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={<InfoOutlinedIcon />}
                    onClick={() => setOpenInfoDialog(true)}
                >
                    Info
                </Button>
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
                Please attach at least one document. The dropdown options below are based on your application purpose.
            </Typography>

            {/* Attachment Form */}
            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                        <InputLabel id="attachment-type-label">Attachment Type *</InputLabel>
                        <Select
                            labelId="attachment-type-label"
                            label="Attachment Type *"
                            value={attachmentForm.attachmentType}
                            onChange={(e) =>
                                setAttachmentForm({ ...attachmentForm, attachmentType: e.target.value })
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
                    <Input type="file" fullWidth onChange={handleFileChange} />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <TextField
                        label="File Description (Optional)"
                        fullWidth
                        value={attachmentForm.fileDescription}
                        onChange={(e) =>
                            setAttachmentForm({ ...attachmentForm, fileDescription: e.target.value })
                        }
                    />
                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button variant="contained" onClick={handleAddOrUpdateAttachment}>
                    {editIndex === -1 ? 'Add Attachment' : 'Update Attachment'}
                </Button>
            </Box>

            {/* Render attachments table */}
            {renderAttachmentsTable()}

            {/* Delete Confirmation Dialog */}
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

            {/* Info Dialog */}
            <Dialog open={openInfoDialog} onClose={() => setOpenInfoDialog(false)}>
                <DialogTitle>Attachments Instructions</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Please attach the required documents. At least one attachment is required for successful submission.
                        Files must not exceed 5MB. The document extension is automatically detected and stored.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenInfoDialog(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto', marginTop: '15px' }}>
                {JSON.stringify(formData, null, 2)}
            </pre>

            {/* Navigation Buttons */}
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

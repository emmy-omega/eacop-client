import React, { useState } from 'react';
import {
    Box, Typography, Grid, InputLabel, Input, Button, Divider,
    FormControl, Select, MenuItem, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, TextField, Dialog, DialogTitle,
    DialogContent, DialogContentText, DialogActions, Tooltip, IconButton
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

const extIcon = ext => {
    switch (ext) {
        case 'pdf': return { icon: <PictureAsPdfIcon />, color: '#d32f2f' };
        case 'doc': case 'docx': return { icon: <DescriptionIcon />, color: '#1976d2' };
        case 'xls': case 'xlsx': return { icon: <DescriptionIcon />, color: '#2e7d32' };
        case 'jpg': case 'jpeg': case 'png': return { icon: <ImageIcon />, color: '#9c27b0' };
        default: return { icon: <InsertDriveFileIcon />, color: '#555' };
    }
};

class EACOPDocument {
    #file;
    constructor(file, attachmentType) {
        this.fileName = file.name;
        this.attachmentType = attachmentType;
        this.fileType = file.name.split('.').pop().toLowerCase();
        this.fileContent = null;
        this.#file = file;
    }
    async loadFileContent() {
        this.fileContent = await new Promise((res, rej) => {
            const reader = new FileReader();
            reader.onload = () => res(reader.result.split(',')[1]);
            reader.onerror = e => rej(e);
            reader.readAsDataURL(this.#file);
        });
    }
}

const localSuppliesDocs = [
    { type: 'LOCAL_PURCHASE_ORDER', mandatory: true },
    { type: 'CONTRACT', mandatory: true },
    { type: 'BILLS_OF_QUANTITIES', mandatory: true },
    { type: 'TECHNICAL_DRAWINGS', mandatory: true },
    { type: 'WORK_PROGRAM', mandatory: true },
    { type: 'SCHEDULE_OF_PRICES', mandatory: true },
    { type: 'OTHERS', mandatory: false }
];
const importGoodsDocs = [...localSuppliesDocs];
const tempImportDocs = [...localSuppliesDocs];

const AttachmentsStep = ({ formData, setFormData, onNext, onBack }) => {
    const applicationPurpose = formData.applicationPurpose || '';
    const attachments = formData.attachments || [];


    let docOptions = [];
    if (applicationPurpose === 'IMPORTATION_OF_GOODS') docOptions = importGoodsDocs;
    else if (['LOCAL_SUPPLY_PAYMENT_FIRST_TIME', 'LOCAL_SUPPLY_PAYMENT_AMENDMENT'].includes(applicationPurpose)) docOptions = localSuppliesDocs;
    else if (['TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME', 'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL'].includes(applicationPurpose)) docOptions = tempImportDocs;
    else docOptions = [{ type: 'OTHERS', mandatory: false }];

    const usedMandatory = attachments.filter(a => docOptions.find(d => d.type === a.attachmentType && d.mandatory)).map(a => a.attachmentType);
    const availableDocOptions = docOptions.filter(d => !(d.mandatory && usedMandatory.includes(d.type)));

    const [attachmentForm, setAttachmentForm] = useState({ attachmentType: '', file: null, fileDescription: '' });
    const [editIndex, setEditIndex] = useState(-1);
    const [delIdx, setDelIdx] = useState(null);
    const [dialogDel, setDialogDel] = useState(false);
    const [dialogInfo, setDialogInfo] = useState(false);

    const maxSize = 5 * 1024 * 1024;

    const pickFile = e => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > maxSize) {
            alert('File exceeds 5MB limit.');
            return;
        }
        setAttachmentForm(prev => ({ ...prev, file: f }));
    };

    const saveAttachment = async () => {
        const { attachmentType, file, fileDescription } = attachmentForm;
        if (!attachmentType || !file) {
            alert('Select a document type and choose a file.');
            return;
        }
        if (attachmentType === 'OTHERS' && !fileDescription.trim()) {
            alert('Specify a document description for "OTHERS".');
            return;
        }

        try {
            const doc = new EACOPDocument(file, attachmentType);
            await doc.loadFileContent();
            const newRec = { attachmentType, fileName: file.name, fileDescription, fileType: doc.fileType, fileContent: doc.fileContent };
            const list = [...attachments];
            if (editIndex === -1) list.push(newRec);
            else list[editIndex] = newRec;
            setFormData({ ...formData, attachments: list });
            setEditIndex(-1);
            setAttachmentForm({ attachmentType: '', file: null, fileDescription: '' });
        } catch (err) {
            console.error(err);
            alert('Could not read file – please try again.');
        }
    };

    const deleteAttachment = () => {
        const list = attachments.filter((_, i) => i !== delIdx);
        setFormData({ ...formData, attachments: list });
        setDialogDel(false);
        setDelIdx(null);
    };

    const downloadBase64 = (b64, filename, mime = 'application/octet-stream') => {
        const link = document.createElement('a');
        link.href = `data:${mime};base64,${b64}`;
        link.download = filename;
        link.click();
    };

    const canProceed = attachments.length > 0;

    return (
        <Box>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AttachFileIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                    Step 6: Attachments
                </Typography>
                <Button variant="outlined" size="small" startIcon={<InfoOutlinedIcon />} onClick={() => setDialogInfo(true)}>
                    Info
                </Button>
            </Box>
            <Divider sx={{ height: 2, background: 'linear-gradient(to right,#2196F3,#21CBF3)', mb: 2 }} />

            <Typography variant="body2" color="error" sx={{ mb: 2 }}>
                You must attach at least one document to proceed.
            </Typography>


            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                        <InputLabel id="att-type-lbl">Attachment Type *</InputLabel>
                        <Select labelId="att-type-lbl" label="Attachment Type *" value={attachmentForm.attachmentType}
                            onChange={e => setAttachmentForm({ ...attachmentForm, attachmentType: e.target.value })}>
                            {availableDocOptions.map(d => (
                                <MenuItem key={d.type} value={d.type}>
                                    {d.type}{d.mandatory ? ' *' : ''}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={4}>
                    <InputLabel>Upload File *</InputLabel>
                    <Input type="file" fullWidth onChange={pickFile} />
                </Grid>

                <Grid item xs={12} sm={4}>
                    <TextField label="File Description (optional)" fullWidth value={attachmentForm.fileDescription}
                        onChange={e => setAttachmentForm({ ...attachmentForm, fileDescription: e.target.value })} />
                </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button variant="contained" onClick={saveAttachment}>
                    {editIndex === -1 ? 'Add Attachment' : 'Update Attachment'}
                </Button>
            </Box>


            {attachments.length === 0 ? (
                <Paper variant="outlined" sx={{ mt: 3, p: 3, textAlign: 'center', fontStyle: 'italic' }}>
                    No attachments found – kindly add an attachment to proceed.
                </Paper>
            ) : (
                <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle1" gutterBottom>Attached Documents</Typography>
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead sx={{ backgroundColor: 'primary.main' }}>
                                <TableRow>
                                    <TableCell sx={{ color: '#fff', width: 30 }}>#</TableCell>
                                    <TableCell sx={{ color: '#fff' }}>File</TableCell>
                                    <TableCell sx={{ color: '#fff' }}>Type</TableCell>
                                    <TableCell sx={{ color: '#fff' }}>Description</TableCell>
                                    <TableCell align="center" sx={{ color: '#fff' }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {attachments.map((rec, idx) => {
                                    const { icon, color } = extIcon(rec.fileType);
                                    return (
                                        <TableRow key={idx}>
                                            <TableCell>{idx + 1}</TableCell>
                                            <TableCell>
                                                <Tooltip title="Download">
                                                    <IconButton onClick={() => downloadBase64(rec.fileContent, rec.fileName, `application/${rec.fileType}`)} sx={{ color, mr: 1 }}>
                                                        {icon}
                                                    </IconButton>
                                                </Tooltip>
                                                {rec.fileName}
                                            </TableCell>
                                            <TableCell>{rec.attachmentType}</TableCell>
                                            <TableCell>{rec.fileDescription || '-'}</TableCell>
                                            <TableCell align="center">
                                                <Button size="small" variant="outlined" onClick={() => {
                                                    setAttachmentForm({ attachmentType: rec.attachmentType, file: null, fileDescription: rec.fileDescription });
                                                    setEditIndex(idx);
                                                }} sx={{ mr: 0.5 }}>Edit</Button>
                                                <Button size="small" variant="outlined" color="error" onClick={() => { setDelIdx(idx); setDialogDel(true); }}>Delete</Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Button variant="contained" onClick={onNext} disabled={!canProceed}>
                    Next
                </Button>
            </Box>


            <Dialog open={dialogDel} onClose={() => setDialogDel(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>Are you sure you want to delete this attachment?</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogDel(false)}>Cancel</Button>
                    <Button onClick={deleteAttachment} color="error">Delete</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={dialogInfo} onClose={() => setDialogInfo(false)}>
                <Box sx={{ display: 'flex', alignItems: 'center', p: 2, pb: 0 }}>
                    <InfoOutlinedIcon color="primary" sx={{ mr: 1 }} />
                    <DialogTitle sx={{ p: 0, fontWeight: 'bold', fontSize: { xs: 18, sm: 20 } }}>Attachments – Instructions</DialogTitle>
                </Box>
                <Box sx={{ height: 2, background: 'linear-gradient(135deg,#2196F3,#BBDEFB 100%)', mb: 2 }} />
                <DialogContent dividers>
                    <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
                        • Maximum file size allowed: <strong>5 MB</strong>.<br />
                        • Mandatory types (marked with *) must be attached.<br />
                        • Click colored icons to download attachments.<br />
                        • You must attach at least <strong>one document</strong> before proceeding.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button variant="contained" onClick={() => setDialogInfo(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AttachmentsStep;

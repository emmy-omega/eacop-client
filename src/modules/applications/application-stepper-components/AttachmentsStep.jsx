// AttachmentsStep.jsx
import React, { useState, useMemo } from 'react';
import {
    Box, Typography, Grid, FormControl, InputLabel, Select, MenuItem,
    Input, TextField, Button, Divider, Paper, Table, TableHead, TableRow,
    TableCell, TableBody, TableContainer, Tooltip, IconButton,
    Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

/* -------- icon helper -------- */
const extIcon = ext => {
    switch (ext) {
        case 'pdf': return { icon: <PictureAsPdfIcon />, color: '#d32f2f' };
        case 'doc': case 'docx': return { icon: <DescriptionIcon />, color: '#1976d2' };
        case 'xls': case 'xlsx': return { icon: <DescriptionIcon />, color: '#2e7d32' };
        case 'jpg': case 'jpeg':
        case 'png': return { icon: <ImageIcon />, color: '#9c27b0' };
        default: return { icon: <InsertDriveFileIcon />, color: '#555' };
    }
};

/* -------- option groups -------- */
const importVehicleDocs = [
    { type: 'COMMERCIAL_INVOICE', mandatory: false },
    { type: 'CONTRACT', mandatory: false },
    { type: 'PROFORMA_INVOICE', mandatory: false },
    { type: 'BILL_OF_LADING', mandatory: false },
    { type: 'AIRWAY_BILL', mandatory: false },
    { type: 'PACKING_LIST', mandatory: false },
    { type: 'ROAD_CONSIGNMENT_NOTE', mandatory: false },
    { type: 'RAILWAY_CONSIGNMENT_NOTE', mandatory: false },
    { type: 'OTHERS', mandatory: false }
];

const localSuppliesDocs = [
    { type: 'LOCAL_PURCHASE_ORDER', mandatory: false },
    { type: 'CONTRACT', mandatory: false },
    { type: 'BILLS_OF_QUANTITIES', mandatory: false },
    { type: 'TECHNICAL_DRAWINGS', mandatory: false },
    { type: 'WORK_PROGRAM', mandatory: false },
    { type: 'SCHEDULE_OF_PRICES', mandatory: false },
    { type: 'OTHERS', mandatory: false }
];

/* -------- component -------- */
export default function AttachmentsStep({ formData, setFormData, onNext, onBack }) {

    const { applicationPurpose = '', modeOfImportation = '' } = formData;
    const attachments = formData.attachments ?? [];  // always an array, initially []

    /* pick list */
    const isVehiclePurpose = [
        'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
        'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL'
    ].includes(applicationPurpose);
    let docOptions = isVehiclePurpose ? importVehicleDocs : localSuppliesDocs;

    /* mandatory per mode */
    const mandatoryDocType = useMemo(() => {
        switch (modeOfImportation) {
            case 'Rail': return 'RAILWAY_CONSIGNMENT_NOTE';
            case 'Air': return 'AIRWAY_BILL';
            case 'Road': return 'ROAD_CONSIGNMENT_NOTE';
            case 'Sea': return 'BILL_OF_LADING';
            default: return null;
        }
    }, [modeOfImportation]);

    /* tag mandatory in options */
    docOptions = docOptions.map(opt =>
        mandatoryDocType && opt.type === mandatoryDocType
            ? { ...opt, mandatory: true }
            : opt
    );

    /* remove mandatory option if already attached */
    const mandatoryUsed = attachments.some(a => a.attachmentType === mandatoryDocType);
    const availableDocOptions = docOptions.filter(d => !(d.mandatory && mandatoryUsed));

    /* local state */
    const [attachmentForm, setAttachmentForm] = useState({
        attachmentType: '', file: null, fileDescription: ''
    });
    const [editIdx, setEditIdx] = useState(-1);
    const [delIdx, setDelIdx] = useState(null);
    const [infoOpen, setInfoOpen] = useState(false);
    const maxSize = 5 * 1024 * 1024;

    /* helper class */
    class Doc {
        #file;
        constructor(file, type) {
            this.fileName = file.name;
            this.attachmentType = type;
            this.fileType = file.name.split('.').pop().toLowerCase();
            this.fileContent = null; this.#file = file;
        }
        async load() {
            this.fileContent = await new Promise((res, rej) => {
                const r = new FileReader();
                r.onload = () => res(r.result.split(',')[1]);
                r.onerror = rej;
                r.readAsDataURL(this.#file);
            });
        }
    }

    /* handlers */
    const pickFile = e => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > maxSize) { alert('File exceeds 5 MB.'); return; }
        setAttachmentForm(prev => ({ ...prev, file: f }));
    };

    const saveAttachment = async () => {
        const { attachmentType: fileType, file, fileDescription } = attachmentForm;
        if (!fileType || !file) { alert('Select type & choose file.'); return; }
        if (fileType === 'OTHERS' && !fileDescription.trim()) { alert('Add description.'); return; }
        try {
            const d = new Doc(file, fileType); await d.load();
            const rec = {
                attachmentType: fileType,
                fileName: file.name,
                fileDescription,
                fileType: d.fileType,
                fileContent: d.fileContent
            };
            const list = [...attachments];
            editIdx > -1 ? list.splice(editIdx, 1, rec) : list.push(rec);
            setFormData({ ...formData, attachments: list });
            console.log('Attachments JSON =>', JSON.stringify(list, null, 2));
            setAttachmentForm({ attachmentType: '', file: null, fileDescription: '' });
            setEditIdx(-1);
        } catch (e) { console.error(e); alert('File read failed.'); }
    };

    const deleteAttachment = () => {
        const list = attachments.filter((_, i) => i !== delIdx);
        setFormData({ ...formData, attachments: list });
        setDelIdx(null);
    };

    const downloadBase64 = (b64, name, mime = 'application/octet-stream') => {
        const a = document.createElement('a');
        a.href = `data:${mime};base64,${b64}`; a.download = name; a.click();
    };

    /* validation */
    const mandatoryPresent = mandatoryDocType
        ? attachments.some(a => a.attachmentType === mandatoryDocType)
        : attachments.length > 0;

    const bannerText = mandatoryDocType
        ? `You must attach at least the ${mandatoryDocType.replace(/_/g, ' ')} document to proceed.`
        : 'You must attach at least one document to proceed.';

    /* render */
    return (
        <Box>
            {/* header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AttachFileIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" fontWeight="bold" flexGrow={1}>Step 6 : Attachments</Typography>
                <Button variant="outlined" size="small" startIcon={<InfoOutlinedIcon />} onClick={() => setInfoOpen(true)}>
                    Info
                </Button>
            </Box>
            <Divider sx={{ height: 3, background: 'linear-gradient(90deg,#2196F3,#21CBF3)', mb: 2 }} />

            {!mandatoryPresent && (
                <Typography variant="body2" color="error" sx={{ mb: 2 }}>{bannerText}</Typography>
            )}

            {/* upload row */}
            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Attachment Type *</InputLabel>
                        <Select
                            label="Attachment Type *"
                            value={attachmentForm.attachmentType}
                            onChange={e => setAttachmentForm({ ...attachmentForm, attachmentType: e.target.value })}
                        >
                            {availableDocOptions.map(opt => (
                                <MenuItem key={opt.type} value={opt.type}>
                                    {opt.type}{opt.mandatory ? ' *' : ''}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <InputLabel shrink>Upload File *</InputLabel>
                    <Input type="file" fullWidth onChange={pickFile} />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <TextField
                        size="small"
                        fullWidth
                        label="File Description (optional)"
                        value={attachmentForm.fileDescription}
                        onChange={e => setAttachmentForm({ ...attachmentForm, fileDescription: e.target.value })}
                    />
                </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button variant="contained" onClick={saveAttachment}>
                    {editIdx > -1 ? 'Update Attachment' : 'Add Attachment'}
                </Button>
            </Box>

            {/* list or empty notice */}
            {attachments.length === 0 ? (
                <Paper variant="outlined" sx={{ mt: 3, p: 3, textAlign: 'center', fontStyle: 'italic' }}>
                    No attachments yet — please attach a document to proceed.
                </Paper>
            ) : (
                <Box mt={3}>
                    <Typography variant="subtitle1" gutterBottom>Attached Documents</Typography>
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead sx={{ backgroundColor: 'primary.main' }}>
                                <TableRow>
                                    <TableCell sx={{ color: '#fff', width: 30 }}>#</TableCell>
                                    <TableCell sx={{ color: '#fff' }}>File</TableCell>
                                    <TableCell sx={{ color: '#fff' }}>Type</TableCell>
                                    <TableCell sx={{ color: '#fff' }}>Description</TableCell>
                                    <TableCell sx={{ color: '#fff' }} align="center">Actions</TableCell>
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
                                                    <IconButton sx={{ color, mr: 1 }}
                                                        onClick={() => downloadBase64(rec.fileContent, rec.fileName, `application/${rec.fileType}`)}>
                                                        {icon}
                                                    </IconButton>
                                                </Tooltip>
                                                {rec.fileName}
                                            </TableCell>
                                            <TableCell>{rec.attachmentType}</TableCell>
                                            <TableCell>{rec.fileDescription || '-'}</TableCell>
                                            <TableCell align="center">
                                                <Button size="small" variant="outlined" sx={{ mr: .5 }}
                                                    onClick={() => {
                                                        setAttachmentForm({
                                                            attachmentType: rec.attachmentType,
                                                            file: null,
                                                            fileDescription: rec.fileDescription
                                                        });
                                                        setEditIdx(idx);
                                                    }}>
                                                    Edit
                                                </Button>
                                                <Button size="small" variant="outlined" color="error"
                                                    onClick={() => setDelIdx(idx)}>
                                                    Delete
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}

            {/* nav buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                <Button variant="contained" disabled={!mandatoryPresent} onClick={onNext}>Next</Button>
            </Box>

            {/* delete confirmation dialog */}
            {/* ---------- confirm-delete dialog ---------- */}
            <Dialog
                open={delIdx !== null}
                onClose={() => setDelIdx(null)}
                maxWidth="xs"
                fullWidth
                aria-labelledby="delete-confirm-title"
            >
                {/* header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
                    {/* choose any ‘warning/delete’ icon you like; using InfoOutlined for consistency */}
                    <InfoOutlinedIcon sx={{ color: 'error.main', mr: 1 }} />
                    <DialogTitle
                        id="delete-confirm-title"
                        sx={{ p: 0, fontWeight: 'bold', fontSize: { xs: 18, sm: 20 } }}
                    >
                        Confirm Delete
                    </DialogTitle>
                </Box>

                {/* gradient divider */}
                <Box
                    sx={{
                        height: 2,
                        width: '100%',
                        background: 'linear-gradient(135deg,#f44336 0%, #FFCDD2 100%)',
                        mb: 2
                    }}
                />

                {/* body */}
                <DialogContent dividers>
                    <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
                        Are you sure you want to delete this attachment?
                    </DialogContentText>
                </DialogContent>

                {/* actions */}
                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button onClick={() => setDelIdx(null)}>Cancel</Button>
                    <Button variant="contained" color="error" onClick={deleteAttachment}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>


            {/* info dialog */}
            <Dialog open={infoOpen} onClose={() => setInfoOpen(false)} maxWidth="md" fullWidth>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
                    <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />
                    <DialogTitle sx={{ p: 0, fontWeight: 'bold' }}>Attachments – Guidance</DialogTitle>
                </Box>
                <Box sx={{ height: 2, background: 'linear-gradient(135deg,#2196F3 0%, #FFF9C4 100%)', mb: 2 }} />
                <DialogContent dividers>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        Maximum file size <strong>5 MB</strong>. Mandatory document depends on the selected
                        <strong> Mode of Importation</strong>:
                    </Typography>
                    {['Rail', 'Air', 'Road', 'Sea'].map(m => (
                        <Typography key={m} variant="body2" sx={{ mb: 1 }}>
                            • For <strong>{m}</strong> imports attach: <strong>{
                                { Rail: 'RAILWAY_CONSIGNMENT_NOTE', Air: 'AIRWAY_BILL', Road: 'ROAD_CONSIGNMENT_NOTE', Sea: 'BILL_OF_LADING' }[m]
                            }</strong>
                        </Typography>
                    ))}
                    <Typography variant="body2" sx={{ mt: 2 }}>
                        You may edit or delete attachments until you click <strong>Next</strong>.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button variant="contained" onClick={() => setInfoOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

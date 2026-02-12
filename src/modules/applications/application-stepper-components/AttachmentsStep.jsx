import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Input,
  TextField,
  Button,
  Divider,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Tooltip,
  IconButton,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Chip,
  CircularProgress
} from '@mui/material';
import { Slide } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CloseIcon from '@mui/icons-material/Close';

const ACCEPTED = '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png';
const MAX_MB = 20;
const MAX_BYTES = MAX_MB * 1024 * 1024;
const MAX_DESC_WORDS = 50;

const countWords = (text) => {
  const m = String(text || '').match(/\S+/g);
  return m ? m.length : 0;
};

// Preserves user spacing/newlines up to the 200th word (better UX than join(' '))
const truncateByWords = (text, maxWords) => {
  const s = String(text || '');
  const re = /(\S+)(\s*)/g;
  let out = '';
  let count = 0;
  let match;

  while ((match = re.exec(s)) !== null) {
    if (count >= maxWords) break;
    out += match[1] + match[2];
    count++;
  }
  return out.trimEnd();
};

const extIcon = (ext) => {
  switch (ext) {
    case 'pdf':
      return { icon: <PictureAsPdfIcon />, color: '#d32f2f' };
    case 'doc':
    case 'docx':
      return { icon: <DescriptionIcon />, color: '#1976d2' };
    case 'xls':
    case 'xlsx':
      return { icon: <DescriptionIcon />, color: '#2e7d32' };
    case 'jpg':
    case 'jpeg':
    case 'png':
      return { icon: <ImageIcon />, color: '#9c27b0' };
    default:
      return { icon: <InsertDriveFileIcon />, color: '#555' };
  }
};

const getMimeFromExt = (ext) => {
  const map = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png'
  };
  return map[ext?.toLowerCase()] || 'application/octet-stream';
};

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

export default function AttachmentsStep({ formData, setFormData, onNext, onBack }) {
  const { applicationPurpose = '', modeOfImportation = '' } = formData;

  // Original raw attachments coming from parent
  const rawAttachments = formData.attachments ?? [];

  // --- NEW: Deduplicate attachments (by type+name and by exact content) ---
  const attachments = useMemo(() => {
    if (!rawAttachments.length) return rawAttachments;

    const norm = (s) => String(s || '').trim().toLowerCase();

    const seenByName = new Set();     // same attachmentType + fileName
    const seenByContent = new Set();  // same fileContent anywhere
    const unique = [];
    let hasDuplicates = false;

    for (const a of rawAttachments) {
      const nameKey = `${norm(a.attachmentType)}::${norm(a.fileName)}`;
      const contentKey = a.fileContent ? String(a.fileContent) : null;

      if (seenByName.has(nameKey) || (contentKey && seenByContent.has(contentKey))) {
        hasDuplicates = true;
        continue; // skip duplicate
      }

      seenByName.add(nameKey);
      if (contentKey) seenByContent.add(contentKey);
      unique.push(a);
    }

    // If nothing was removed, return the original array (keeps referential equality)
    return hasDuplicates ? unique : rawAttachments;
  }, [rawAttachments]);

  // --- NEW: Push the deduplicated list back into formData once ---
  useEffect(() => {
    if (rawAttachments !== attachments) {
      setFormData((prev) => ({
        ...prev,
        attachments
      }));
    }
  }, [rawAttachments, attachments, setFormData]);


  const isVehiclePurpose = [
    'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
    'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL'
  ].includes(applicationPurpose);

  let docOptions = isVehiclePurpose ? importVehicleDocs : localSuppliesDocs;

  const mandatoryDocType = useMemo(() => {
    switch (modeOfImportation) {
      case 'Rail':
        return 'RAILWAY_CONSIGNMENT_NOTE';
      case 'Air':
        return 'AIRWAY_BILL';
      case 'Road':
        return 'ROAD_CONSIGNMENT_NOTE';
      case 'Sea':
        return 'BILL_OF_LADING';
      default:
        return null;
    }
  }, [modeOfImportation]);

  docOptions = docOptions.map((opt) =>
    mandatoryDocType && opt.type === mandatoryDocType ? { ...opt, mandatory: true } : opt
  );

  const mandatoryUsed = attachments.some((a) => a.attachmentType === mandatoryDocType);
  const availableDocOptions = docOptions.filter((d) => !(d.mandatory && mandatoryUsed));

  // form
  const [attachmentForm, setAttachmentForm] = useState({
    attachmentType: '',
    file: null,
    fileDescription: ''
  });

  const [editIdx, setEditIdx] = useState(-1);
  const [delIdx, setDelIdx] = useState(null);

  // dialogs / preview / snack
  const [infoOpen, setInfoOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(null);
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'info' });

  const [dragOver, setDragOver] = useState(false);
  const [reading, setReading] = useState(false);

  const showSnack = (msg, severity = 'info') => setSnack({ open: true, msg, severity });
  const closeSnack = () => setSnack((s) => ({ ...s, open: false }));

  const formatMB = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

  class Doc {
    #file;
    constructor(file, type) {
      this.fileName = file.name;
      this.attachmentType = type;
      this.fileType = file.name.split('.').pop().toLowerCase();
      this.fileContent = null;
      this.#file = file;
    }
    async load() {
      return new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => {
          try {
            const base64 = String(r.result).split(',')[1];
            this.fileContent = base64;
            res();
          } catch (e) {
            rej(e);
          }
        };
        r.onerror = rej;
        r.readAsDataURL(this.#file);
      });
    }
  }

  const normalize = (s) => String(s || '').trim().toLowerCase();

  const isDuplicateRecord = (list, rec, skipIndex = -1) => {
    // Rule A: same (attachmentType + fileName) pair
    const nameDup = list.some((a, i) =>
      i !== skipIndex &&
      normalize(a.attachmentType) === normalize(rec.attachmentType) &&
      normalize(a.fileName) === normalize(rec.fileName)
    );
    if (nameDup) return { dup: true, reason: 'A file with the same name already exists for this attachment type.' };

    // Rule B: identical file content anywhere (avoid uploading the exact same file again)
    if (rec.fileContent) {
      const contentDup = list.some((a, i) => i !== skipIndex && a.fileContent && a.fileContent === rec.fileContent);
      if (contentDup) return { dup: true, reason: 'This exact file has already been attached.' };
    }

    return { dup: false };
  };

  const handleFileChosen = useCallback(
    (file) => {
      if (!file) return;
      if (file.size > MAX_BYTES) {
        showSnack(
          `“${file.name}” is ${formatMB(file.size)} – exceeds the ${MAX_MB} MB limit. Please compress or upload a smaller file.`,
          'error'
        );
        return;
      }
      setAttachmentForm((prev) => ({ ...prev, file }));
    },
    [setAttachmentForm]
  );

  const pickFile = (e) => handleFileChosen(e.target.files?.[0]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      handleFileChosen(e.dataTransfer.files[0]);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const saveAttachment = async () => {
    const { attachmentType: fileType, file, fileDescription } = attachmentForm;

    if (!fileType) return showSnack('Choose an attachment type first.', 'warning');
if (countWords(fileDescription) > MAX_DESC_WORDS) {
  return showSnack(`Description cannot exceed ${MAX_DESC_WORDS} words.`, 'warning');
}

    // If editing and no new file chosen, keep the old file content/name/type
    const editingExisting = editIdx > -1 ? attachments[editIdx] : null;

    if (!file && !editingExisting) {
      return showSnack('Please select a file to upload.', 'warning');
    }
    if (fileType === 'OTHERS' && !fileDescription.trim()) {
      return showSnack('Please add a short description for “OTHERS” files.', 'warning');
    }

    try {
      setReading(true);

      let rec;
      if (file) {
        const d = new Doc(file, fileType);
        await d.load();
        rec = {
          attachmentType: fileType,
          fileName: file.name,
          fileDescription,
          fileType: d.fileType,
          fileContent: d.fileContent
        };
      } else {
        // no new file: preserve existing fields
        rec = {
          ...editingExisting,
          attachmentType: fileType,
          fileDescription
        };
      }

      // ---- Duplicate check (name within type + identical content anywhere) ----
      const { dup, reason } = isDuplicateRecord(attachments, rec, editIdx);
      if (dup) {
        showSnack(reason, 'warning');
        return;
      }

      const list = [...attachments];
      editIdx > -1 ? list.splice(editIdx, 1, rec) : list.push(rec);
      setFormData({ ...formData, attachments: list });

      showSnack(
        `Attachment “${rec.fileName}” ${editIdx > -1 ? 'updated' : 'added'} successfully.`,
        'success'
      );

      // reset
      setAttachmentForm({ attachmentType: '', file: null, fileDescription: '' });
      setEditIdx(-1);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(e);
      showSnack('Could not read the file – please try again.', 'error');
    } finally {
      setReading(false);
    }
  };

  const deleteAttachment = () => {
    const list = attachments.filter((_, i) => i !== delIdx);
    setFormData({ ...formData, attachments: list });
    setDelIdx(null);
    showSnack('Attachment deleted.', 'info');
  };

  const downloadBase64 = (b64, name, extGuess) => {
    const mime = getMimeFromExt(extGuess) || 'application/octet-stream';
    const a = document.createElement('a');
    a.href = `data:${mime};base64,${b64}`;
    a.download = name;
    a.click();
  };

  const mandatoryPresent = mandatoryDocType
    ? attachments.some((a) => a.attachmentType === mandatoryDocType)
    : attachments.length > 0;

  const bannerText = mandatoryDocType
    ? `You must attach at least the ${mandatoryDocType.replace(/_/g, ' ')} document to proceed.`
    : 'You must attach at least one document to proceed.';

  const handleEdit = (idx) => {
    const rec = attachments[idx];
    setAttachmentForm({
      attachmentType: rec.attachmentType,
      file: null, // allow type/desc edit without forcing new upload
      fileDescription: rec.fileDescription || ''
    });
    setEditIdx(idx);
  };

  const openPreview = (idx) => {
    setPreviewIdx(idx);
    setPreviewOpen(true);
  };

  const currentPreview = previewIdx != null ? attachments[previewIdx] : null;
  const isPreviewImage =
    currentPreview && ['jpg', 'jpeg', 'png'].includes(String(currentPreview.fileType).toLowerCase());
  const isPreviewPdf = currentPreview && String(currentPreview.fileType).toLowerCase() === 'pdf';

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <AttachFileIcon sx={{ color: 'primary.main', mr: 1 }} />
        <Typography variant="h6" fontWeight={800} sx={{ flexGrow: 1 }}>
          Step 6: Attachments
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip
            size="small"
            color={mandatoryPresent ? 'success' : 'warning'}
            label={`${attachments.length} attached`}
          />
          {mandatoryDocType && (
            <Chip
              size="small"
              variant={mandatoryPresent ? 'filled' : 'outlined'}
              color={mandatoryPresent ? 'success' : 'warning'}
              label={`Mandatory: ${mandatoryDocType.replace(/_/g, ' ')}`}
            />
          )}
          <Button
            variant="outlined"
            size="small"
            startIcon={<InfoOutlinedIcon />}
            onClick={() => setInfoOpen(true)}
          >
            Info
          </Button>
        </Box>
      </Box>

      {/* Accent */}
      <Box
        sx={{
          height: 3,
          mb: 2,
          borderRadius: 2,
          background: 'linear-gradient(135deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)'
        }}
      />

      {!mandatoryPresent && (
        <Alert
          severity="warning"
          sx={{
            mb: 2,
            borderLeft: '4px solid',
            borderColor: 'warning.main'
          }}
        >
          {bannerText}
        </Alert>
      )}

      {/* Upload form */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2,
          border: '1px dashed',
          borderColor: dragOver ? 'primary.main' : 'rgba(25,118,210,0.35)',
          background: dragOver ? 'rgba(25,118,210,0.06)' : 'rgba(25,118,210,0.02)',
          transition: 'all .15s ease-in-out'
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.25, gap: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, flexGrow: 1 }}>
            {editIdx > -1 ? 'Edit Attachment' : 'Add Attachment'}
          </Typography>
          {editIdx > -1 && <Chip size="small" color="warning" label="Editing" />}
        </Box>

        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Attachment Type *</InputLabel>
              <Select
                label="Attachment Type *"
                value={attachmentForm.attachmentType}
                onChange={(e) =>
                  setAttachmentForm({ ...attachmentForm, attachmentType: e.target.value })
                }
              >
                {availableDocOptions.map((opt) => (
                  <MenuItem key={opt.type} value={opt.type}>
                    {opt.type.replace(/_/g, ' ')} {opt.mandatory ? ' *' : ''}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <InputLabel shrink>Upload File {editIdx === -1 ? '*' : ''}</InputLabel>
            <Input type="file" fullWidth onChange={pickFile} inputProps={{ accept: ACCEPTED }} />
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Max size: {MAX_MB} MB • Allowed: {ACCEPTED.replaceAll('.', '').split(',').join(', ')}
            </Typography>
            {attachmentForm.file && (
              <Typography variant="caption" sx={{ display: 'block', mt: 0.5, fontWeight: 600 }}>
                Selected: {attachmentForm.file.name} ({formatMB(attachmentForm.file.size)})
              </Typography>
            )}
          </Grid>

          <Grid item xs={12} sm={4}>
           <TextField
  size="small"
  fullWidth
  label="File Description (required for OTHERS)"
  value={attachmentForm.fileDescription}
  onChange={(e) => {
    const next = e.target.value;
    const words = countWords(next);

    if (words <= MAX_DESC_WORDS) {
      setAttachmentForm({ ...attachmentForm, fileDescription: next });
    } else {
      // Auto-stop: keep only first 200 words
      setAttachmentForm({
        ...attachmentForm,
        fileDescription: truncateByWords(next, MAX_DESC_WORDS)
      });
    }
  }}
  helperText={`${countWords(attachmentForm.fileDescription)}/${MAX_DESC_WORDS} words`}
  FormHelperTextProps={{ sx: { textAlign: 'right' } }}
/>

          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, gap: 1 }}>
          {editIdx > -1 && (
            <Button
              variant="text"
              onClick={() => {
                setAttachmentForm({ attachmentType: '', file: null, fileDescription: '' });
                setEditIdx(-1);
              }}
            >
              Cancel
            </Button>
          )}
          <Button
            variant="contained"
            onClick={saveAttachment}
            disabled={reading}
            startIcon={reading ? <CircularProgress size={18} color="inherit" /> : undefined}
            sx={{ minWidth: 160, fontWeight: 700, borderRadius: 2 }}
          >
            {editIdx > -1 ? 'Update Attachment' : 'Add Attachment'}
          </Button>
        </Box>

        <Divider sx={{ mt: 2 }} />

        <Box sx={{ textAlign: 'center', color: 'text.secondary', mt: 1 }}>
          <Typography variant="caption">
            Or drag &amp; drop a file anywhere in this dashed area to select it.
          </Typography>
        </Box>
      </Paper>

      {/* Attached list */}
      {attachments.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            py: 4,
            mb: 2,
            border: '1px dashed',
            fontStyle: 'italic',
            borderColor: 'primary.light',
            textAlign: 'center',
            color: 'text.secondary'
          }}
        >
          (No attachments yet — please attach a document to proceed.)
        </Paper>
      ) : (
        <Box mt={3}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }} gutterBottom>
            Attached Documents
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      bgcolor: 'primary.main',
                      color: '#fff',
                      fontWeight: 800
                    }
                  }}
                >
                  <TableCell sx={{ width: 40 }}>#</TableCell>
                  <TableCell>File</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="center" sx={{ width: 220 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attachments.map((rec, idx) => {
                  const ext = String(rec.fileType || '').toLowerCase();
                  const { icon, color } = extIcon(ext);
                  return (
                    <TableRow key={`${rec.attachmentType}-${rec.fileName}-${idx}`} hover>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ color }}>{icon}</Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {rec.fileName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          variant="outlined"
                          label={rec.attachmentType.replace(/_/g, ' ')}
                        />
                      </TableCell>
                      <TableCell>{rec.fileDescription || '—'}</TableCell>
                      <TableCell align="center">
                        <Tooltip title="Preview">
                          <span>
                            <IconButton
                              onClick={() => openPreview(idx)}
                              size="small"
                              disabled={!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)}
                              sx={{ mr: 0.5 }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Download">
                          <IconButton
                            onClick={() =>
                              downloadBase64(rec.fileContent, rec.fileName, rec.fileType)
                            }
                            size="small"
                            sx={{ mr: 0.5 }}
                          >
                            <DownloadIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Copy name">
                          <IconButton
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(rec.fileName);
                                showSnack('File name copied.', 'info');
                              } catch {
                                showSnack('Copy failed.', 'error');
                              }
                            }}
                            size="small"
                            sx={{ mr: 0.5 }}
                          >
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton onClick={() => handleEdit(idx)} size="small" sx={{ mr: 0.5 }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton color="error" onClick={() => setDelIdx(idx)} size="small">
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Footer actions */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button variant="outlined" onClick={onBack}>
          Back
        </Button>
        <Tooltip title={!mandatoryPresent ? 'Please attach the required document(s) first' : ''}>
          <span>
            <Button variant="contained" disabled={!mandatoryPresent} onClick={onNext}>
              Next
            </Button>
          </span>
        </Tooltip>
      </Box>

      {/* Delete confirm */}
      <Dialog
        open={delIdx !== null}
        onClose={() => setDelIdx(null)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="delete-confirm-title"
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        PaperProps={{
          sx: { borderRadius: 4, boxShadow: '0 12px 36px rgba(244,67,54,0.2)' }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
          <InfoOutlinedIcon sx={{ color: 'error.main', mr: 1 }} />
          <DialogTitle
            id="delete-confirm-title"
            sx={{ p: 0, fontWeight: 800, fontSize: { xs: 18, sm: 20 } }}
          >
            Confirm Delete
          </DialogTitle>
        </Box>
        <Box
          sx={{
            height: 2,
            width: '100%',
            background: 'linear-gradient(135deg,#f44336 0%, #FFCDD2 100%)',
            mb: 2
          }}
        />
        <DialogContent dividers>
          <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
            Are you sure you want to delete this attachment? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'grey.50' }}>
          <Button onClick={() => setDelIdx(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={deleteAttachment}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Info dialog */}
      <Dialog
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        maxWidth="md"
        fullWidth
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: '0 8px 32px 0 #1976d220',
            background: 'rgba(255,255,255,0.99)'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, mb: 1.5, px: 3 }}>
          <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
          <DialogTitle
            sx={{
              p: 0,
              fontWeight: 800,
              fontSize: { xs: 18, sm: 22 },
              color: 'primary.main',
              letterSpacing: 0.2
            }}
          >
            Attachments – Guidance
          </DialogTitle>
          <Box sx={{ flex: 1 }} />
          <Button size="small" startIcon={<CloseIcon />} onClick={() => setInfoOpen(false)}>
            Close
          </Button>
        </Box>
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

        <DialogContent dividers sx={{ pb: 2.5 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.3,
              mb: 2,
              background: 'rgba(244,248,255,0.7)',
              borderRadius: 2,
              px: 2,
              py: 1.3
            }}
          >
            <InsertDriveFileIcon color="primary" sx={{ fontSize: 24 }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              <span style={{ color: '#d32f2f', fontWeight: 600 }}>
                Maximum file size is <strong>{MAX_MB} MB</strong>.
              </span>{' '}
              Supported: {ACCEPTED.replaceAll('.', '').split(',').join(', ')}
            </Typography>
          </Box>

          <Typography variant="body2" sx={{ mb: 2 }}>
            Mandatory document depends on the selected <strong>Mode of Importation</strong>:
          </Typography>

          <Box sx={{ ml: { xs: 0, sm: 2 }, mb: 1 }}>
            {[
              { mode: 'Rail', doc: 'RAILWAY_CONSIGNMENT_NOTE' },
              { mode: 'Air', doc: 'AIRWAY_BILL' },
              { mode: 'Road', doc: 'ROAD_CONSIGNMENT_NOTE' },
              { mode: 'Sea', doc: 'BILL_OF_LADING' }
            ].map(({ mode, doc }) => (
              <Box key={mode} sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 1.1 }}>
                <DoneAllIcon color="success" sx={{ fontSize: 19 }} />
                <Typography variant="body2">
                  For <strong>{mode}</strong> imports attach:{' '}
                  <strong>{doc.replace(/_/g, ' ')}</strong>
                </Typography>
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              mt: 3,
              background: 'rgba(233,242,255,0.8)',
              borderRadius: 2,
              px: 2,
              py: 1
            }}
          >
            <InfoOutlinedIcon color="info" sx={{ fontSize: 20 }} />
            <Typography variant="body2">
              You may <strong>edit or delete attachments</strong> until you click <strong>Next</strong>.
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Preview dialog (images / PDF) */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fullWidth
        maxWidth="md"
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
          <ImageIcon color="primary" />
          Preview
          <Box sx={{ flex: 1 }} />
          <Button
            size="small"
            startIcon={<DownloadIcon />}
            onClick={() => {
              if (!currentPreview) return;
              downloadBase64(
                currentPreview.fileContent,
                currentPreview.fileName,
                currentPreview.fileType
              );
            }}
          >
            Download
          </Button>
        </DialogTitle>
        <DialogContent dividers>
          {currentPreview ? (
            isPreviewImage ? (
              <Box sx={{ display: 'grid', placeItems: 'center' }}>
                <img
                  src={`data:${getMimeFromExt(currentPreview.fileType)};base64,${currentPreview.fileContent}`}
                  alt={currentPreview.fileName}
                  style={{ maxWidth: '100%', maxHeight: '75vh', borderRadius: 8 }}
                />
              </Box>
            ) : isPreviewPdf ? (
              <iframe
                title={currentPreview.fileName}
                src={`data:${getMimeFromExt(currentPreview.fileType)};base64,${currentPreview.fileContent}`}
                style={{ width: '100%', height: '75vh', border: 0, borderRadius: 8 }}
              />
            ) : (
              <Alert severity="info">
                Preview not available for this file type. Use the Download button to view it locally.
              </Alert>
            )
          ) : (
            <Alert severity="warning">No file selected.</Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'grey.50' }}>
          <Button variant="contained" onClick={() => setPreviewOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={closeSnack}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'down' }}
      >
        <Alert onClose={closeSnack} severity={snack.severity} variant="filled" sx={{ fontWeight: 600 }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

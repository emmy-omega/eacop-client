// src/modules/applications/pages/application-stepper-components/AttachmentsStep.jsx

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

import Slide from '@mui/material/Slide';
import { alpha } from '@mui/material/styles';

import AttachFileIcon from '@mui/icons-material/AttachFile';
import VisibilityIcon from '@mui/icons-material/Visibility';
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
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import RuleOutlinedIcon from '@mui/icons-material/RuleOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import FilePresentOutlinedIcon from '@mui/icons-material/FilePresentOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';

const COLORS = {
  navy: '#061B3A',
  blue: '#0F559F',
  blueDark: '#083D7A',
  gold: '#FFD400',
  ink: '#142238',
  muted: '#5D6B7C',
  line: '#D8E2F0',
  surface: '#FFFFFF',
  softBlue: '#F4F8FD',
  softGold: '#FFF9DA',
  success: '#118A4B',
  warning: '#B7791F',
  danger: '#B42318'
};

const ACCEPTED_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'];
const ACCEPTED = ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(',');
const MAX_MB = 20;
const MAX_BYTES = MAX_MB * 1024 * 1024;
const MAX_DESC_WORDS = 50;

const VEHICLE_PURPOSES = new Set([
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL'
]);

const IMPORT_VEHICLE_DOCS = [
  { type: 'COMMERCIAL_INVOICE', mandatory: false, example: 'Supplier invoice for imported vehicle or equipment.' },
  { type: 'CONTRACT', mandatory: false, example: 'Signed agreement or contract supporting the importation.' },
  { type: 'PROFORMA_INVOICE', mandatory: false, example: 'Proforma invoice where final commercial invoice is not yet available.' },
  { type: 'BILL_OF_LADING', mandatory: false, example: 'Sea shipment document for goods imported by sea.' },
  { type: 'AIRWAY_BILL', mandatory: false, example: 'Air cargo document for goods imported by air.' },
  { type: 'PACKING_LIST', mandatory: false, example: 'Packing list showing shipment contents and quantities.' },
  { type: 'ROAD_CONSIGNMENT_NOTE', mandatory: false, example: 'Road transport consignment note for road importation.' },
  { type: 'RAILWAY_CONSIGNMENT_NOTE', mandatory: false, example: 'Railway consignment note for rail importation.' },
  { type: 'OTHERS', mandatory: false, example: 'Any other supporting document relevant to this application.' }
];

const LOCAL_SUPPLIES_DOCS = [
  { type: 'LOCAL_PURCHASE_ORDER', mandatory: false, example: 'Purchase order issued for local supplies or payments.' },
  { type: 'CONTRACT', mandatory: false, example: 'Signed contract or service agreement.' },
  { type: 'BILLS_OF_QUANTITIES', mandatory: false, example: 'Bills of quantities for works, supplies, or services.' },
  { type: 'TECHNICAL_DRAWINGS', mandatory: false, example: 'Technical drawings, design documents, or engineering attachments.' },
  { type: 'WORK_PROGRAM', mandatory: false, example: 'Work schedule, project work plan, or implementation program.' },
  { type: 'SCHEDULE_OF_PRICES', mandatory: false, example: 'Schedule of prices or pricing breakdown.' },
  { type: 'OTHERS', mandatory: false, example: 'Any other supporting document relevant to this application.' }
];

const MODE_MANDATORY_DOC = {
  Rail: 'RAILWAY_CONSIGNMENT_NOTE',
  Air: 'AIRWAY_BILL',
  Road: 'ROAD_CONSIGNMENT_NOTE',
  Sea: 'BILL_OF_LADING'
};

const MIME_BY_EXT = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png'
};

const EMPTY_FORM = {
  attachmentType: '',
  file: null,
  fileDescription: ''
};

const SlideUpTransition = React.forwardRef(function SlideUpTransition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function formatEnumLabel(value) {
  if (!value) return '—';

  return String(value)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function countWords(text) {
  const match = String(text || '').match(/\S+/g);
  return match ? match.length : 0;
}

function truncateByWords(text, maxWords) {
  const source = String(text || '');
  const matcher = /(\S+)(\s*)/g;

  let output = '';
  let count = 0;
  let match;

  while ((match = matcher.exec(source)) !== null) {
    if (count >= maxWords) break;
    output += `${match[1]}${match[2]}`;
    count += 1;
  }

  return output.trimEnd();
}

function getFileExtension(fileName = '') {
  const parts = String(fileName).split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

function getMimeFromExt(ext) {
  return MIME_BY_EXT[String(ext || '').toLowerCase()] || 'application/octet-stream';
}

function formatMB(bytes = 0) {
  return `${(Number(bytes || 0) / 1024 / 1024).toFixed(2)} MB`;
}

function isPreviewable(ext) {
  return ['pdf', 'jpg', 'jpeg', 'png'].includes(String(ext || '').toLowerCase());
}

function getFileVisual(ext) {
  switch (String(ext || '').toLowerCase()) {
    case 'pdf':
      return { icon: <PictureAsPdfIcon />, color: COLORS.danger, family: 'PDF' };
    case 'doc':
    case 'docx':
      return { icon: <DescriptionIcon />, color: COLORS.blue, family: 'Word' };
    case 'xls':
    case 'xlsx':
      return { icon: <DescriptionIcon />, color: COLORS.success, family: 'Excel' };
    case 'jpg':
    case 'jpeg':
    case 'png':
      return { icon: <ImageIcon />, color: '#7B3FB2', family: 'Image' };
    default:
      return { icon: <InsertDriveFileIcon />, color: COLORS.muted, family: 'File' };
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(reader.error || new Error('File could not be read.'));
    reader.readAsDataURL(file);
  });
}

function base64ToBlob(base64, mime) {
  const byteCharacters = atob(base64 || '');
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);

    for (let index = 0; index < slice.length; index += 1) {
      byteNumbers[index] = slice.charCodeAt(index);
    }

    byteArrays.push(new Uint8Array(byteNumbers));
  }

  return new Blob(byteArrays, { type: mime || 'application/octet-stream' });
}

function downloadBase64File(base64, fileName, fileType) {
  if (!base64) return false;

  const mime = getMimeFromExt(fileType || getFileExtension(fileName));
  const blob = base64ToBlob(base64, mime);
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName || `attachment.${fileType || 'bin'}`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => URL.revokeObjectURL(url), 250);
  return true;
}

async function copyText(value) {
  if (!value) return false;

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(value));
      return true;
    }
  } catch {
    // fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = String(value);
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';

    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);

    return copied;
  } catch {
    return false;
  }
}

function dedupeAttachments(list = []) {
  if (!Array.isArray(list) || list.length === 0) return [];

  const seenByName = new Set();
  const seenByContent = new Set();
  const unique = [];
  let removedDuplicate = false;

  for (const attachment of list) {
    const nameKey = `${normalize(attachment?.attachmentType)}::${normalize(attachment?.fileName)}`;
    const contentKey = attachment?.fileContent ? String(attachment.fileContent) : '';

    if (seenByName.has(nameKey) || (contentKey && seenByContent.has(contentKey))) {
      removedDuplicate = true;
      continue;
    }

    seenByName.add(nameKey);
    if (contentKey) seenByContent.add(contentKey);
    unique.push(attachment);
  }

  return removedDuplicate ? unique : list;
}

function isDuplicateAttachment(list, record, skipIndex = -1) {
  const typeNameDuplicate = list.some((item, index) => {
    if (index === skipIndex) return false;

    return (
      normalize(item?.attachmentType) === normalize(record?.attachmentType) &&
      normalize(item?.fileName) === normalize(record?.fileName)
    );
  });

  if (typeNameDuplicate) {
    return {
      duplicate: true,
      reason: 'A file with the same name already exists for this attachment type.'
    };
  }

  if (record?.fileContent) {
    const contentDuplicate = list.some((item, index) => {
      if (index === skipIndex) return false;
      return Boolean(item?.fileContent && item.fileContent === record.fileContent);
    });

    if (contentDuplicate) {
      return {
        duplicate: true,
        reason: 'This exact file has already been attached.'
      };
    }
  }

  return { duplicate: false };
}

function buildDocumentOptions(applicationPurpose, modeOfImportation) {
  const isVehiclePurpose = VEHICLE_PURPOSES.has(applicationPurpose);
  const catalog = isVehiclePurpose ? IMPORT_VEHICLE_DOCS : LOCAL_SUPPLIES_DOCS;
  const mandatoryDocType = MODE_MANDATORY_DOC[modeOfImportation] || null;

  const options = catalog.map((option) => ({
    ...option,
    mandatory: mandatoryDocType ? option.type === mandatoryDocType : option.mandatory
  }));

  return {
    options,
    mandatoryDocType,
    classification: isVehiclePurpose ? 'Temporary importation documents' : 'Local supplies documents'
  };
}

function AttachmentsStep({ formData = {}, setFormData, onNext, onBack }) {
  const theme = useTheme();
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down('sm'));

  const fileInputRef = useRef(null);
  const uploadRef = useRef(null);
  const tableRef = useRef(null);

  const applicationPurpose = formData?.applicationPurpose || '';
  const modeOfImportation = formData?.modeOfImportation || '';
  const rawAttachments = Array.isArray(formData?.attachments) ? formData.attachments : [];

  const attachments = useMemo(() => dedupeAttachments(rawAttachments), [rawAttachments]);

  const {
    options: docOptions,
    mandatoryDocType,
    classification
  } = useMemo(
    () => buildDocumentOptions(applicationPurpose, modeOfImportation),
    [applicationPurpose, modeOfImportation]
  );

  const [attachmentForm, setAttachmentForm] = useState(EMPTY_FORM);
  const [editIdx, setEditIdx] = useState(-1);
  const [deleteIdx, setDeleteIdx] = useState(null);
  const [previewIdx, setPreviewIdx] = useState(null);

  const [infoOpen, setInfoOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [reading, setReading] = useState(false);

  const [snack, setSnack] = useState({
    open: false,
    msg: '',
    severity: 'info'
  });

  useEffect(() => {
    if (attachments !== rawAttachments) {
      setFormData((previous) => ({
        ...(previous || {}),
        attachments
      }));
    }
  }, [attachments, rawAttachments, setFormData]);

  const mandatoryPresent = useMemo(() => {
    if (mandatoryDocType) {
      return attachments.some((attachment) => attachment?.attachmentType === mandatoryDocType);
    }

    return attachments.length > 0;
  }, [attachments, mandatoryDocType]);

  const mandatoryUsed = useMemo(() => {
    if (!mandatoryDocType) return false;
    return attachments.some((attachment) => attachment?.attachmentType === mandatoryDocType);
  }, [attachments, mandatoryDocType]);

  const availableDocOptions = useMemo(() => {
    return docOptions.filter((option) => {
      const isCurrentEditType = editIdx > -1 && attachmentForm.attachmentType === option.type;

      if (isCurrentEditType) return true;
      if (option.mandatory && mandatoryUsed) return false;

      return true;
    });
  }, [docOptions, editIdx, attachmentForm.attachmentType, mandatoryUsed]);

  const currentPreview = previewIdx !== null ? attachments[previewIdx] : null;
  const selectedTypeMeta = docOptions.find((option) => option.type === attachmentForm.attachmentType);

  const bannerText = mandatoryDocType
    ? `Attach the required ${formatEnumLabel(mandatoryDocType)} document to proceed.`
    : 'Attach at least one supporting document to proceed.';

  const showSnack = useCallback((msg, severity = 'info') => {
    setSnack({
      open: true,
      msg,
      severity
    });
  }, []);

  const closeSnack = useCallback((_event, reason) => {
    if (reason === 'clickaway') return;

    setSnack((current) => ({
      ...current,
      open: false
    }));
  }, []);

  const resetForm = useCallback(() => {
    setAttachmentForm(EMPTY_FORM);
    setEditIdx(-1);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const updateParentAttachments = useCallback(
    (nextAttachments) => {
      setFormData((previous) => ({
        ...(previous || {}),
        attachments: nextAttachments
      }));
    },
    [setFormData]
  );

  const handleFileChosen = useCallback(
    (file) => {
      if (!file) return;

      const extension = getFileExtension(file.name);

      if (!ACCEPTED_EXTENSIONS.includes(extension)) {
        showSnack(
          `Unsupported file type “.${extension || 'unknown'}”. Allowed: ${ACCEPTED_EXTENSIONS.join(', ')}.`,
          'error'
        );

        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      if (file.size > MAX_BYTES) {
        showSnack(
          `“${file.name}” is ${formatMB(file.size)} and exceeds the ${MAX_MB} MB limit.`,
          'error'
        );

        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      setAttachmentForm((current) => ({
        ...current,
        file
      }));
    },
    [showSnack]
  );

  const handlePickFile = useCallback(
    (event) => {
      handleFileChosen(event.target.files?.[0]);
    },
    [handleFileChosen]
  );

  const handleDescriptionChange = useCallback((event) => {
    const next = event.target.value;

    setAttachmentForm((current) => ({
      ...current,
      fileDescription:
        countWords(next) <= MAX_DESC_WORDS ? next : truncateByWords(next, MAX_DESC_WORDS)
    }));
  }, []);

  const handleAttachmentTypeChange = useCallback((event) => {
    setAttachmentForm((current) => ({
      ...current,
      attachmentType: event.target.value
    }));
  }, []);

  const handleDrop = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      setDragOver(false);

      const file = event.dataTransfer?.files?.[0];
      handleFileChosen(file);
    },
    [handleFileChosen]
  );

  const handleDragOver = useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
  }, []);

  const handleSaveAttachment = useCallback(async () => {
    const { attachmentType, file, fileDescription } = attachmentForm;

    if (!attachmentType) {
      showSnack('Choose an attachment type first.', 'warning');
      return;
    }

    if (countWords(fileDescription) > MAX_DESC_WORDS) {
      showSnack(`Description cannot exceed ${MAX_DESC_WORDS} words.`, 'warning');
      return;
    }

    const editingExisting = editIdx > -1 ? attachments[editIdx] : null;

    if (!file && !editingExisting) {
      showSnack('Please select a file to upload.', 'warning');
      return;
    }

    if (attachmentType === 'OTHERS' && !String(fileDescription || '').trim()) {
      showSnack('Please add a short description for “OTHERS” files.', 'warning');
      return;
    }

    setReading(true);

    try {
      let record;

      if (file) {
        const fileType = getFileExtension(file.name);
        const fileContent = await fileToBase64(file);

        record = {
          attachmentType,
          fileName: file.name,
          fileDescription,
          fileType,
          fileContent
        };
      } else {
        record = {
          ...editingExisting,
          attachmentType,
          fileDescription
        };
      }

      const duplicateCheck = isDuplicateAttachment(attachments, record, editIdx);

      if (duplicateCheck.duplicate) {
        showSnack(duplicateCheck.reason, 'warning');
        return;
      }

      const nextAttachments = [...attachments];

      if (editIdx > -1) {
        nextAttachments.splice(editIdx, 1, record);
      } else {
        nextAttachments.push(record);
      }

      updateParentAttachments(nextAttachments);

      showSnack(
        `Attachment “${record.fileName}” ${editIdx > -1 ? 'updated' : 'added'} successfully.`,
        'success'
      );

      resetForm();
    } catch (error) {
      console.error('[AttachmentsStep] Could not process file:', error);
      showSnack('Could not read the file. Please try again.', 'error');
    } finally {
      setReading(false);
    }
  }, [
    attachmentForm,
    attachments,
    editIdx,
    resetForm,
    showSnack,
    updateParentAttachments
  ]);

  const handleDeleteAttachment = useCallback(() => {
    if (deleteIdx === null) return;

    const nextAttachments = attachments.filter((_, index) => index !== deleteIdx);
    updateParentAttachments(nextAttachments);

    setDeleteIdx(null);
    showSnack('Attachment deleted.', 'info');
  }, [attachments, deleteIdx, showSnack, updateParentAttachments]);

  const handleEdit = useCallback(
    (index) => {
      const record = attachments[index];
      if (!record) return;

      setAttachmentForm({
        attachmentType: record.attachmentType || '',
        file: null,
        fileDescription: record.fileDescription || ''
      });

      setEditIdx(index);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      uploadRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    },
    [attachments]
  );

  const handlePreview = useCallback((index) => {
    setPreviewIdx(index);
    setPreviewOpen(true);
  }, []);

  const handleDownload = useCallback(
    (record) => {
      if (!record?.fileContent) {
        showSnack('No file content available for download.', 'warning');
        return;
      }

      downloadBase64File(record.fileContent, record.fileName, record.fileType);
    },
    [showSnack]
  );

  const handleCopy = useCallback(
    async (value, label = 'Value') => {
      const copied = await copyText(value);
      showSnack(copied ? `${label} copied.` : `Could not copy ${label.toLowerCase()}.`, copied ? 'info' : 'error');
    },
    [showSnack]
  );

  const handleBack = useCallback(() => {
    onBack?.();
  }, [onBack]);

  const handleNext = useCallback(() => {
    if (!mandatoryPresent) {
      showSnack(bannerText, 'warning');
      return;
    }

    onNext?.();
  }, [bannerText, mandatoryPresent, onNext, showSnack]);

  const scrollToUpload = useCallback(() => {
    uploadRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }, []);

  const scrollToTable = useCallback(() => {
    tableRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }, []);

  const documentStats = useMemo(() => {
    const byType = new Map();

    attachments.forEach((attachment) => {
      const type = attachment?.attachmentType || 'UNKNOWN';
      byType.set(type, (byType.get(type) || 0) + 1);
    });

    return {
      total: attachments.length,
      mandatoryPresent,
      typeCount: byType.size,
      classification
    };
  }, [attachments, classification, mandatoryPresent]);

  return (
    <Box
      sx={{
        p: {
          xs: 2,
          sm: 3
        }
      }}
    >
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'stretch', lg: 'center' }}
        sx={{ mb: 2 }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              flex: '0 0 auto',
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2.5,
              color: COLORS.blue,
              backgroundColor: alpha(COLORS.blue, 0.08),
              border: `1px solid ${alpha(COLORS.blue, 0.18)}`
            }}
          >
            <AttachFileIcon />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                color: COLORS.navy,
                fontWeight: 900,
                letterSpacing: -0.15,
                lineHeight: 1.2
              }}
            >
              Step 6 · Attachments
            </Typography>

            <Typography
              sx={{
                mt: 0.35,
                color: COLORS.muted,
                fontSize: 13.5,
                lineHeight: 1.55
              }}
            >
              Upload, classify, preview, and manage supporting documents.
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          <Chip
            size="small"
            color={mandatoryPresent ? 'success' : 'warning'}
            label={`${attachments.length} attached`}
            sx={chipSx}
          />

          {mandatoryDocType && (
            <Chip
              size="small"
              variant={mandatoryPresent ? 'filled' : 'outlined'}
              color={mandatoryPresent ? 'success' : 'warning'}
              label={`Required: ${formatEnumLabel(mandatoryDocType)}`}
              sx={chipSx}
            />
          )}

          <Button
            variant="outlined"
            size="small"
            startIcon={<AddCircleOutlineRoundedIcon />}
            onClick={scrollToUpload}
            sx={utilityButtonSx}
          >
            Add
          </Button>

          <Button
            variant="outlined"
            size="small"
            startIcon={<FolderOutlinedIcon />}
            onClick={scrollToTable}
            disabled={attachments.length === 0}
            sx={utilityButtonSx}
          >
            Review
          </Button>

          <Button
            variant="outlined"
            size="small"
            startIcon={<InfoOutlinedIcon />}
            onClick={() => setInfoOpen(true)}
            sx={utilityButtonSx}
          >
            Info
          </Button>
        </Stack>
      </Stack>

      <Box
        sx={{
          width: 84,
          height: 4,
          borderRadius: 999,
          mb: 2,
          backgroundColor: COLORS.gold
        }}
      />

      <ClassificationSummary
        stats={documentStats}
        mandatoryDocType={mandatoryDocType}
        modeOfImportation={modeOfImportation}
      />

      {!mandatoryPresent && (
        <Alert
          severity="warning"
          icon={<WarningAmberRoundedIcon />}
          sx={{
            mb: 2,
            borderRadius: 2.5,
            backgroundColor: alpha(COLORS.warning, 0.08),
            border: `1px solid ${alpha(COLORS.warning, 0.25)}`,
            '& .MuiAlert-message': {
              fontWeight: 650
            }
          }}
        >
          {bannerText}
        </Alert>
      )}

      <UploadPanel
        ref={uploadRef}
        attachmentForm={attachmentForm}
        availableDocOptions={availableDocOptions}
        selectedTypeMeta={selectedTypeMeta}
        editIdx={editIdx}
        dragOver={dragOver}
        reading={reading}
        fileInputRef={fileInputRef}
        onTypeChange={handleAttachmentTypeChange}
        onFileChange={handlePickFile}
        onDescriptionChange={handleDescriptionChange}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onSave={handleSaveAttachment}
        onCancelEdit={resetForm}
      />

      {attachments.length === 0 ? (
        <EmptyAttachmentsState onAdd={scrollToUpload} />
      ) : (
        <Box ref={tableRef} sx={{ mt: 3 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            sx={{ mb: 1 }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                color: COLORS.navy,
                fontWeight: 900
              }}
            >
              Attached Documents
            </Typography>

            <Chip
              size="small"
              variant="outlined"
              label={`${attachments.length} document${attachments.length === 1 ? '' : 's'}`}
              sx={chipSx}
            />
          </Stack>

          <AttachmentsTable
            attachments={attachments}
            onPreview={handlePreview}
            onDownload={handleDownload}
            onCopy={handleCopy}
            onEdit={handleEdit}
            onDelete={setDeleteIdx}
          />
        </Box>
      )}

      <Box
        sx={{
          mt: 3,
          pt: 2,
          borderTop: `1px solid ${COLORS.line}`,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap'
        }}
      >
        <Button
          variant="outlined"
          onClick={handleBack}
          startIcon={<ArrowBackRoundedIcon />}
          sx={footerButtonSx}
        >
          Back
        </Button>

        <Tooltip title={!mandatoryPresent ? 'Please attach the required document first.' : ''}>
          <span>
            <Button
              variant="contained"
              disabled={!mandatoryPresent}
              onClick={handleNext}
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{
                ...footerButtonSx,
                minWidth: 118,
                backgroundColor: COLORS.blue,
                color: '#FFFFFF',
                boxShadow: `0 10px 22px ${alpha(COLORS.blue, 0.18)}`,
                '&:hover': {
                  backgroundColor: COLORS.navy,
                  boxShadow: `0 12px 26px ${alpha(COLORS.navy, 0.22)}`
                },
                '&.Mui-disabled': {
                  backgroundColor: alpha(COLORS.blue, 0.28),
                  color: alpha('#FFFFFF', 0.82)
                }
              }}
            >
              Next
            </Button>
          </span>
        </Tooltip>
      </Box>

      <DeleteConfirmDialog
        open={deleteIdx !== null}
        onClose={() => setDeleteIdx(null)}
        onConfirm={handleDeleteAttachment}
      />

      <InfoDialog
        open={infoOpen}
        fullScreen={fullScreenDialog}
        onClose={() => setInfoOpen(false)}
        docOptions={docOptions}
        mandatoryDocType={mandatoryDocType}
      />

      <PreviewDialog
        open={previewOpen}
        fullScreen={fullScreenDialog}
        attachment={currentPreview}
        onClose={() => {
          setPreviewOpen(false);
          setPreviewIdx(null);
        }}
        onDownload={handleDownload}
      />

      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={closeSnack}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
        TransitionComponent={Slide}
        TransitionProps={{
          direction: 'down'
        }}
      >
        <Alert
          onClose={closeSnack}
          severity={snack.severity}
          variant="filled"
          sx={{
            fontWeight: 700,
            borderRadius: 2
          }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function ClassificationSummary({ stats, mandatoryDocType, modeOfImportation }) {
  const items = [
    {
      label: 'Document Class',
      value: stats.classification,
      icon: <CategoryOutlinedIcon />
    },
    {
      label: 'Requirement',
      value: mandatoryDocType
        ? `${formatEnumLabel(mandatoryDocType)}${modeOfImportation ? ` for ${modeOfImportation}` : ''}`
        : 'At least one supporting document',
      icon: <RuleOutlinedIcon />
    },
    {
      label: 'Current Status',
      value: stats.mandatoryPresent ? 'Ready to continue' : 'Required document pending',
      icon: <FilePresentOutlinedIcon />
    }
  ];

  return (
    <Box
      sx={{
        mb: 2,
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: 'repeat(3, 1fr)'
        },
        gap: 1.25
      }}
    >
      {items.map((item) => (
        <Box
          key={item.label}
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.line}`,
            display: 'flex',
            gap: 1.25,
            alignItems: 'flex-start'
          }}
        >
          <Box
            sx={{
              width: 34,
              height: 34,
              display: 'grid',
              placeItems: 'center',
              flex: '0 0 auto',
              borderRadius: 2,
              color: COLORS.blue,
              backgroundColor: alpha(COLORS.blue, 0.08)
            }}
          >
            {item.icon}
          </Box>

          <Box>
            <Typography
              sx={{
                color: COLORS.muted,
                fontSize: 11.5,
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: 0.45
              }}
            >
              {item.label}
            </Typography>

            <Typography
              sx={{
                mt: 0.25,
                color: COLORS.ink,
                fontSize: 13.5,
                fontWeight: 800,
                lineHeight: 1.4
              }}
            >
              {item.value}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

const UploadPanel = memo(
  React.forwardRef(function UploadPanel(
    {
      attachmentForm,
      availableDocOptions,
      selectedTypeMeta,
      editIdx,
      dragOver,
      reading,
      fileInputRef,
      onTypeChange,
      onFileChange,
      onDescriptionChange,
      onDrop,
      onDragOver,
      onDragLeave,
      onSave,
      onCancelEdit
    },
    ref
  ) {
    const selectedFile = attachmentForm.file;
    const descriptionWords = countWords(attachmentForm.fileDescription);
    const isEditing = editIdx > -1;

    return (
      <Paper
        ref={ref}
        elevation={0}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        sx={{
          p: {
            xs: 1.5,
            sm: 2
          },
          mb: 3,
          borderRadius: 3,
          border: `1px dashed ${dragOver ? COLORS.blue : alpha(COLORS.blue, 0.35)}`,
          backgroundColor: dragOver ? alpha(COLORS.blue, 0.065) : COLORS.surface,
          transition: 'border-color 160ms ease, background-color 160ms ease'
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          sx={{ mb: 1.75 }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography
              sx={{
                color: COLORS.navy,
                fontWeight: 900,
                fontSize: 16
              }}
            >
              {isEditing ? 'Edit Attachment' : 'Add Attachment'}
            </Typography>

            <Typography
              sx={{
                mt: 0.35,
                color: COLORS.muted,
                fontSize: 13.2,
                lineHeight: 1.55
              }}
            >
              Classify the document, attach the file, and add a short description where needed.
            </Typography>
          </Box>

          {isEditing && (
            <Chip
              size="small"
              color="warning"
              label="Editing existing document"
              sx={chipSx}
            />
          )}
        </Stack>

        <Grid container spacing={1.5}>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth size="small" required sx={controlSx}>
              <InputLabel id="attachment-type-label">Attachment Type</InputLabel>
              <Select
                labelId="attachment-type-label"
                label="Attachment Type"
                value={attachmentForm.attachmentType}
                onChange={onTypeChange}
              >
                {availableDocOptions.map((option) => (
                  <MenuItem key={option.type} value={option.type}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography>{formatEnumLabel(option.type)}</Typography>
                      {option.mandatory && (
                        <Chip size="small" color="warning" label="Required" />
                      )}
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedTypeMeta?.example && (
              <Typography
                sx={{
                  mt: 0.75,
                  color: COLORS.muted,
                  fontSize: 12.5,
                  lineHeight: 1.45
                }}
              >
                Example: {selectedTypeMeta.example}
              </Typography>
            )}
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack spacing={1}>
              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept={ACCEPTED}
                onChange={onFileChange}
              />

              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUploadOutlinedIcon />}
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.click();
                  }
                }}
                sx={{
                  minHeight: 40,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 850,
                  justifyContent: 'flex-start'
                }}
              >
                {selectedFile ? 'Change File' : isEditing ? 'Replace File Optional' : 'Upload File'}
              </Button>

              <Typography
                sx={{
                  color: COLORS.muted,
                  fontSize: 12.3,
                  lineHeight: 1.45
                }}
              >
                Max size: {MAX_MB} MB · Allowed: {ACCEPTED_EXTENSIONS.join(', ')}
              </Typography>

              {selectedFile && (
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    border: `1px solid ${COLORS.line}`,
                    backgroundColor: COLORS.softBlue
                  }}
                >
                  <Typography
                    sx={{
                      color: COLORS.ink,
                      fontSize: 12.8,
                      fontWeight: 800,
                      wordBreak: 'break-word'
                    }}
                  >
                    {selectedFile.name}
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.25,
                      color: COLORS.muted,
                      fontSize: 12
                    }}
                  >
                    {formatMB(selectedFile.size)}
                  </Typography>
                </Box>
              )}

              <Typography
                sx={{
                  color: COLORS.muted,
                  fontSize: 12.3,
                  fontStyle: 'italic'
                }}
              >
                You can also drag and drop a file inside this panel.
              </Typography>
            </Stack>
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              size="small"
              fullWidth
              multiline
              minRows={3}
              label="File Description"
              value={attachmentForm.fileDescription}
              onChange={onDescriptionChange}
              helperText={`${descriptionWords}/${MAX_DESC_WORDS} words${
                attachmentForm.attachmentType === 'OTHERS' ? ' · Required for OTHERS' : ''
              }`}
              FormHelperTextProps={{
                sx: {
                  textAlign: 'right'
                }
              }}
              sx={controlSx}
            />
          </Grid>
        </Grid>

        <Box
          sx={{
            mt: 2,
            pt: 1.5,
            borderTop: `1px solid ${COLORS.line}`,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 1,
            flexWrap: 'wrap'
          }}
        >
          {isEditing && (
            <Button
              variant="text"
              startIcon={<RestartAltRoundedIcon />}
              onClick={onCancelEdit}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 800
              }}
            >
              Cancel Edit
            </Button>
          )}

          <Button
            variant="contained"
            onClick={onSave}
            disabled={reading}
            startIcon={reading ? <CircularProgress size={18} color="inherit" /> : <AttachFileIcon />}
            sx={{
              minWidth: 166,
              minHeight: 42,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 900,
              backgroundColor: COLORS.blue,
              boxShadow: `0 10px 22px ${alpha(COLORS.blue, 0.18)}`,
              '&:hover': {
                backgroundColor: COLORS.navy
              }
            }}
          >
            {isEditing ? 'Update Attachment' : 'Add Attachment'}
          </Button>
        </Box>
      </Paper>
    );
  })
);

function EmptyAttachmentsState({ onAdd }) {
  return (
    <Paper
      elevation={0}
      sx={{
        py: 5,
        px: 2,
        mb: 2,
        borderRadius: 3,
        border: `1px dashed ${alpha(COLORS.blue, 0.4)}`,
        textAlign: 'center',
        color: COLORS.muted,
        backgroundColor: COLORS.surface
      }}
    >
      <Box
        sx={{
          width: 72,
          height: 72,
          mx: 'auto',
          mb: 1.5,
          display: 'grid',
          placeItems: 'center',
          borderRadius: '50%',
          color: COLORS.blue,
          backgroundColor: alpha(COLORS.blue, 0.08)
        }}
      >
        <FolderOutlinedIcon sx={{ fontSize: 38 }} />
      </Box>

      <Typography
        sx={{
          color: COLORS.navy,
          fontWeight: 900,
          fontSize: 16
        }}
      >
        No attachments yet
      </Typography>

      <Typography
        sx={{
          mt: 0.5,
          mb: 2,
          color: COLORS.muted,
          fontSize: 13.5
        }}
      >
        Attach the required supporting document before continuing.
      </Typography>

      <Button
        variant="contained"
        startIcon={<AddCircleOutlineRoundedIcon />}
        onClick={onAdd}
        sx={{
          borderRadius: 2,
          textTransform: 'none',
          fontWeight: 850,
          backgroundColor: COLORS.blue,
          '&:hover': {
            backgroundColor: COLORS.navy
          }
        }}
      >
        Add Attachment
      </Button>
    </Paper>
  );
}

const AttachmentsTable = memo(function AttachmentsTable({
  attachments,
  onPreview,
  onDownload,
  onCopy,
  onEdit,
  onDelete
}) {
  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{
        borderRadius: 2.5,
        borderColor: COLORS.line,
        overflow: 'hidden'
      }}
    >
      <Table size="small" stickyHeader aria-label="Attached documents table">
        <TableHead>
          <TableRow
            sx={{
              '& th': {
                backgroundColor: COLORS.softBlue,
                color: COLORS.navy,
                fontWeight: 900,
                borderBottom: `1px solid ${COLORS.line}`,
                whiteSpace: 'nowrap'
              }
            }}
          >
            <TableCell sx={{ width: 48 }}>#</TableCell>
            <TableCell sx={{ minWidth: 240 }}>File</TableCell>
            <TableCell sx={{ minWidth: 220 }}>Type</TableCell>
            <TableCell sx={{ minWidth: 240 }}>Description</TableCell>
            <TableCell align="center" sx={{ width: 250 }}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {attachments.map((record, index) => {
            const extension = String(record?.fileType || getFileExtension(record?.fileName)).toLowerCase();
            const visual = getFileVisual(extension);
            const previewable = isPreviewable(extension);

            return (
              <TableRow
                key={`${record?.attachmentType || 'type'}-${record?.fileName || 'file'}-${index}`}
                hover
                sx={{
                  backgroundColor: index % 2 === 0 ? COLORS.surface : alpha(COLORS.blue, 0.025),
                  '&:hover': {
                    backgroundColor: alpha(COLORS.blue, 0.07)
                  }
                }}
              >
                <TableCell>{index + 1}</TableCell>

                <TableCell>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        display: 'grid',
                        placeItems: 'center',
                        flex: '0 0 auto',
                        borderRadius: 2,
                        color: visual.color,
                        backgroundColor: alpha(visual.color, 0.08)
                      }}
                    >
                      {visual.icon}
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          color: COLORS.ink,
                          fontWeight: 850,
                          fontSize: 13.5,
                          wordBreak: 'break-word'
                        }}
                      >
                        {record?.fileName || '—'}
                      </Typography>

                      <Typography
                        sx={{
                          mt: 0.25,
                          color: COLORS.muted,
                          fontSize: 12
                        }}
                      >
                        {visual.family} · .{extension || 'file'}
                      </Typography>
                    </Box>
                  </Stack>
                </TableCell>

                <TableCell>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={formatEnumLabel(record?.attachmentType)}
                    sx={{
                      borderRadius: 1.5,
                      fontWeight: 800,
                      borderColor: COLORS.line
                    }}
                  />
                </TableCell>

                <TableCell>
                  <Typography
                    sx={{
                      color: COLORS.ink,
                      fontSize: 13.2,
                      lineHeight: 1.5
                    }}
                  >
                    {record?.fileDescription || '—'}
                  </Typography>
                </TableCell>

                <TableCell align="center">
                  <Stack direction="row" spacing={0.25} justifyContent="center">
                    <Tooltip title={previewable ? 'Preview' : 'Preview not available for this file type'}>
                      <span>
                        <IconButton
                          onClick={() => onPreview(index)}
                          size="small"
                          disabled={!previewable}
                          aria-label={`Preview ${record?.fileName || 'attachment'}`}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>

                    <Tooltip title="Download">
                      <IconButton
                        onClick={() => onDownload(record)}
                        size="small"
                        aria-label={`Download ${record?.fileName || 'attachment'}`}
                      >
                        <DownloadIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Copy file name">
                      <IconButton
                        onClick={() => onCopy(record?.fileName, 'File name')}
                        size="small"
                        aria-label={`Copy ${record?.fileName || 'file name'}`}
                      >
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Edit">
                      <IconButton
                        onClick={() => onEdit(index)}
                        size="small"
                        aria-label={`Edit ${record?.fileName || 'attachment'}`}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete">
                      <IconButton
                        color="error"
                        onClick={() => onDelete(index)}
                        size="small"
                        aria-label={`Delete ${record?.fileName || 'attachment'}`}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
});

function DeleteConfirmDialog({ open, onClose, onConfirm }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="delete-confirm-title"
      TransitionComponent={SlideUpTransition}
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: `1px solid ${alpha(COLORS.danger, 0.18)}`,
          overflow: 'hidden'
        }
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 2,
          backgroundColor: alpha(COLORS.danger, 0.075),
          borderBottom: `1px solid ${alpha(COLORS.danger, 0.18)}`
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              color: COLORS.danger,
              backgroundColor: COLORS.surface
            }}
          >
            <WarningAmberRoundedIcon />
          </Box>

          <DialogTitle
            id="delete-confirm-title"
            sx={{
              p: 0,
              color: COLORS.navy,
              fontWeight: 900,
              fontSize: 18
            }}
          >
            Confirm Delete
          </DialogTitle>
        </Stack>
      </Box>

      <DialogContent dividers>
        <DialogContentText
          sx={{
            color: COLORS.ink,
            fontSize: 14,
            lineHeight: 1.65
          }}
        >
          Are you sure you want to delete this attachment? This action cannot be undone.
        </DialogContentText>
      </DialogContent>

      <DialogActions
        sx={{
          px: 2,
          py: 1.5,
          backgroundColor: COLORS.softBlue
        }}
      >
        <Button onClick={onClose} sx={utilityButtonSx}>
          Cancel
        </Button>

        <Button
          variant="contained"
          color="error"
          onClick={onConfirm}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 900
          }}
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function InfoDialog({ open, fullScreen, onClose, docOptions, mandatoryDocType }) {
  const mandatoryByMode = [
    { mode: 'Rail', doc: 'RAILWAY_CONSIGNMENT_NOTE' },
    { mode: 'Air', doc: 'AIRWAY_BILL' },
    { mode: 'Road', doc: 'ROAD_CONSIGNMENT_NOTE' },
    { mode: 'Sea', doc: 'BILL_OF_LADING' }
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
      TransitionComponent={SlideUpTransition}
      PaperProps={{
        sx: {
          borderRadius: {
            xs: 0,
            sm: 3
          },
          overflow: 'hidden',
          border: {
            xs: 'none',
            sm: `1px solid ${COLORS.line}`
          }
        }
      }}
    >
      <Box
        sx={{
          px: {
            xs: 2.25,
            sm: 3
          },
          py: 2.25,
          backgroundColor: COLORS.navy,
          color: '#FFFFFF'
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 38,
              height: 38,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              color: COLORS.navy,
              backgroundColor: COLORS.gold
            }}
          >
            <InfoOutlinedIcon />
          </Box>

          <DialogTitle
            sx={{
              p: 0,
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: {
                xs: 18,
                sm: 20
              }
            }}
          >
            Attachments Guidance
          </DialogTitle>

          <Box sx={{ flex: 1 }} />

          <IconButton onClick={onClose} sx={{ color: '#FFFFFF' }} aria-label="Close guidance">
            <CloseIcon />
          </IconButton>
        </Stack>

        <Box
          sx={{
            mt: 1.5,
            width: 88,
            height: 4,
            borderRadius: 999,
            backgroundColor: COLORS.gold
          }}
        />
      </Box>

      <DialogContent
        dividers
        sx={{
          p: {
            xs: 2,
            sm: 2.5
          }
        }}
      >
        <Alert
          severity="info"
          icon={<RuleOutlinedIcon />}
          sx={{
            mb: 2,
            borderRadius: 2.5,
            backgroundColor: alpha(COLORS.blue, 0.06),
            border: `1px solid ${alpha(COLORS.blue, 0.16)}`
          }}
        >
          Attachments are classified by purpose, mode of importation, document type, and file format.
          Upload only clear and relevant supporting documents.
        </Alert>

        <Grid container spacing={2}>
          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2.5,
                border: `1px solid ${COLORS.line}`,
                backgroundColor: COLORS.surface
              }}
            >
              <Typography
                sx={{
                  color: COLORS.navy,
                  fontWeight: 900,
                  mb: 1
                }}
              >
                File Rules
              </Typography>

              <Stack spacing={1}>
                <GuidanceRow
                  text={`Maximum file size is ${MAX_MB} MB.`}
                  strong
                />
                <GuidanceRow
                  text={`Supported formats: ${ACCEPTED_EXTENSIONS.join(', ')}.`}
                />
                <GuidanceRow
                  text={`Description is limited to ${MAX_DESC_WORDS} words.`}
                />
                <GuidanceRow
                  text="OTHERS requires a short description."
                />
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={7}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2.5,
                border: `1px solid ${COLORS.line}`,
                backgroundColor: COLORS.surface
              }}
            >
              <Typography
                sx={{
                  color: COLORS.navy,
                  fontWeight: 900,
                  mb: 1
                }}
              >
                Mandatory Document by Mode of Importation
              </Typography>

              <Stack spacing={1}>
                {mandatoryByMode.map(({ mode, doc }) => (
                  <GuidanceRow
                    key={mode}
                    text={`For ${mode} imports attach: ${formatEnumLabel(doc)}.`}
                    active={mandatoryDocType === doc}
                  />
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2.5,
                border: `1px solid ${COLORS.line}`,
                backgroundColor: COLORS.surface
              }}
            >
              <Typography
                sx={{
                  color: COLORS.navy,
                  fontWeight: 900,
                  mb: 1
                }}
              >
                Available Document Types
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1
                }}
              >
                {docOptions.map((option) => (
                  <Tooltip key={option.type} title={option.example || ''}>
                    <Chip
                      label={formatEnumLabel(option.type)}
                      color={option.mandatory ? 'warning' : 'default'}
                      variant={option.mandatory ? 'filled' : 'outlined'}
                      sx={{
                        borderRadius: 2,
                        fontWeight: 800
                      }}
                    />
                  </Tooltip>
                ))}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          px: {
            xs: 2,
            sm: 2.5
          },
          py: 1.5,
          backgroundColor: COLORS.softBlue,
          borderTop: `1px solid ${COLORS.line}`
        }}
      >
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 900,
            backgroundColor: COLORS.blue,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: COLORS.navy,
              boxShadow: 'none'
            }
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function GuidanceRow({ text, strong = false, active = false }) {
  return (
    <Stack direction="row" spacing={1} alignItems="flex-start">
      <DoneAllIcon
        sx={{
          mt: 0.15,
          fontSize: 18,
          color: active ? COLORS.warning : COLORS.success
        }}
      />

      <Typography
        sx={{
          color: strong ? COLORS.danger : COLORS.ink,
          fontSize: 13.5,
          lineHeight: 1.55,
          fontWeight: strong || active ? 800 : 600
        }}
      >
        {text}
      </Typography>
    </Stack>
  );
}

function PreviewDialog({ open, fullScreen, attachment, onClose, onDownload }) {
  const [objectUrl, setObjectUrl] = useState('');

  const extension = String(attachment?.fileType || getFileExtension(attachment?.fileName)).toLowerCase();
  const isImage = ['jpg', 'jpeg', 'png'].includes(extension);
  const isPdf = extension === 'pdf';

  useEffect(() => {
    if (!open || !attachment?.fileContent) {
      setObjectUrl('');
      return undefined;
    }

    const mime = getMimeFromExt(extension);
    const blob = base64ToBlob(attachment.fileContent, mime);
    const url = URL.createObjectURL(blob);

    setObjectUrl(url);

    return () => {
      URL.revokeObjectURL(url);
      setObjectUrl('');
    };
  }, [open, attachment?.fileContent, extension]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="md"
      TransitionComponent={SlideUpTransition}
      PaperProps={{
        sx: {
          borderRadius: {
            xs: 0,
            sm: 3
          },
          overflow: 'hidden'
        }
      }}
    >
      <Box
        sx={{
          px: {
            xs: 2,
            sm: 2.5
          },
          py: 1.75,
          backgroundColor: COLORS.navy,
          color: '#FFFFFF'
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <ImageIcon />

          <DialogTitle
            sx={{
              p: 0,
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: {
                xs: 17,
                sm: 19
              },
              wordBreak: 'break-word'
            }}
          >
            Preview {attachment?.fileName ? `· ${attachment.fileName}` : ''}
          </DialogTitle>

          <Box sx={{ flex: 1 }} />

          {attachment && (
            <Button
              size="small"
              startIcon={<DownloadIcon />}
              onClick={() => onDownload(attachment)}
              sx={{
                color: '#FFFFFF',
                borderColor: alpha('#FFFFFF', 0.45),
                textTransform: 'none',
                fontWeight: 800
              }}
              variant="outlined"
            >
              Download
            </Button>
          )}

          <IconButton onClick={onClose} sx={{ color: '#FFFFFF' }} aria-label="Close preview">
            <CloseIcon />
          </IconButton>
        </Stack>
      </Box>

      <DialogContent
        dividers
        sx={{
          p: {
            xs: 1.5,
            sm: 2
          },
          backgroundColor: COLORS.softBlue
        }}
      >
        {attachment && objectUrl ? (
          isImage ? (
            <Box sx={{ display: 'grid', placeItems: 'center' }}>
              <img
                src={objectUrl}
                alt={attachment.fileName || 'Attachment preview'}
                style={{
                  maxWidth: '100%',
                  maxHeight: '75vh',
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF'
                }}
              />
            </Box>
          ) : isPdf ? (
            <iframe
              title={attachment.fileName || 'PDF preview'}
              src={objectUrl}
              style={{
                width: '100%',
                height: fullScreen ? '82vh' : '75vh',
                border: 0,
                borderRadius: 10,
                backgroundColor: '#FFFFFF'
              }}
            />
          ) : (
            <Alert severity="info">
              Preview is not available for this file type. Use Download to view it locally.
            </Alert>
          )
        ) : (
          <Alert severity="warning">No preview file selected.</Alert>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          px: 2,
          py: 1.5,
          backgroundColor: COLORS.surface
        }}
      >
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 900,
            backgroundColor: COLORS.blue,
            '&:hover': {
              backgroundColor: COLORS.navy
            }
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

const chipSx = {
  borderRadius: 2,
  fontWeight: 850
};

const utilityButtonSx = {
  borderRadius: 2,
  textTransform: 'none',
  fontWeight: 850
};

const footerButtonSx = {
  borderRadius: 2,
  textTransform: 'none',
  fontWeight: 850
};

const controlSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    backgroundColor: '#FFFFFF'
  }
};

export default memo(AttachmentsStep);
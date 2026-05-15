// src/modules/applications/pages/transaction-bulk/TransactionBulkUpload.jsx
import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  Alert,
  AppBar,
  Badge,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Slide,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme
} from '@mui/material';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SaveIcon from '@mui/icons-material/Save';
import NumbersIcon from '@mui/icons-material/Numbers';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import SummarizeOutlinedIcon from '@mui/icons-material/SummarizeOutlined';
import RuleOutlinedIcon from '@mui/icons-material/RuleOutlined';

import ApplicationsApis, { getMeasureUnits } from 'modules/applications/apis/ApplicationsApis';

const TAX_OPTIONS = Object.freeze(['VAT', 'EXCISE_DUTY']);

const CURRENCY_OPTIONS = Object.freeze([
  { value: 'UGX', label: 'UGX' },
  { value: 'TZS', label: 'TZS' },
  { value: 'USD', label: 'USD' }
]);

const CURRENCY_SET = new Set(CURRENCY_OPTIONS.map((item) => item.value));
const TAX_SET = new Set(TAX_OPTIONS);

const BULK_CACHE_KEY = 'lsft-bulk-items';
const EIGHT_DIGIT = /^\d{8}$/;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_PREVIEW_ROWS = 5000;
const VALIDATION_CONCURRENCY = 4;

const TEMPLATE_HEADERS = Object.freeze([
  'EFRIS code',
  'Is it a Service?(Yes/No)',
  'Unit of measure',
  'Quantity',
  'Unit Price',
  'Base Amount',
  'Currency',
  'Tax Type',
  'Taxpayer transaction Description'
]);

const TEMPLATE_SAMPLE = Object.freeze([
  '12345678',
  'No',
  'piece',
  '1',
  '1000',
  '1000',
  'UGX',
  'VAT',
  'Sample item'
]);

const DialogTransition = forwardRef(function DialogTransition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const normalizeHeader = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const normalizeToken = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const sanitizeEfrisCode = (value) => String(value || '').replace(/\D/g, '').slice(0, 8);

const normalizeDecimalInput = (value) => {
  const raw = String(value || '').replace(/,/g, '').replace(/[^\d.]/g, '');
  const parts = raw.split('.');

  if (parts.length <= 1) {
    return parts[0] || '';
  }

  return `${parts[0]}.${parts.slice(1).join('')}`;
};

const isNonNegativeNumberText = (value) => {
  if (value === null || value === undefined || String(value).trim() === '') return false;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0;
};

const toNumber = (value) => {
  const n = Number(String(value || '').replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
};

const formatNumber = (value) => Number(toNumber(value)).toLocaleString('en-US');

const csvEscape = (value) => {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

const parseCsvRows = (text) => {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  const source = String(text || '').replace(/^\uFEFF/, '');

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    const next = source[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') i += 1;
      row.push(cell.trim());
      if (row.some((value) => String(value).trim() !== '')) rows.push(row);
      row = [];
      cell = '';
      continue;
    }

    cell += char;
  }

  row.push(cell.trim());
  if (row.some((value) => String(value).trim() !== '')) rows.push(row);

  return rows;
};

const findHeaderIndex = (headerMap, aliases) => {
  for (const alias of aliases) {
    const index = headerMap.get(normalizeHeader(alias));
    if (index !== undefined) return index;
  }
  return -1;
};

const valueAt = (row, index) => (index >= 0 ? String(row[index] ?? '').trim() : '');

const normalizeProductType = (value) => {
  const text = String(value || '').trim().toLowerCase();
  return ['yes', 'y', 'service', 'services', 'true'].includes(text) ? 'SERVICES' : 'GOODS';
};

const normalizeCurrency = (value) => {
  const currency = String(value || '').trim().toUpperCase();
  return CURRENCY_SET.has(currency) ? currency : '';
};

const normalizeTaxType = (value) => {
  const taxType = String(value || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  return TAX_SET.has(taxType) ? taxType : '';
};

const createRowFromCsv = (row, indexes, rowNumber) => {
  const quantity = normalizeDecimalInput(valueAt(row, indexes.quantity));
  const unitPrice = normalizeDecimalInput(valueAt(row, indexes.unitPrice));
  const explicitAmount = normalizeDecimalInput(valueAt(row, indexes.amount));
  const computedAmount = toNumber(quantity) * toNumber(unitPrice);
  const amount = explicitAmount || (computedAmount ? String(computedAmount) : '');
  const uomFromCsv = valueAt(row, indexes.measureUnit);

  return {
    id: `bulk-${Date.now()}-${rowNumber}-${Math.random().toString(36).slice(2)}`,
    sourceRowNumber: rowNumber,
    efrisCode: sanitizeEfrisCode(valueAt(row, indexes.efrisCode)),
    productType: normalizeProductType(valueAt(row, indexes.productType)),
    measureUnit: '',
    measureUnitLabelCandidate: uomFromCsv,
    measureUnitLabel: '',
    quantity,
    unitPrice,
    amount,
    currency: normalizeCurrency(valueAt(row, indexes.currency)),
    description: valueAt(row, indexes.description),
    taxType: normalizeTaxType(valueAt(row, indexes.taxType)),
    efrisValid: null,
    hsDesc: '',
    efrisLoading: false
  };
};

const parseCsv = (text) => {
  const table = parseCsvRows(text);
  if (!table.length) return [];

  const headers = table[0].map(normalizeHeader);
  const headerMap = new Map(headers.map((header, index) => [header, index]));

  const indexes = {
    efrisCode: findHeaderIndex(headerMap, ['EFRIS code', 'EFRIS Code', 'efrisCode']),
    productType: findHeaderIndex(headerMap, [
      'Is it a Service?(Yes/No)',
      'Is it a Service',
      'Service',
      'Product Type'
    ]),
    measureUnit: findHeaderIndex(headerMap, ['Unit of measure', 'UoM', 'Measure Unit']),
    quantity: findHeaderIndex(headerMap, ['Quantity', 'Qty']),
    unitPrice: findHeaderIndex(headerMap, ['Unit Price', 'Price']),
    amount: findHeaderIndex(headerMap, ['Base Amount', 'Amount', 'Tax Inclusive Amount']),
    currency: findHeaderIndex(headerMap, ['Currency']),
    taxType: findHeaderIndex(headerMap, ['Tax Type', 'Benefit', 'Benefits']),
    description: findHeaderIndex(headerMap, [
      'Taxpayer transaction Description',
      'Taxpayer Transaction Description',
      'Description'
    ])
  };

  const requiredHeaders = [
    ['EFRIS code', indexes.efrisCode],
    ['Unit of measure', indexes.measureUnit],
    ['Quantity', indexes.quantity],
    ['Unit Price', indexes.unitPrice],
    ['Base Amount', indexes.amount],
    ['Currency', indexes.currency],
    ['Tax Type', indexes.taxType]
  ];

  const missingHeaders = requiredHeaders
    .filter(([, index]) => index < 0)
    .map(([label]) => label);

  if (missingHeaders.length) {
    throw new Error(`CSV template is missing required column(s): ${missingHeaders.join(', ')}`);
  }

  return table
    .slice(1, MAX_PREVIEW_ROWS + 1)
    .filter((csvRow) => csvRow.some((cell) => String(cell || '').trim()))
    .map((csvRow, index) => createRowFromCsv(csvRow, indexes, index + 2));
};

const normalizeMeasureUnits = (payload) => {
  if (!Array.isArray(payload)) return [];

  return payload
    .map((unit) => {
      const value = String(unit?.value ?? unit?.typeCode ?? unit?.code ?? '').trim();
      const description = String(unit?.description ?? unit?.label ?? value).trim();
      return value ? { value, description } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.description.localeCompare(b.description));
};

const getRowIssues = (row) => {
  const issues = [];

  if (!EIGHT_DIGIT.test(row.efrisCode || '')) {
    issues.push('EFRIS code must be exactly 8 digits');
  } else if (row.efrisLoading) {
    issues.push('EFRIS code validation is still running');
  } else if (row.efrisValid !== true) {
    issues.push('EFRIS code must be validated');
  }

  if (!row.measureUnit) issues.push('Unit of measure is required');
  if (!row.currency) issues.push('Currency is required');
  if (!isNonNegativeNumberText(row.quantity)) issues.push('Quantity must be a non-negative number');
  if (!isNonNegativeNumberText(row.unitPrice)) issues.push('Unit price must be a non-negative number');
  if (!isNonNegativeNumberText(row.amount)) issues.push('Base amount must be a non-negative number');
  if (!row.taxType) issues.push('Tax type is required');

  return issues;
};

const isRowInvalid = (row) => getRowIssues(row).length > 0;

const calculateTotalsByCurrency = (rows) => {
  const totals = new Map();

  rows.forEach((row) => {
    const currency = row.currency || '—';
    const amount = isNonNegativeNumberText(row.amount)
      ? toNumber(row.amount)
      : toNumber(row.unitPrice) * toNumber(row.quantity);

    totals.set(currency, (totals.get(currency) || 0) + amount);
  });

  return [...totals.entries()].map(([currency, total]) => ({ currency, total }));
};

const copyTextToClipboard = async (text) => {
  if (!navigator?.clipboard?.writeText) {
    throw new Error('Clipboard API is not available');
  }

  await navigator.clipboard.writeText(text);
};

const downloadCsvTemplate = () => {
  const rows = [TEMPLATE_HEADERS, TEMPLATE_SAMPLE];
  const csv = `\uFEFF${rows.map((row) => row.map(csvEscape).join(',')).join('\n')}\n`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = 'EACOP_LocalSupplies_Bulk_Template.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

function StatusChip({ invalidCount, rowsLength }) {
  if (!rowsLength) {
    return <Chip size="small" variant="outlined" label="No rows" />;
  }

  return (
    <Badge
      color={invalidCount ? 'error' : 'success'}
      badgeContent={invalidCount}
      sx={{ '& .MuiBadge-badge': { right: -6 } }}
    >
      <Chip
        size="small"
        label={invalidCount ? `Invalid: ${invalidCount}` : 'All valid'}
        color={invalidCount ? 'error' : 'success'}
        variant="outlined"
      />
    </Badge>
  );
}

const InfoListItem = memo(function InfoListItem({ icon, children }) {
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1.25 }}>
      <Box sx={{ mt: '2px', display: 'inline-flex' }}>{icon}</Box>
      <Typography component="span" variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
        {children}
      </Typography>
    </Box>
  );
});

function BulkInfoDialog({ open, onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={fullScreen}
      TransitionComponent={DialogTransition}
      aria-labelledby="bulk-upload-info-title"
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          border: { xs: 'none', sm: `1px solid ${alpha(theme.palette.primary.main, 0.16)}` },
          overflow: 'hidden'
        }
      }}
    >
      <DialogTitle
        id="bulk-upload-info-title"
        sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 900, pb: 1.25 }}
      >
        <InfoOutlinedIcon color="primary" />
        Bulk Upload Instructions
      </DialogTitle>

      <Box sx={{ height: 3, bgcolor: 'primary.main' }} />

      <DialogContent dividers>
        <Box component="ul" sx={{ pl: 0, m: 0, listStyle: 'none' }}>
          <InfoListItem icon={<DownloadIcon color="primary" fontSize="small" />}>
            Download the CSV template and keep the header names unchanged. This protects the import mapping.
          </InfoListItem>
          <InfoListItem icon={<NumbersIcon color="info" fontSize="small" />}>
            Each transaction row requires an <strong>8-digit EFRIS code</strong>. The system validates it before submission.
          </InfoListItem>
          <InfoListItem icon={<Inventory2OutlinedIcon color="action" fontSize="small" />}>
            Unit of measure can be typed as a label in the CSV. The editor attempts to match it to the configured code.
          </InfoListItem>
          <InfoListItem icon={<LocalOfferIcon color="success" fontSize="small" />}>
            Select exactly one tax type per item: <strong>VAT</strong> or <strong>EXCISE_DUTY</strong>.
          </InfoListItem>
          <InfoListItem icon={<RuleOutlinedIcon color="warning" fontSize="small" />}>
            Amounts should be tax-inclusive and must be reviewed before saving into the transaction step.
          </InfoListItem>
          <InfoListItem icon={<CheckCircleOutlineIcon color="success" fontSize="small" />}>
            Submit only when all rows show as valid. You can also paste CSV data directly using Ctrl/Cmd + V.
          </InfoListItem>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button variant="contained" onClick={onClose} fullWidth={fullScreen} sx={{ fontWeight: 800 }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ConfirmSubmitDialog({ open, rowsLength, totalsByCurrency, onClose, onConfirm }) {
  const theme = useTheme();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      TransitionComponent={DialogTransition}
      aria-labelledby="confirm-bulk-submit-title"
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.16)}`,
          overflow: 'hidden'
        }
      }}
    >
      <DialogTitle
        id="confirm-bulk-submit-title"
        sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 900, pb: 1.25 }}
      >
        <CheckCircleOutlineIcon color="success" />
        Confirm Submission
      </DialogTitle>

      <DialogContent dividers>
        <DialogContentText component="div">
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
            You are about to save <strong>{rowsLength}</strong> transaction record{rowsLength === 1 ? '' : 's'} into this application.
          </Typography>

          {!!totalsByCurrency.length && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
              {totalsByCurrency.map(({ currency, total }) => (
                <Chip
                  key={currency}
                  size="small"
                  variant="outlined"
                  label={`${currency}: ${Number(total).toLocaleString()}`}
                />
              ))}
            </Stack>
          )}

          <Alert severity="info" sx={{ mt: 2 }}>
            Confirm that quantities, tax type, currency, and amounts are correct before saving.
          </Alert>
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button onClick={onClose} color="inherit" startIcon={<CloseIcon />}>
          Cancel
        </Button>
        <Button variant="contained" onClick={onConfirm} startIcon={<SaveIcon />} sx={{ fontWeight: 800 }}>
          Yes, Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function BulkEditorDialog({ open, onClose, rows, setRows, onApply, showAlert }) {
  const theme = useTheme();
  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [validatingAll, setValidatingAll] = useState(false);
  const [validationProgress, setValidationProgress] = useState(0);
  const controllersRef = useRef(new Map());
  const efrisCacheRef = useRef(new Map());
  const validationRunRef = useRef(0);

  const unitByValue = useMemo(() => {
    const map = new Map();
    units.forEach((unit) => map.set(unit.value, unit.description));
    return map;
  }, [units]);

  const unitByDesc = useMemo(() => {
    const map = new Map();
    units.forEach((unit) => {
      map.set(normalizeToken(unit.description), unit.value);
      map.set(normalizeToken(unit.value), unit.value);
    });
    return map;
  }, [units]);

  const totalsByCurrency = useMemo(() => calculateTotalsByCurrency(rows), [rows]);

  const invalidCount = useMemo(() => rows.filter(isRowInvalid).length, [rows]);
  const allValid = rows.length > 0 && invalidCount === 0;

  const setRowPatch = useCallback(
    (index, patch, guardCode) => {
      setRows((previous) => {
        if (!previous[index]) return previous;
        if (guardCode && previous[index].efrisCode !== guardCode) return previous;

        const next = [...previous];
        next[index] = { ...next[index], ...patch };
        return next;
      });
    },
    [setRows]
  );

  const validateRow = useCallback(
    async (index, code) => {
      const sanitized = sanitizeEfrisCode(code);

      if (!EIGHT_DIGIT.test(sanitized)) {
        setRowPatch(index, {
          efrisCode: sanitized,
          efrisValid: false,
          hsDesc: '',
          efrisLoading: false
        });
        return false;
      }

      const cached = efrisCacheRef.current.get(sanitized);
      if (cached) {
        setRowPatch(
          index,
          {
            efrisCode: sanitized,
            efrisValid: cached.valid,
            hsDesc: cached.description,
            efrisLoading: false
          },
          sanitized
        );
        return cached.valid;
      }

      const previousController = controllersRef.current.get(index);
      previousController?.abort?.();

      const controller = new AbortController();
      controllersRef.current.set(index, controller);

      setRowPatch(index, { efrisCode: sanitized, efrisLoading: true, efrisValid: null, hsDesc: '' });

      try {
        const data = await ApplicationsApis.getEfrisCodeDesc(sanitized, controller.signal);
        const description = String(
          data?.commodityCategoryName ??
            data?.description ??
            data?.commodityDescription ??
            data?.name ??
            ''
        ).trim();

        const result = {
          valid: Boolean(description),
          description
        };

        efrisCacheRef.current.set(sanitized, result);

        setRowPatch(
          index,
          {
            efrisValid: result.valid,
            hsDesc: result.description,
            efrisLoading: false
          },
          sanitized
        );

        return result.valid;
      } catch (error) {
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
          return false;
        }

        setRowPatch(index, { efrisValid: false, hsDesc: '', efrisLoading: false }, sanitized);
        return false;
      } finally {
        controllersRef.current.delete(index);
      }
    },
    [setRowPatch]
  );

  const validateAll = useCallback(
    async (targetRows = rows) => {
      if (!targetRows.length) return;

      const runId = validationRunRef.current + 1;
      validationRunRef.current = runId;
      setValidatingAll(true);
      setValidationProgress(0);

      const targets = targetRows.map((row, index) => ({ index, code: row.efrisCode }));
      let cursor = 0;
      let completed = 0;

      const worker = async () => {
        while (cursor < targets.length && validationRunRef.current === runId) {
          const current = targets[cursor];
          cursor += 1;
          // eslint-disable-next-line no-await-in-loop
          await validateRow(current.index, current.code);
          completed += 1;
          setValidationProgress(Math.round((completed / targets.length) * 100));
        }
      };

      await Promise.all(
        Array.from({ length: Math.min(VALIDATION_CONCURRENCY, targets.length) }, () => worker())
      );

      if (validationRunRef.current === runId) {
        setValidatingAll(false);
      }
    },
    [rows, validateRow]
  );

  useEffect(() => {
    if (!open) return undefined;

    const controller = new AbortController();

    const loadUnits = async () => {
      setLoadingUnits(true);
      try {
        const data = await getMeasureUnits(controller.signal);
        setUnits(normalizeMeasureUnits(data));
      } catch (error) {
        if (error?.name !== 'CanceledError' && error?.code !== 'ERR_CANCELED') {
          showAlert?.('Failed to load Units of Measure. You can retry by reopening the editor.', 'error');
        }
      } finally {
        setLoadingUnits(false);
      }
    };

    loadUnits();

    return () => controller.abort();
  }, [open, showAlert]);

  useEffect(() => {
    if (!open || !units.length) return;

    setRows((previous) =>
      previous.map((row) => {
        if (row.measureUnit) return row;

        const matchedValue = unitByDesc.get(normalizeToken(row.measureUnitLabelCandidate));
        if (!matchedValue) return row;

        return {
          ...row,
          measureUnit: matchedValue,
          measureUnitLabel: unitByValue.get(matchedValue) || matchedValue
        };
      })
    );
  }, [open, setRows, unitByDesc, unitByValue, units.length]);

  useEffect(() => {
    if (open && rows.length) {
      validateAll(rows);
    }
    // Validate only when the dialog is opened. Row edits validate individually.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    return () => {
      controllersRef.current.forEach((controller) => controller.abort?.());
      controllersRef.current.clear();
    };
  }, []);

  const updateRow = useCallback(
    (index, field, value) => {
      setRows((previous) => {
        const next = [...previous];
        const current = { ...next[index] };

        if (!current) return previous;

        if (field === 'efrisCode') {
          const sanitized = sanitizeEfrisCode(value);
          next[index] = {
            ...current,
            efrisCode: sanitized,
            efrisValid: null,
            hsDesc: '',
            efrisLoading: false
          };
          return next;
        }

        if (['quantity', 'unitPrice', 'amount'].includes(field)) {
          current[field] = normalizeDecimalInput(value);
          if ((field === 'quantity' || field === 'unitPrice') && current.amount === '') {
            const computed = toNumber(current.quantity) * toNumber(current.unitPrice);
            current.amount = computed ? String(computed) : '';
          }
          next[index] = current;
          return next;
        }

        if (field === 'measureUnit') {
          current.measureUnit = value;
          current.measureUnitLabel = unitByValue.get(value) || '';
          next[index] = current;
          return next;
        }

        current[field] = value;
        next[index] = current;
        return next;
      });

      if (field === 'efrisCode') {
        const sanitized = sanitizeEfrisCode(value);
        if (sanitized.length === 8) {
          validateRow(index, sanitized);
        }
      }
    },
    [setRows, unitByValue, validateRow]
  );

  const deleteRow = useCallback(
    (index) => {
      controllersRef.current.get(index)?.abort?.();
      controllersRef.current.delete(index);
      setRows((previous) => previous.filter((_, currentIndex) => currentIndex !== index));
    },
    [setRows]
  );

  const handleCopyTotals = useCallback(async () => {
    try {
      const text = totalsByCurrency
        .map(({ currency, total }) => `${currency}: ${Number(total).toLocaleString()}`)
        .join('\n');
      await copyTextToClipboard(text || 'No totals');
      showAlert?.('Totals copied.', 'info');
    } catch {
      showAlert?.('Copy failed. Clipboard access is unavailable.', 'error');
    }
  }, [showAlert, totalsByCurrency]);

  return (
    <Dialog open={open} onClose={onClose} fullScreen TransitionComponent={DialogTransition}>
      <AppBar
        position="sticky"
        color="default"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          borderBottom: `1px solid ${theme.palette.divider}`
        }}
      >
        <Toolbar sx={{ gap: 1, flexWrap: 'wrap', py: { xs: 1, sm: 0.75 } }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              bgcolor: alpha(theme.palette.primary.main, 0.09),
              color: 'primary.main'
            }}
          >
            <UploadFileIcon fontSize="small" />
          </Box>

          <Box>
            <Typography variant="h6" fontWeight={900} color="text.primary" sx={{ lineHeight: 1.1 }}>
              Bulk Transaction Editor
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Validate EFRIS, classify items, and review values before saving.
            </Typography>
          </Box>

          <Box sx={{ flex: 1 }} />

          <StatusChip invalidCount={invalidCount} rowsLength={rows.length} />

          <Tooltip title="Re-validate all EFRIS codes">
            <span>
              <Button
                size="small"
                variant="outlined"
                startIcon={<CheckCircleOutlineIcon />}
                onClick={() => validateAll(rows)}
                disabled={!rows.length || validatingAll}
                sx={{ fontWeight: 800 }}
              >
                Validate All
              </Button>
            </span>
          </Tooltip>

          <Tooltip title="Copy totals to clipboard">
            <IconButton size="small" onClick={handleCopyTotals} aria-label="Copy totals">
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Divider flexItem orientation="vertical" sx={{ mx: 0.5, display: { xs: 'none', md: 'block' } }} />

          <Button onClick={onClose} startIcon={<CloseIcon />} color="inherit">
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={!allValid}
            onClick={onApply}
            sx={{ fontWeight: 900 }}
          >
            Apply & Close
          </Button>
        </Toolbar>

        {(loadingUnits || validatingAll) && (
          <Box sx={{ px: 2, pb: 1 }}>
            <LinearProgress variant={validatingAll ? 'determinate' : 'indeterminate'} value={validationProgress} />
            <Typography variant="caption" color="text.secondary">
              {loadingUnits ? 'Loading Units of Measure…' : `Validating EFRIS codes… ${validationProgress}%`}
            </Typography>
          </Box>
        )}
      </AppBar>

      <DialogContent sx={{ p: { xs: 1, md: 1.5 }, bgcolor: alpha(theme.palette.primary.main, 0.015) }}>
        <Alert
          severity="info"
          icon={<InfoOutlinedIcon />}
          sx={{ mb: 1.5, border: `1px solid ${alpha(theme.palette.info.main, 0.18)}` }}
        >
          Use the editor like a controlled staging area. Each row must have a valid EFRIS code, Unit of Measure,
          quantity, price/amount, currency, and one tax type.
        </Alert>

        <TableContainer
          component={Paper}
          variant="outlined"
          sx={{ maxHeight: 'calc(100vh - 238px)', borderRadius: 2.5 }}
        >
          <Table size="small" stickyHeader aria-label="Bulk transaction editor table">
            <TableHead>
              <TableRow>
                {[
                  '#',
                  'EFRIS code',
                  'HS Description',
                  'Service?',
                  'Unit of Measure',
                  'Quantity',
                  'Unit Price',
                  'Base Amount',
                  'Currency',
                  'Tax Type',
                  'Description',
                  'Actions'
                ].map((header) => (
                  <TableCell
                    key={header}
                    align="center"
                    sx={{
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      fontWeight: 900,
                      borderBottom: 0,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map((row, index) => {
                const issues = getRowIssues(row);
                const invalid = issues.length > 0;

                return (
                  <TableRow
                    key={row.id || index}
                    hover
                    sx={{
                      bgcolor: invalid ? alpha(theme.palette.error.main, 0.045) : 'background.paper'
                    }}
                  >
                    <TableCell align="center">
                      <Tooltip title={`CSV row ${row.sourceRowNumber || index + 1}`}>
                        <Typography variant="body2" fontWeight={800}>
                          {index + 1}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={{ minWidth: 150 }}>
                      <TextField
                        variant="standard"
                        fullWidth
                        required
                        value={row.efrisCode}
                        onChange={(event) => updateRow(index, 'efrisCode', event.target.value)}
                        error={row.efrisValid === false || !EIGHT_DIGIT.test(row.efrisCode || '')}
                        helperText={
                          row.efrisLoading
                            ? 'Validating…'
                            : row.efrisValid === false
                              ? 'Invalid code'
                              : !EIGHT_DIGIT.test(row.efrisCode || '')
                                ? '8 digits'
                                : ' '
                        }
                        inputProps={{ inputMode: 'numeric', maxLength: 8 }}
                        InputProps={{
                          endAdornment:
                            row.efrisLoading ? null : row.efrisValid === true ? (
                              <CheckCircleOutlineIcon color="success" fontSize="small" />
                            ) : row.efrisValid === false ? (
                              <ErrorOutlineIcon color="error" fontSize="small" />
                            ) : null
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ minWidth: 220 }}>
                      <Typography variant="body2" color={row.hsDesc ? 'text.primary' : 'text.secondary'}>
                        {row.hsDesc || '—'}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ minWidth: 130 }}>
                      <FormControl fullWidth size="small" variant="standard">
                        <Select
                          value={row.productType || 'GOODS'}
                          onChange={(event) => updateRow(index, 'productType', event.target.value)}
                        >
                          <MenuItem value="GOODS">No (Goods)</MenuItem>
                          <MenuItem value="SERVICES">Yes (Services)</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>

                    <TableCell sx={{ minWidth: 220 }}>
                      <FormControl fullWidth size="small" variant="standard" error={!row.measureUnit}>
                        <Select
                          value={row.measureUnit}
                          onChange={(event) => updateRow(index, 'measureUnit', event.target.value)}
                          displayEmpty
                        >
                          <MenuItem value="" disabled>
                            Select UoM
                          </MenuItem>
                          {units.map((unit) => (
                            <MenuItem key={unit.value} value={unit.value}>
                              {unit.description}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>

                    <TableCell sx={{ minWidth: 120 }}>
                      <TextField
                        variant="standard"
                        inputProps={{ inputMode: 'decimal' }}
                        fullWidth
                        required
                        value={row.quantity}
                        onChange={(event) => updateRow(index, 'quantity', event.target.value)}
                        error={!isNonNegativeNumberText(row.quantity)}
                      />
                    </TableCell>

                    <TableCell sx={{ minWidth: 130 }}>
                      <TextField
                        variant="standard"
                        inputProps={{ inputMode: 'decimal' }}
                        fullWidth
                        required
                        value={row.unitPrice}
                        onChange={(event) => updateRow(index, 'unitPrice', event.target.value)}
                        error={!isNonNegativeNumberText(row.unitPrice)}
                      />
                    </TableCell>

                    <TableCell sx={{ minWidth: 140 }}>
                      <TextField
                        variant="standard"
                        inputProps={{ inputMode: 'decimal' }}
                        fullWidth
                        required
                        value={row.amount}
                        onChange={(event) => updateRow(index, 'amount', event.target.value)}
                        error={!isNonNegativeNumberText(row.amount)}
                      />
                    </TableCell>

                    <TableCell sx={{ minWidth: 120 }}>
                      <FormControl fullWidth size="small" variant="standard" error={!row.currency}>
                        <Select
                          value={row.currency}
                          onChange={(event) => updateRow(index, 'currency', event.target.value)}
                          displayEmpty
                        >
                          <MenuItem value="" disabled>
                            Select
                          </MenuItem>
                          {CURRENCY_OPTIONS.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>

                    <TableCell sx={{ minWidth: 160 }}>
                      <FormControl fullWidth variant="standard" error={!row.taxType}>
                        <Select
                          value={row.taxType}
                          onChange={(event) => updateRow(index, 'taxType', event.target.value)}
                          displayEmpty
                        >
                          <MenuItem value="" disabled>
                            Select Tax Type
                          </MenuItem>
                          {TAX_OPTIONS.map((taxType) => (
                            <MenuItem key={taxType} value={taxType}>
                              {taxType}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>

                    <TableCell sx={{ minWidth: 260 }}>
                      <TextField
                        variant="standard"
                        fullWidth
                        value={row.description}
                        onChange={(event) => updateRow(index, 'description', event.target.value)}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        {invalid && (
                          <Tooltip title={issues.join(' • ')}>
                            <ErrorOutlineIcon color="error" fontSize="small" sx={{ mt: 1 }} />
                          </Tooltip>
                        )}
                        <Tooltip title="Delete row">
                          <IconButton color="error" onClick={() => deleteRow(index)} aria-label={`Delete row ${index + 1}`}>
                            <DeleteIcon />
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
      </DialogContent>
    </Dialog>
  );
}

export default function TransactionBulkUpload({ onCancel }) {
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const rowsBackupRef = useRef([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [alert, setAlert] = useState({ open: false, msg: '', severity: 'info' });
  const [dragActive, setDragActive] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const inputRef = useRef(null);

  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));

  const showAlert = useCallback((msg, severity = 'info') => {
    setAlert({ open: true, msg, severity });
  }, []);

  const closeAlert = useCallback(() => {
    setAlert((current) => ({ ...current, open: false }));
  }, []);

  const totalsByCurrency = useMemo(() => calculateTotalsByCurrency(rows), [rows]);
  const invalidCount = useMemo(() => rows.filter(isRowInvalid).length, [rows]);
  const allValid = rows.length > 0 && invalidCount === 0;

  const openEditorWith = useCallback(
    (parsedRows, sourceFile = null) => {
      rowsBackupRef.current = rows;
      setRows(parsedRows);
      if (sourceFile) setFile(sourceFile);
      setEditorOpen(true);
    },
    [rows]
  );

  const loadRowsFromText = useCallback(
    (text, sourceFile = null) => {
      const parsed = parseCsv(text);

      if (!parsed.length) {
        showAlert('No transaction rows were found in the CSV.', 'warning');
        return;
      }

      openEditorWith(parsed, sourceFile);
      showAlert(`${parsed.length} row${parsed.length === 1 ? '' : 's'} loaded. Review and validate before submitting.`, 'success');
    },
    [openEditorWith, showAlert]
  );

  const loadRowsFromFile = useCallback(
    (selectedFile) => {
      if (!selectedFile) return;

      const isCsv =
        selectedFile.type === 'text/csv' || selectedFile.name.toLowerCase().endsWith('.csv');

      if (!isCsv) {
        showAlert('Please choose a CSV file (.csv).', 'warning');
        return;
      }

      if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
        showAlert('The selected file is too large. Use a CSV not larger than 5MB.', 'warning');
        return;
      }

      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          loadRowsFromText(event.target?.result || '', selectedFile);
        } catch (error) {
          showAlert(error?.message || 'Failed to parse CSV file.', 'error');
        }
      };

      reader.onerror = () => {
        showAlert('Failed to read the selected file.', 'error');
      };

      reader.readAsText(selectedFile);
    },
    [loadRowsFromText, showAlert]
  );

  const handleChoose = useCallback(
    (event) => {
      loadRowsFromFile(event.target.files?.[0]);
      if (inputRef.current) inputRef.current.value = '';
    },
    [loadRowsFromFile]
  );

  const handleDrag = useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.type === 'dragenter' || event.type === 'dragover') {
      setDragActive(true);
      return;
    }

    if (event.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      setDragActive(false);

      const selectedFile = event.dataTransfer?.files?.[0];
      if (!selectedFile) return;

      loadRowsFromFile(selectedFile);
      event.dataTransfer.clearData();
    },
    [loadRowsFromFile]
  );

  useEffect(() => {
    const onPaste = (event) => {
      if (editorOpen || confirmOpen || infoOpen) return;
      if (!event.clipboardData) return;

      const text = event.clipboardData.getData('text/plain');
      if (!text || !normalizeHeader(text).includes('efriscode')) return;

      event.preventDefault();
      try {
        loadRowsFromText(text, null);
      } catch (error) {
        showAlert(error?.message || 'Failed to parse pasted CSV.', 'error');
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [confirmOpen, editorOpen, infoOpen, loadRowsFromText, showAlert]);

  const handleEditorCancel = useCallback(() => {
    setRows(rowsBackupRef.current);
    setEditorOpen(false);
  }, []);

  const handleEditorApply = useCallback(() => {
    setEditorOpen(false);
    showAlert('Validated rows applied to the preview.', 'success');
  }, [showAlert]);

  const clearAll = useCallback(() => {
    setRows([]);
    setFile(null);
    rowsBackupRef.current = [];
    if (inputRef.current) inputRef.current.value = '';
    showAlert('Bulk upload cleared.', 'info');
  }, [showAlert]);

  const copyTotals = useCallback(async () => {
    try {
      const text = totalsByCurrency
        .map(({ currency, total }) => `${currency}: ${Number(total).toLocaleString()}`)
        .join('\n');
      await copyTextToClipboard(text || 'No totals');
      showAlert('Totals copied.', 'info');
    } catch {
      showAlert('Copy failed. Clipboard access is unavailable.', 'error');
    }
  }, [showAlert, totalsByCurrency]);

  const confirmSave = useCallback(() => {
    if (!allValid) {
      showAlert('Please correct invalid rows before submitting.', 'warning');
      return;
    }

    const mapped = rows.map((row) => ({
      itemType: 'Product',
      productType: row.productType,
      efrisCode: row.efrisCode,
      hsCode: row.hsDesc,
      measureUnit: row.measureUnit,
      currency: row.currency,
      unitPrice: toNumber(row.unitPrice),
      quantity: toNumber(row.quantity),
      amount: toNumber(row.amount),
      description: row.description,
      benefits: row.taxType ? [row.taxType] : []
    }));

    localStorage.setItem(BULK_CACHE_KEY, JSON.stringify(mapped));
    setConfirmOpen(false);
    showAlert('Bulk records saved successfully.', 'success');

    if (typeof onCancel === 'function') {
      onCancel();
    }
  }, [allValid, onCancel, rows, showAlert]);

  return (
    <Container maxWidth={false} sx={{ maxWidth: 1900, py: isSm ? 1 : 1.5 }}>
      <BulkEditorDialog
        open={editorOpen}
        onClose={handleEditorCancel}
        onApply={handleEditorApply}
        rows={rows}
        setRows={setRows}
        showAlert={showAlert}
      />

      <Paper
        elevation={0}
        variant="outlined"
        sx={{
          px: { xs: 1.5, md: 2 },
          py: { xs: 1.5, md: 2 },
          mb: 2,
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
          borderColor: dragActive ? 'primary.main' : 'divider',
          bgcolor: dragActive ? alpha(theme.palette.primary.main, 0.04) : 'background.paper'
        }}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        {dragActive && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              border: `2px dashed ${alpha(theme.palette.primary.main, 0.65)}`,
              display: 'grid',
              placeItems: 'center',
              zIndex: 1,
              borderRadius: 3
            }}
          >
            <Stack alignItems="center" spacing={1}>
              <UploadFileIcon color="primary" fontSize="large" />
              <Typography fontWeight={900}>Drop CSV to upload</Typography>
            </Stack>
          </Box>
        )}

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'stretch', md: 'center' }}
          spacing={1.5}
        >
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2.25,
                display: 'grid',
                placeItems: 'center',
                color: 'primary.main',
                bgcolor: alpha(theme.palette.primary.main, 0.09),
                flexShrink: 0
              }}
            >
              <UploadFileIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h5" color="text.primary" fontWeight={900} sx={{ lineHeight: 1.15 }}>
                Bulk Upload Transaction Items
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Import, validate, classify, preview, then save transaction rows into the application.
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ flex: 1 }} />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="stretch">
            <Button
              variant="contained"
              component="label"
              startIcon={<UploadFileIcon />}
              sx={{ minWidth: 140, fontWeight: 900, borderRadius: 2 }}
            >
              Choose CSV
              <input ref={inputRef} type="file" accept=".csv,text/csv" hidden onChange={handleChoose} />
            </Button>

            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              sx={{ minWidth: 170, fontWeight: 800, borderRadius: 2 }}
              onClick={downloadCsvTemplate}
            >
              Download Template
            </Button>

            <Button
              size="small"
              variant="outlined"
              startIcon={<InfoOutlinedIcon />}
              onClick={() => setInfoOpen(true)}
              sx={{ fontWeight: 800, borderRadius: 2 }}
            >
              Info
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2, borderColor: alpha(theme.palette.primary.main, 0.16) }} />

        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip size="small" variant="outlined" icon={<SummarizeOutlinedIcon />} label="Front door: CSV import" />
          <Chip size="small" variant="outlined" icon={<RuleOutlinedIcon />} label="Validation: EFRIS + UoM + Tax" />
          <Chip size="small" variant="outlined" icon={<Inventory2OutlinedIcon />} label="Classification: Goods / Services" />

          {file && (
            <Chip
              size="small"
              color="success"
              variant="outlined"
              label={`Loaded: ${file.name}`}
              icon={<CheckCircleOutlineIcon color="success" />}
            />
          )}
        </Stack>
      </Paper>

      {!rows.length && (
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            textAlign: 'center',
            bgcolor: alpha(theme.palette.primary.main, 0.025)
          }}
        >
          <UploadFileIcon color="primary" sx={{ fontSize: 42, mb: 1 }} />
          <Typography variant="subtitle1" fontWeight={900}>
            No bulk file loaded
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Choose a CSV, drag and drop one here, or paste CSV content copied from the template.
          </Typography>
        </Paper>
      )}

      {!!rows.length && !editorOpen && (
        <>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Chip label={`Rows: ${rows.length}`} />
              <StatusChip invalidCount={invalidCount} rowsLength={rows.length} />

              {totalsByCurrency.map(({ currency, total }) => (
                <Chip
                  key={currency}
                  size="small"
                  variant="outlined"
                  label={`${currency}: ${Number(total).toLocaleString()}`}
                />
              ))}

              <Box sx={{ flex: 1 }} />

              <Tooltip title="Copy totals to clipboard">
                <IconButton size="small" onClick={copyTotals} aria-label="Copy totals">
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Button size="small" variant="outlined" onClick={() => setEditorOpen(true)} sx={{ fontWeight: 800 }}>
                Re-open Editor
              </Button>
            </Stack>

            <TableContainer component={Paper} variant="outlined" sx={{ mt: 1.5, maxHeight: 380, borderRadius: 2 }}>
              <Table size="small" stickyHeader aria-label="Bulk upload preview table">
                <TableHead>
                  <TableRow>
                    {[
                      '#',
                      'EFRIS code',
                      'HS Description',
                      'Service?',
                      'UoM',
                      'Qty',
                      'Unit Price',
                      'Base Amount',
                      'Currency',
                      'Tax Type',
                      'Description'
                    ].map((header) => (
                      <TableCell
                        key={header}
                        align="center"
                        sx={{ bgcolor: 'grey.100', fontWeight: 900, borderBottom: 0, whiteSpace: 'nowrap' }}
                      >
                        {header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row, index) => {
                    const issues = getRowIssues(row);
                    const invalid = issues.length > 0;

                    return (
                      <TableRow key={row.id || index} hover sx={{ bgcolor: invalid ? alpha(theme.palette.error.main, 0.04) : 'inherit' }}>
                        <TableCell align="center">{index + 1}</TableCell>
                        <TableCell align="center">
                          <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
                            <Typography variant="body2">{row.efrisCode}</Typography>
                            {row.efrisValid === true && <CheckCircleOutlineIcon fontSize="inherit" color="success" />}
                            {row.efrisValid === false && (
                              <Tooltip title={issues.join(' • ')}>
                                <ErrorOutlineIcon fontSize="inherit" color="error" />
                              </Tooltip>
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {row.hsDesc || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">{row.productType === 'SERVICES' ? 'Yes' : 'No'}</TableCell>
                        <TableCell align="center">{row.measureUnitLabel || row.measureUnit || '—'}</TableCell>
                        <TableCell align="right">{row.quantity}</TableCell>
                        <TableCell align="right">{formatNumber(row.unitPrice)}</TableCell>
                        <TableCell align="right">{formatNumber(row.amount)}</TableCell>
                        <TableCell align="center">{row.currency || '—'}</TableCell>
                        <TableCell align="center">{row.taxType || '—'}</TableCell>
                        <TableCell>
                          <Typography variant="body2">{row.description || '—'}</Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              position: 'sticky',
              bottom: 0,
              zIndex: 5,
              py: 1.5,
              px: { xs: 1, md: 0 },
              bgcolor: 'background.paper',
              borderTop: '1px solid',
              borderColor: 'divider',
              mt: 1
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
              <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={onCancel} sx={{ borderRadius: 2, fontWeight: 800 }}>
                Back
              </Button>

              <Stack direction="row" spacing={1}>
                <Tooltip title="Clear everything">
                  <span>
                    <Button
                      variant="text"
                      color="inherit"
                      startIcon={<RestartAltIcon />}
                      onClick={clearAll}
                      disabled={!rows.length && !file}
                    >
                      Clear All
                    </Button>
                  </span>
                </Tooltip>

                <Button
                  variant="contained"
                  color="primary"
                  startIcon={allValid ? <CheckCircleOutlineIcon /> : <ErrorOutlineIcon />}
                  disabled={!allValid}
                  onClick={() => setConfirmOpen(true)}
                  sx={{ borderRadius: 2, fontWeight: 900, minWidth: 140 }}
                >
                  Submit
                </Button>
              </Stack>
            </Box>
          </Paper>
        </>
      )}

      <ConfirmSubmitDialog
        open={confirmOpen}
        rowsLength={rows.length}
        totalsByCurrency={totalsByCurrency}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmSave}
      />

      <BulkInfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} />

      <Snackbar
        open={alert.open}
        autoHideDuration={3600}
        onClose={closeAlert}
        TransitionComponent={DialogTransition}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={alert.severity}
          variant="filled"
          onClose={closeAlert}
          sx={{ fontWeight: 700, fontSize: 15, borderRadius: 2 }}
        >
          {alert.msg}
        </Alert>
      </Snackbar>
    </Container>
  );
}

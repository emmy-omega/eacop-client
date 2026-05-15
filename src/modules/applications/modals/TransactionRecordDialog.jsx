// TransactionRecordDialog.jsx
import React, { forwardRef, useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  alpha,
  AppBar,
  Box,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Grid,
  IconButton,
  Paper,
  Slide,
  Snackbar,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  Button,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import NumbersIcon from '@mui/icons-material/Numbers';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import IntegrationInstructionsOutlinedIcon from '@mui/icons-material/IntegrationInstructionsOutlined';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const EMPTY_VALUE = '—';

const LOCAL_SUPPLY_PURPOSES = new Set([
  'LOCAL_SUPPLY_PAYMENT_AMENDMENT',
  'LOCAL_SUPPLY_PAYMENT_FIRST_TIME',
]);

const INTERNAL_OR_DUPLICATE_KEYS = new Set([
  'amountComputed',
  'efrisLoading',
  'efrisValid',
  'measureUnitLabelCandidate',
]);

const DEFAULT_FIELD_LABELS = Object.freeze({
  efrisCode: 'EFRIS Code',
  codeDescription: 'EFRIS Code Description',
  hsCode: 'HS Code',
  hsDesc: 'HS Description',
  productType: 'Type',
  description: 'User Description',
  currency: 'Currency',
  measureUnit: 'Unit of Measure',
  measureUnitLabel: 'Unit of Measure',
  measureUnitCode: 'Unit of Measure Code',
  unitPrice: 'Unit Price',
  quantity: 'Quantity',
  amount: 'Amount',
  benefits: 'Benefits',
  taxBenefits: 'Tax Benefits',
  benefitsBreakDown: 'Benefits Breakdown',
  instanceId: 'Instance ID',
  transactionItem: 'Transaction Item',
  createdOn: 'Created On',
  lastUpdatedOn: 'Last Updated On',
});

const numberFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

function prettifyLabel(key = '') {
  return String(key)
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, (char) => char.toUpperCase());
}

function hasOwn(source, key) {
  return Object.prototype.hasOwnProperty.call(source || {}, key);
}

function isBlank(value) {
  return value === null || value === undefined || value === '';
}

function isRenderableValue(value) {
  if (isBlank(value)) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
}

function fmtNumber(value) {
  if (isBlank(value) || Number.isNaN(Number(value))) return EMPTY_VALUE;
  return numberFormatter.format(Number(value));
}

function fmtMoney(value, currency) {
  if (isBlank(value) || Number.isNaN(Number(value))) return EMPTY_VALUE;

  const numericValue = Number(value);
  const safeCurrency = String(currency || '').trim().toUpperCase();

  if (!safeCurrency) {
    return fmtNumber(numericValue);
  }

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: safeCurrency,
      maximumFractionDigits: 2,
    }).format(numericValue);
  } catch {
    return `${safeCurrency} ${fmtNumber(numericValue)}`;
  }
}

function getAmount(record = {}) {
  if (!isBlank(record.amount)) return Number(record.amount);
  if (!isBlank(record.amountComputed)) return Number(record.amountComputed);

  if (!isBlank(record.unitPrice) && !isBlank(record.quantity)) {
    return Number(record.unitPrice) * Number(record.quantity);
  }

  return null;
}

function humanizeDate(value) {
  if (!value) return EMPTY_VALUE;

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function asSafeText(value) {
  if (isBlank(value)) return EMPTY_VALUE;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return fmtNumber(value);
  return String(value);
}

function buildPrintableHtml({ title, content, mode }) {
  const isDark = mode === 'dark';

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: Arial, Helvetica, sans-serif;
      color: ${isDark ? '#111827' : '#111827'};
      background: #ffffff;
    }
    .print-title {
      margin: 0 0 16px;
      font-size: 18px;
      font-weight: 800;
      color: #0f559f;
    }
    .print-content {
      width: 100%;
    }
    .MuiPaper-root {
      box-shadow: none !important;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .MuiAppBar-root,
    button,
    .no-print {
      display: none !important;
    }
    @page { margin: 18mm; }
  </style>
</head>
<body>
  <h1 class="print-title">${title}</h1>
  <div class="print-content">${content}</div>
</body>
</html>`;
}

function ValueRenderer({ value, type, currency, taxLabels }) {
  if (type === 'money') {
    return <strong>{fmtMoney(value, currency)}</strong>;
  }

  if (type === 'number') {
    return <strong>{fmtNumber(value)}</strong>;
  }

  if (type === 'date') {
    return <strong>{humanizeDate(value)}</strong>;
  }

  if (Array.isArray(value)) {
    return value.length ? (
      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
        {value.map((item, index) => (
          <Chip
            key={`${String(item)}-${index}`}
            icon={<LocalOfferOutlinedIcon />}
            variant="outlined"
            size="small"
            label={taxLabels?.[item] ?? String(item)}
            sx={{ borderRadius: 1.5 }}
          />
        ))}
      </Stack>
    ) : (
      EMPTY_VALUE
    );
  }

  if (typeof value === 'object' && value !== null) {
    return (
      <Box
        component="pre"
        sx={{
          m: 0,
          p: 1,
          borderRadius: 1.5,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.045),
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          fontFamily: 'inherit',
          fontSize: 12.5,
          lineHeight: 1.6,
        }}
      >
        {JSON.stringify(value, null, 2)}
      </Box>
    );
  }

  return asSafeText(value);
}

function KVRow({ label, value, type, currency, taxLabels, highlight = false }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '220px minmax(0, 1fr)' },
        gap: { xs: 0.35, sm: 1.25 },
        alignItems: 'start',
        py: 1.1,
        px: { xs: 0.75, sm: 1.5 },
        borderBottom: (theme) => `1px solid ${alpha(theme.palette.divider, 0.75)}`,
        '&:last-of-type': {
          borderBottom: 0,
        },
        ...(highlight && {
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.05),
          borderRadius: 1.5,
        }),
      }}
    >
      <Typography
        variant="caption"
        sx={{
          color: 'text.secondary',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: 0.35,
          lineHeight: 1.45,
        }}
      >
        {label}
      </Typography>

      <Typography
        component="div"
        variant="body2"
        sx={{
          color: 'text.primary',
          fontWeight: 600,
          lineHeight: 1.65,
          overflowWrap: 'anywhere',
          minWidth: 0,
        }}
      >
        <ValueRenderer value={value} type={type} currency={currency} taxLabels={taxLabels} />
      </Typography>
    </Box>
  );
}

function SectionCard({ title, icon, children }) {
  return (
    <Paper
      elevation={0}
      sx={{
        mb: 2,
        borderRadius: 2.5,
        overflow: 'hidden',
        border: (theme) => `1px solid ${alpha(theme.palette.divider, 0.95)}`,
        bgcolor: 'background.paper',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          py: 1,
          px: 1.5,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.055),
          borderBottom: (theme) => `1px solid ${alpha(theme.palette.divider, 0.8)}`,
        }}
      >
        <Box sx={{ color: 'primary.main', display: 'grid', placeItems: 'center' }}>{icon}</Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'text.primary' }}>
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: { xs: 1, sm: 1.5 } }}>{children}</Box>
    </Paper>
  );
}

function SummaryTile({ icon, label, value, helper }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        height: '100%',
        p: 1.5,
        borderRadius: 2,
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.025),
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="flex-start">
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            color: 'primary.main',
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>
            {label}
          </Typography>
          <Typography variant="subtitle2" sx={{ fontWeight: 900, overflowWrap: 'anywhere' }}>
            {value || EMPTY_VALUE}
          </Typography>
          {helper ? (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
              {helper}
            </Typography>
          ) : null}
        </Box>
      </Stack>
    </Paper>
  );
}

export default function TransactionRecordDialog({
  open,
  onClose,
  record,
  title = 'Transaction Record Details',
  FIELD_LABELS = {},
  TAX_LABELS = {},
  applicationPurpose,
}) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const printRef = useRef(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const closeSnackbar = useCallback(() => {
    setSnackbar((current) => ({ ...current, open: false }));
  }, []);

  const labels = useMemo(
    () => ({
      ...DEFAULT_FIELD_LABELS,
      ...FIELD_LABELS,
    }),
    [FIELD_LABELS]
  );

  const viewModel = useMemo(() => {
    const source = record || {};
    const purpose = applicationPurpose || source.applicationPurpose || '';
    const isLocalSupplyPurpose = LOCAL_SUPPLY_PURPOSES.has(purpose);
    const amountFinal = getAmount(source);
    const codeValue = isLocalSupplyPurpose ? source.efrisCode : source.hsCode;
    const codeDescription = isLocalSupplyPurpose ? source.codeDescription || source.hsDesc : '';

    const sectionDefinitions = [
      {
        title: isLocalSupplyPurpose ? 'EFRIS Classification' : 'HS Classification',
        icon: <NumbersIcon fontSize="small" />,
        keys: isLocalSupplyPurpose
          ? ['efrisCode', 'codeDescription', 'productType']
          : ['hsCode', 'hsDesc', 'productType'],
      },
      {
        title: 'Item Details',
        icon: <Inventory2OutlinedIcon fontSize="small" />,
        keys: ['description', 'brand', 'model', 'origin', 'serial'],
      },
      {
        title: 'Quantity and Value',
        icon: <MonetizationOnOutlinedIcon fontSize="small" />,
        keys: ['currency', 'measureUnitLabel', 'measureUnit', 'unitPrice', 'quantity', 'amount'],
      },
      {
        title: 'Benefits / Taxes',
        icon: <LocalOfferOutlinedIcon fontSize="small" />,
        keys: ['benefits', 'taxBenefits', 'benefitsBreakDown'],
      },
      {
        title: 'Integration / Meta',
        icon: <IntegrationInstructionsOutlinedIcon fontSize="small" />,
        keys: ['measureUnitCode', 'instanceId', 'transactionItem', 'review', 'author', 'createdOn', 'lastUpdatedOn'],
      },
    ];

    const listedKeys = new Set(sectionDefinitions.flatMap((section) => section.keys));
    const additionalKeys = Object.keys(source).filter((key) => {
      if (listedKeys.has(key)) return false;
      if (INTERNAL_OR_DUPLICATE_KEYS.has(key)) return false;
      return isRenderableValue(source[key]);
    });

    const allSections = additionalKeys.length
      ? [
          ...sectionDefinitions,
          {
            title: 'Additional Data',
            icon: <InfoOutlinedIcon fontSize="small" />,
            keys: additionalKeys,
          },
        ]
      : sectionDefinitions;

    return {
      source,
      purpose,
      isLocalSupplyPurpose,
      amountFinal,
      codeValue,
      codeDescription,
      sections: allSections,
    };
  }, [record, applicationPurpose]);

  const getValueType = useCallback((key) => {
    if (key === 'amount' || key === 'unitPrice') return 'money';
    if (key === 'quantity') return 'number';
    if (key === 'createdOn' || key === 'lastUpdatedOn') return 'date';
    return 'text';
  }, []);

  const getFieldValue = useCallback(
    (key) => {
      const source = viewModel.source;

      if (key === 'amount') return viewModel.amountFinal;
      if (key === 'measureUnitLabel') return source.measureUnitLabel || source.measureUnitDescription;
      if (key === 'measureUnit' && (source.measureUnitLabel || source.measureUnitDescription)) {
        return null;
      }
      if (key === 'codeDescription') return source.codeDescription || source.hsDesc;

      return source[key];
    },
    [viewModel]
  );

  const sectionRows = useCallback(
    (keys) =>
      keys
        .map((key) => {
          const value = getFieldValue(key);

          if (!isRenderableValue(value)) {
            return null;
          }

          return {
            key,
            label: labels[key] || prettifyLabel(key),
            value,
            type: getValueType(key),
          };
        })
        .filter(Boolean),
    [getFieldValue, getValueType, labels]
  );

  const handlePrint = useCallback(() => {
    if (!printRef.current) return;

    const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=960,height=720');

    if (!printWindow) {
      setSnackbar({
        open: true,
        message: 'Print window was blocked by the browser. Allow pop-ups and try again.',
        severity: 'warning',
      });
      return;
    }

    const html = buildPrintableHtml({
      title,
      content: printRef.current.innerHTML,
      mode: theme.palette.mode,
    });

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }, [theme.palette.mode, title]);

  const handleCopyJson = useCallback(async () => {
    if (!record) return;

    try {
      await navigator.clipboard.writeText(JSON.stringify(record, null, 2));
      setSnackbar({ open: true, message: 'Record copied to clipboard.', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Unable to copy record.', severity: 'error' });
    }
  }, [record]);

  const summaryPurposeLabel = viewModel.purpose
    ? viewModel.purpose.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (char) => char.toUpperCase())
    : '';

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="md"
        fullScreen={fullScreen}
        TransitionComponent={Transition}
        aria-labelledby="transaction-record-dialog-title"
        PaperProps={{
          sx: {
            borderRadius: fullScreen ? 0 : 3,
            overflow: 'hidden',
            bgcolor: 'background.paper',
            border: fullScreen ? 0 : `1px solid ${alpha(theme.palette.divider, 0.85)}`,
          },
        }}
      >
        <AppBar
          elevation={0}
          position="relative"
          sx={{
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          <Toolbar variant="dense" sx={{ minHeight: 56, gap: 1 }}>
            <InfoOutlinedIcon sx={{ fontSize: 22, flexShrink: 0 }} />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                id="transaction-record-dialog-title"
                variant="subtitle1"
                sx={{ fontWeight: 900, lineHeight: 1.2 }}
              >
                {title}
              </Typography>
              {summaryPurposeLabel ? (
                <Typography variant="caption" sx={{ opacity: 0.9 }}>
                  {summaryPurposeLabel}
                </Typography>
              ) : null}
            </Box>

            <Tooltip title="Copy record JSON">
              <span>
                <IconButton
                  size="small"
                  onClick={handleCopyJson}
                  disabled={!record}
                  sx={{ color: 'inherit' }}
                  aria-label="copy transaction record"
                >
                  <ContentCopyOutlinedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Print record">
              <span>
                <IconButton
                  size="small"
                  onClick={handlePrint}
                  disabled={!record}
                  sx={{ color: 'inherit' }}
                  aria-label="print transaction record"
                >
                  <PrintOutlinedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Close">
              <IconButton size="small" onClick={onClose} sx={{ color: 'inherit' }} aria-label="close dialog">
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        <DialogContent
          dividers
          sx={{
            bgcolor: (currentTheme) => alpha(currentTheme.palette.primary.main, 0.018),
            p: { xs: 1.5, sm: 2.5 },
          }}
        >
          {!record ? (
            <Paper
              elevation={0}
              sx={{
                py: 6,
                px: 2,
                textAlign: 'center',
                borderRadius: 2.5,
                border: (currentTheme) => `1px dashed ${alpha(currentTheme.palette.divider, 0.9)}`,
              }}
            >
              <InfoOutlinedIcon color="disabled" sx={{ fontSize: 42, mb: 1 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                No record selected
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Select a transaction item to view its details.
              </Typography>
            </Paper>
          ) : (
            <Box ref={printRef}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 1.25, sm: 1.5 },
                  mb: 2,
                  borderRadius: 2.5,
                  border: (currentTheme) => `1px solid ${alpha(currentTheme.palette.divider, 0.95)}`,
                  bgcolor: 'background.paper',
                }}
              >
                <Grid container spacing={1.5}>
                  <Grid item xs={12} md={5}>
                    <SummaryTile
                      icon={<NumbersIcon fontSize="small" />}
                      label={viewModel.isLocalSupplyPurpose ? 'EFRIS Code' : 'HS Code'}
                      value={viewModel.codeValue || EMPTY_VALUE}
                      helper={viewModel.codeDescription || undefined}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <SummaryTile
                      icon={<MonetizationOnOutlinedIcon fontSize="small" />}
                      label="Amount"
                      value={fmtMoney(viewModel.amountFinal, viewModel.source.currency)}
                      helper={viewModel.source.currency ? `Currency: ${viewModel.source.currency}` : undefined}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <SummaryTile
                      icon={<Inventory2OutlinedIcon fontSize="small" />}
                      label="Item Type"
                      value={viewModel.source.productType || EMPTY_VALUE}
                      helper={viewModel.source.measureUnitLabel || viewModel.source.measureUnit || undefined}
                    />
                  </Grid>
                </Grid>
              </Paper>

              {viewModel.sections.map((section) => {
                const rows = sectionRows(section.keys);
                if (!rows.length) return null;

                return (
                  <SectionCard key={section.title} title={section.title} icon={section.icon}>
                    {rows.map((row) => (
                      <KVRow
                        key={row.key}
                        label={row.label}
                        value={row.value}
                        type={row.type}
                        currency={viewModel.source.currency}
                        taxLabels={TAX_LABELS}
                        highlight={row.key === 'efrisCode' || row.key === 'hsCode' || row.key === 'amount'}
                      />
                    ))}
                  </SectionCard>
                );
              })}
            </Box>
          )}
        </DialogContent>

        <DialogActions
          className="no-print"
          sx={{
            px: 2.5,
            py: 1.5,
            borderTop: (currentTheme) => `1px solid ${alpha(currentTheme.palette.divider, 0.85)}`,
          }}
        >
          <Button onClick={onClose} color="inherit">
            Close
          </Button>
          <Button
            variant="outlined"
            startIcon={<PrintOutlinedIcon />}
            onClick={handlePrint}
            disabled={!record}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2800}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={closeSnackbar}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

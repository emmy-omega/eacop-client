// src/modules/applications/pages/application-stepper-components/TransactionDetailsLocalSuppliesAmendment.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Autocomplete,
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
  FormHelperText,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Slide } from '@mui/material';

import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ChecklistIcon from '@mui/icons-material/Checklist';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DescriptionIcon from '@mui/icons-material/Description';
import EditIcon from '@mui/icons-material/Edit';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import NumbersIcon from '@mui/icons-material/Numbers';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SearchIcon from '@mui/icons-material/Search';

import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import { getMeasureUnits } from 'modules/applications/apis/ApplicationsApis';
import TransactionsTableLocalSuppliesAmmendment from 'modules/applications/tables/TransactionsTableLocalSuppliesAmmendment';
import TransactionRecordDialog from 'modules/applications/modals/TransactionRecordDialog';

const USAGE_OPTIONS = Object.freeze(['Uganda', 'Tanzania', 'Uganda and Tanzania']);

const CURRENCY_OPTIONS = Object.freeze([
  { value: 'UGX', label: 'UGX' },
  { value: 'TZS', label: 'TZS' },
  { value: 'USD', label: 'USD' }
]);

const TAX_OPTIONS = Object.freeze(['VAT', 'EXCISE_DUTY']);

const PRODUCT_TYPES = Object.freeze([
  { value: 'GOODS', label: 'Goods' },
  { value: 'SERVICES', label: 'Service' }
]);

const NUMERIC = /^\d+(\.\d+)?$/;
const EIGHT_DIGIT = /^\d{8}$/;
const BULK_CACHE_KEY = 'lsam-bulk-items';
const MOCK_MODE = true;
const MOCK_DELAY_MS = 650;

const MOCK_APPS = Object.freeze([
  {
    ref: 'EACOP-REF-001',
    transactionDetails: {
      referenceNo: 'EACOP-REF-001',
      transactionStartDate: '2025-08-01',
      transactionEndDate: '2025-09-15',
      description: 'Supply of pipes (tax exclusive)',
      countryOfUsage: 'Uganda',
      countryOfPerformance: 'Uganda and Tanzania',
      transactionItems: [
        {
          itemType: 'Product',
          productType: 'GOODS',
          efrisCode: '12345678',
          hsCode: 'HS-PIPE',
          codeDescription: 'High-grade pipeline sections',
          measureUnit: 'PCS',
          currency: 'USD',
          unitPrice: 1200,
          quantity: 10,
          amount: 12000,
          description: 'High-grade pipeline sections',
          benefits: ['VAT', 'EXCISE_DUTY']
        }
      ]
    }
  },
  {
    ref: 'EACOP-REF-ABC',
    transactionDetails: {
      referenceNo: 'EACOP-REF-ABC',
      transactionStartDate: '2025-07-10',
      transactionEndDate: '2025-08-30',
      description: 'Local transport and warehousing services',
      countryOfUsage: 'Tanzania',
      countryOfPerformance: 'Tanzania',
      transactionItems: []
    }
  }
]);

const TAX_LABELS = Object.freeze({
  VAT: 'VAT',
  EXCISE_DUTY: 'Excise Duty'
});

const FIELD_LABELS = Object.freeze({
  efrisCode: 'EFRIS Code',
  codeDescription: 'EFRIS Code Description',
  taxBenefits: 'Tax Benefits'
});

const EFRIS_CACHE = new Map();

function SlideTransition(props) {
  return <Slide {...props} direction="down" />;
}

const toLocalDate = (iso) => {
  if (!iso || typeof iso !== 'string') return null;
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const formatDMY = (iso) => {
  const value = toLocalDate(iso);
  return value
    ? value.toLocaleDateString(undefined, {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : '—';
};

const formatNumber = (value) => {
  if (value === null || value === undefined || value === '') return '';
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric.toLocaleString('en-US') : '';
};

const formatMoney = (currency, amount) => {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '—';
  return `${currency || ''}${currency ? ' ' : ''}${numeric.toLocaleString('en-US', {
    maximumFractionDigits: 2
  })}`;
};
const MONEY_EPSILON = 0.000001;

function parseOptionalMoney(value) {
  if (value === null || value === undefined || value === '') return null;

  const normalized =
    typeof value === 'string'
      ? value.replace(/,/g, '').replace(/\s/g, '').trim()
      : value;

  if (normalized === '') return null;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function exceedsMoneyLimit(value, limit) {
  if (!Number.isFinite(value) || !Number.isFinite(limit)) return false;
  return value - limit > MONEY_EPSILON;
}

function getRecordAmount(record) {
  if (!record) return 0;

  const explicitAmount = parseOptionalMoney(record.amount);
  if (explicitAmount !== null) return explicitAmount;

  const unitPrice = parseOptionalMoney(record.unitPrice) ?? 0;
  const quantity = parseOptionalMoney(record.quantity) ?? 0;

  return unitPrice * quantity;
}
const hasText = (value) => String(value ?? '').trim().length > 0;

const normalizeEfrisCode = (value) => String(value ?? '').replace(/\D/g, '').slice(0, 8);

const createBlankItem = (currency = 'UGX') => ({
  productType: 'GOODS',
  efrisCode: '',
  efrisDesc: '',
  hsCode: '',
  measureUnitCode: '',
  measureUnit: '',
  currency: currency || 'UGX',
  unitPrice: '',
  quantity: '',
  description: '',
  benefits: []
});

const isValidProductItem = (record) => {
  if (!record) return false;

  const itemTypeOk = String(record.itemType || '').toUpperCase() === 'PRODUCT';
  const quantity = Number(record.quantity);
  const unitPrice = Number(record.unitPrice);

  return (
    itemTypeOk &&
    EIGHT_DIGIT.test(String(record.efrisCode || '')) &&
    hasText(record.measureUnit) &&
    hasText(record.currency) &&
    Number.isFinite(quantity) &&
    quantity > 0 &&
    Number.isFinite(unitPrice) &&
    unitPrice >= 0 &&
    Array.isArray(record.benefits) &&
    record.benefits.length > 0
  );
};

const normalizeUnits = (units) => {
  if (!Array.isArray(units)) return [];

  return units
    .map((unit) => {
      const value = String(unit?.value ?? unit?.typeCode ?? unit?.code ?? '').trim();
      const description = String(unit?.description ?? unit?.label ?? value).trim();
      if (!value || !description) return null;
      return { ...unit, value, description };
    })
    .filter(Boolean)
    .sort((a, b) => a.description.localeCompare(b.description));
};

const buildUnitIndexes = (units) => {
  const descByValue = new Map();
  const valueByDesc = new Map();

  for (const unit of units) {
    descByValue.set(String(unit.value), unit.description);
    valueByDesc.set(unit.description.toLowerCase(), String(unit.value));
  }

  return { descByValue, valueByDesc };
};

const resolveMeasureUnitCode = (rawValue, descByValue, valueByDesc) => {
  const raw = String(rawValue || '').trim();
  if (!raw) return '';
  if (descByValue.has(raw)) return raw;
  return valueByDesc.get(raw.toLowerCase()) || raw;
};

const normalizeTransactionItem = (record, descByValue, valueByDesc, fallbackCurrency = 'UGX') => {
  const measureUnitCode = resolveMeasureUnitCode(record?.measureUnit, descByValue, valueByDesc);
  const unitLabel =
    record?.measureUnitLabel ||
    (measureUnitCode ? descByValue.get(measureUnitCode) : '') ||
    String(record?.measureUnit || '');

  const unitPrice = Number(record?.unitPrice ?? 0);
  const quantity = Number(record?.quantity ?? 0);
  const amount =
    Number.isFinite(Number(record?.amount)) && record?.amount !== ''
      ? Number(record.amount)
      : (Number.isFinite(unitPrice) ? unitPrice : 0) * (Number.isFinite(quantity) ? quantity : 0);

  return {
    ...record,
    itemType: 'Product',
    productType: record?.productType || 'GOODS',
    efrisCode: normalizeEfrisCode(record?.efrisCode),
    hsCode: record?.hsCode || '',
    codeDescription: record?.codeDescription || record?.efrisDesc || record?.description || '',
    measureUnit: String(measureUnitCode || record?.measureUnit || ''),
    measureUnitLabel: unitLabel,
    currency: record?.currency || fallbackCurrency || 'UGX',
    unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
    quantity: Number.isFinite(quantity) ? quantity : 0,
    amount,
    description: record?.description || '',
    benefits: Array.isArray(record?.benefits) ? [...record.benefits] : []
  };
};

const stripUiOnlyFields = (record, descByValue, valueByDesc) => {
  const {
    efrisDesc,
    efrisLoading,
    efrisValid,
    instanceId,
    measureUnitCode,
    measureUnitLabel,
    validationMessage,
    ...rest
  } = record || {};

  const code = resolveMeasureUnitCode(rest.measureUnit || measureUnitCode, descByValue, valueByDesc);

  return {
    ...rest,
    itemType: 'Product',
    measureUnit: String(code || '')
  };
};

function SectionHeader({ icon, title, caption, action }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1}
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      justifyContent="space-between"
      sx={{ mb: 1.5 }}
    >
      <Stack direction="row" spacing={1} alignItems="center">
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            color: 'primary.main',
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08)
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 900, lineHeight: 1.25 }}>
            {title}
          </Typography>
          {caption ? (
            <Typography variant="caption" color="text.secondary">
              {caption}
            </Typography>
          ) : null}
        </Box>
      </Stack>
      {action}
    </Stack>
  );
}

function InfoDialog({ open, onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const items = [
    {
      icon: <NumbersIcon color="primary" />,
      title: 'Transaction period',
      text: 'Select the amended transaction start and end dates. The period must sit inside the contract period.'
    },
    {
      icon: <SearchIcon color="primary" />,
      title: 'EFRIS classification',
      text: 'Each item must use a valid 8-digit EFRIS code. The system validates the code and fills the description.'
    },
    {
      icon: <DescriptionIcon color="primary" />,
      title: 'Item details',
      text: 'Classify each line as Goods or Service, select Unit of Measure, Currency, Unit Price, Quantity, and Tax Benefit.'
    },
    {
      icon: <LocalOfferIcon color="primary" />,
      title: 'Tax benefits',
      text: 'For amendments, at least one tax benefit is required per transaction item.'
    }
  ];

  return (
    <Dialog open={open} onClose={onClose} fullScreen={fullScreen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 900 }}>
        <InfoOutlinedIcon color="primary" />
        Local Supplies Amendment Guide
      </DialogTitle>
      <Box sx={{ height: 3, bgcolor: 'primary.main' }} />
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.7 }}>
          This step captures the amended transaction details and amended item lines. The form uses focused sections so you can validate the period, classify items, then proceed for review.
        </Typography>
        <Stack spacing={1.5}>
          {items.map((item) => (
            <Paper key={item.title} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
              <Stack direction="row" spacing={1.25} alignItems="flex-start">
                <Box sx={{ mt: 0.2 }}>{item.icon}</Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, lineHeight: 1.6 }}>
                    {item.text}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="contained" fullWidth={fullScreen}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function TransactionDetailsLocalSuppliesAmendment({
  formData = {},
  setFormData,
  onNext,
  onBack,
  navigateToBulkUpload
}) {
  const theme = useTheme();
  const hydratedRef = useRef(false);
  const efrisAbortRef = useRef(null);

  const contractStartIso = String(formData?.contractDetails?.startDate || '').trim();
const contractEndIso = String(formData?.contractDetails?.endDate || '').trim();
const contractWindowPresent = Boolean(contractStartIso && contractEndIso);
const contractCurrency = String(formData?.contractDetails?.currency || 'UGX').trim() || 'UGX';

const contractAmountLimit = useMemo(
  () =>
    parseOptionalMoney(
      formData?.contractDetails?.value ??
        formData?.contractDetails?.contractValue ??
        formData?.contractDetails?.amount
    ),
  [
    formData?.contractDetails?.amount,
    formData?.contractDetails?.contractValue,
    formData?.contractDetails?.value
  ]
);

const hasContractAmountLimit = contractAmountLimit !== null;
const shouldLockTransactionCurrency = hasContractAmountLimit && Boolean(contractCurrency);

const blankItem = useMemo(() => createBlankItem(contractCurrency), [contractCurrency]);
  const [referenceNo, setReferenceNo] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [countryOfUsage, setCountryOfUsage] = useState('');
  const [countryOfPerformance, setCountryOfPerformance] = useState('');
  const [attemptedNext, setAttemptedNext] = useState(false);
  const [units, setUnits] = useState([]);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [itemRecords, setItemRecords] = useState([]);
  const [itemForm, setItemForm] = useState(blankItem);
  const [itemEditIdx, setItemEditIdx] = useState(-1);
  const [efrisLoading, setEfrisLoading] = useState(false);
  const [efrisError, setEfrisError] = useState(false);
  const [efrisErrorText, setEfrisErrorText] = useState('');
  const [efrisValidated, setEfrisValidated] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteIdx, setDeleteIdx] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [proceedOpen, setProceedOpen] = useState(false);
  const [fetchingByRef, setFetchingByRef] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'error' });

  const { descByValue, valueByDesc } = useMemo(() => buildUnitIndexes(units), [units]);

  const unitOptions = useMemo(
    () => units.map((unit) => ({ value: String(unit.value), label: unit.description })),
    [units]
  );

  const selectedMeasureUnit = useMemo(
    () => unitOptions.find((option) => option.value === String(itemForm.measureUnitCode || '')) || null,
    [itemForm.measureUnitCode, unitOptions]
  );

  const efrisCodeTrimmed = normalizeEfrisCode(itemForm.efrisCode);
  const isEight = EIGHT_DIGIT.test(efrisCodeTrimmed);
  const efrisIsInvalid = Boolean(itemForm.efrisCode) && (!isEight || efrisError || (!efrisValidated && !efrisLoading));
  const efrisIsValid = Boolean(itemForm.efrisCode) && isEight && efrisValidated && !efrisError && !efrisLoading;

  const computedAmount = useMemo(() => {
    const unitPrice = Number(itemForm.unitPrice);
    const quantity = Number(itemForm.quantity);
    return Number.isFinite(unitPrice) && Number.isFinite(quantity) ? unitPrice * quantity : 0;
  }, [itemForm.unitPrice, itemForm.quantity]);

  const periodPresent = Boolean(startDate && endDate);

  const dateWindowValid = useMemo(() => {
    if (!startDate || !endDate) return true;
    const start = toLocalDate(startDate);
    const end = toLocalDate(endDate);
    return Boolean(start && end && end >= start);
  }, [startDate, endDate]);

  const txWithinContract = useMemo(() => {
    if (!contractWindowPresent) return true;

    const contractStart = toLocalDate(contractStartIso);
    const contractEnd = toLocalDate(contractEndIso);
    const txStart = startDate ? toLocalDate(startDate) : null;
    const txEnd = endDate ? toLocalDate(endDate) : null;

    if (!contractStart || !contractEnd) return true;

    const startOk = !txStart || (txStart >= contractStart && txStart <= contractEnd);
    const endOk = !txEnd || (txEnd >= contractStart && txEnd <= contractEnd);

    return startOk && endOk;
  }, [contractEndIso, contractStartIso, contractWindowPresent, endDate, startDate]);

  const windowDays = useMemo(() => {
    if (!startDate || !endDate || !dateWindowValid) return null;
    const start = toLocalDate(startDate);
    const end = toLocalDate(endDate);
    if (!start || !end) return null;
    const diff = end.getTime() - start.getTime();
    return Math.round(diff / (1000 * 60 * 60 * 24)) + 1;
  }, [dateWindowValid, endDate, startDate]);

  const currencies = useMemo(
    () => Array.from(new Set(itemRecords.map((item) => item.currency).filter(Boolean))),
    [itemRecords]
  );

 const totalsByCurrency = useMemo(() => {
  const totals = new Map();

  for (const item of itemRecords) {
    const currency = item.currency || '—';
    const amount = getRecordAmount(item);

    totals.set(currency, (totals.get(currency) || 0) + amount);
  }

  return Array.from(totals.entries()).map(([currency, total]) => ({
    currency,
    total
  }));
}, [itemRecords]);

const grandTotal = useMemo(
  () => totalsByCurrency.reduce((sum, item) => sum + item.total, 0),
  [totalsByCurrency]
);

const grandTotalExcludingEditedRow = useMemo(
  () =>
    itemRecords.reduce((sum, item, index) => {
      if (index === itemEditIdx) return sum;
      return sum + getRecordAmount(item);
    }, 0),
  [itemEditIdx, itemRecords]
);

const candidateGrandTotal = useMemo(
  () => grandTotalExcludingEditedRow + computedAmount,
  [computedAmount, grandTotalExcludingEditedRow]
);

const totalExceedsContractAmount = useMemo(
  () =>
    hasContractAmountLimit &&
    exceedsMoneyLimit(grandTotal, contractAmountLimit),
  [contractAmountLimit, grandTotal, hasContractAmountLimit]
);

const candidateExceedsContractAmount = useMemo(
  () =>
    hasContractAmountLimit &&
    exceedsMoneyLimit(candidateGrandTotal, contractAmountLimit),
  [candidateGrandTotal, contractAmountLimit, hasContractAmountLimit]
);

const contractRemainingAmount = useMemo(() => {
  if (!hasContractAmountLimit) return null;
  return Math.max(contractAmountLimit - grandTotal, 0);
}, [contractAmountLimit, grandTotal, hasContractAmountLimit]);

const itemCurrencyMismatch = useMemo(() => {
  if (!shouldLockTransactionCurrency) return false;

  return itemRecords.some(
    (item) =>
      String(item.currency || '').trim().toUpperCase() !==
      String(contractCurrency || '').trim().toUpperCase()
  );
}, [contractCurrency, itemRecords, shouldLockTransactionCurrency]);

  const validationIssues = useMemo(() => {
    const issues = [];

    if (!contractWindowPresent) {
      issues.push('Contract period is missing. Go back and provide Contract Start and End dates.');
    }
    if (!startDate) issues.push('Transaction Start Date is required.');
    if (!endDate) issues.push('Transaction End Date is required.');
    if (startDate && endDate && !dateWindowValid) issues.push('End Date cannot be before Start Date.');
    if (contractWindowPresent && periodPresent && !txWithinContract) {
      issues.push(`Transaction dates must fall within the contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)}).`);
    }
   if (itemRecords.length < 1) issues.push('Add at least one transaction item.');

if (itemCurrencyMismatch) {
  issues.push(`All transaction items must use the contract currency ${contractCurrency}.`);
}

if (totalExceedsContractAmount) {
  issues.push(
    `Transaction total ${formatMoney(
      contractCurrency,
      grandTotal
    )} exceeds the contract amount ${formatMoney(contractCurrency, contractAmountLimit)}.`
  );
}

return issues;
   
  }, [
  contractAmountLimit,
  contractCurrency,
  contractEndIso,
  contractStartIso,
  contractWindowPresent,
  dateWindowValid,
  endDate,
  grandTotal,
  itemCurrencyMismatch,
  itemRecords.length,
  periodPresent,
  startDate,
  totalExceedsContractAmount,
  txWithinContract
]);

  const mainValid = validationIssues.length === 0;

  const showSnackbar = useCallback((message, severity = 'error') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeSnackbar = useCallback(() => {
    setSnackbar((current) => ({ ...current, open: false }));
  }, []);

  const resetEfrisState = useCallback(() => {
    setEfrisLoading(false);
    setEfrisError(false);
    setEfrisErrorText('');
    setEfrisValidated(false);
  }, []);

  const syncTransactionDetailsToPayload = useCallback(
    (updatedItems, overrides = {}) => {
      const nextItems = Array.isArray(updatedItems) ? updatedItems : itemRecords;
      const nextReferenceNo = overrides.referenceNo ?? referenceNo;
      const nextDescription = overrides.description ?? description;
      const nextStartDate = overrides.startDate ?? startDate;
      const nextEndDate = overrides.endDate ?? endDate;
      const nextCountryOfUsage = overrides.countryOfUsage ?? countryOfUsage;
      const nextCountryOfPerformance = overrides.countryOfPerformance ?? countryOfPerformance;

      setFormData((previous) => {
        const previousTransactionDetails = previous?.transactionDetails || {};
        const cleanedItems = nextItems.map((item) => stripUiOnlyFields(item, descByValue, valueByDesc));

        return {
          ...previous,
          transactionDetails: {
            ...previousTransactionDetails,
            referenceNo: nextReferenceNo,
            originalCertificateNumber:
              previousTransactionDetails.originalCertificateNumber || nextReferenceNo,
            description: nextDescription,
            transactionStartDate: nextStartDate,
            transactionEndDate: nextEndDate,
            countryOfUsage: nextCountryOfUsage,
            countryOfPerformance: nextCountryOfPerformance,
            isFirstTimeImport: 'N',
            transactionItems: cleanedItems
          }
        };
      });
    },
    [countryOfPerformance, countryOfUsage, descByValue, description, endDate, itemRecords, referenceNo, setFormData, startDate, valueByDesc]
  );

  const resetItemForm = useCallback(() => {
    setItemForm(createBlankItem(contractCurrency));
    setItemEditIdx(-1);
    resetEfrisState();
  }, [contractCurrency, resetEfrisState]);

  useEffect(() => {
    const controller = new AbortController();

    setUnitsLoading(true);
    getMeasureUnits(controller.signal)
      .then((data) => setUnits(normalizeUnits(data)))
      .catch((error) => {
        if (error?.code !== 'ERR_CANCELED' && error?.name !== 'AbortError') {
          console.error('[TransactionDetailsLocalSuppliesAmendment] getMeasureUnits error:', error);
          showSnackbar('Could not load Units of Measure. You can retry by refreshing this step.', 'warning');
        }
      })
      .finally(() => setUnitsLoading(false));

    return () => controller.abort();
  }, [showSnackbar]);

  useEffect(() => {
    if (hydratedRef.current || !formData?.transactionDetails) return;

    const transactionDetails = formData.transactionDetails;
    const nextReferenceNo = transactionDetails.referenceNo || transactionDetails.originalCertificateNumber || '';
    const incomingItems = Array.isArray(transactionDetails.transactionItems)
      ? transactionDetails.transactionItems
      : [];

    setReferenceNo(nextReferenceNo);
    setStartDate(transactionDetails.transactionStartDate || '');
    setEndDate(transactionDetails.transactionEndDate || '');
    setDescription(transactionDetails.description || '');
    setCountryOfUsage(transactionDetails.countryOfUsage || '');
    setCountryOfPerformance(transactionDetails.countryOfPerformance || '');

   const normalizedItems = incomingItems
  .map((item) => normalizeTransactionItem(item, descByValue, valueByDesc, contractCurrency))
  .map((item) =>
    shouldLockTransactionCurrency
      ? {
          ...item,
          currency: contractCurrency
        }
      : item
  )
  .filter(isValidProductItem);

setItemRecords(normalizedItems);
    hydratedRef.current = true;
  }, [contractCurrency, descByValue, formData, shouldLockTransactionCurrency,valueByDesc]);

  useEffect(() => {
    const raw = localStorage.getItem(BULK_CACHE_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw);
      const safeItems = Array.isArray(parsed)
  ? parsed
      .map((item) => normalizeTransactionItem(item, descByValue, valueByDesc, contractCurrency))
      .map((item) =>
        shouldLockTransactionCurrency
          ? {
              ...item,
              currency: contractCurrency
            }
          : item
      )
      .filter(isValidProductItem)
  : [];

const importedTotal = safeItems.reduce((sum, item) => sum + getRecordAmount(item), 0);

if (
  hasContractAmountLimit &&
  exceedsMoneyLimit(importedTotal, contractAmountLimit)
) {
  showSnackbar(
    `Bulk upload total ${formatMoney(
      contractCurrency,
      importedTotal
    )} exceeds the contract amount ${formatMoney(contractCurrency, contractAmountLimit)}.`,
    'error'
  );
  return;
}

setItemRecords(safeItems);
syncTransactionDetailsToPayload(safeItems);

if (safeItems.length) {
  showSnackbar(
    `${safeItems.length} bulk item${safeItems.length === 1 ? '' : 's'} imported.`,
    'success'
  );
}
    } catch (error) {
      console.error('[TransactionDetailsLocalSuppliesAmendment] bulk cache parse error:', error);
      showSnackbar('Could not read imported bulk items. Please upload again.', 'error');
    } finally {
      localStorage.removeItem(BULK_CACHE_KEY);
    }
  }, [contractCurrency, descByValue,contractAmountLimit,
hasContractAmountLimit,
shouldLockTransactionCurrency, syncTransactionDetailsToPayload, valueByDesc, showSnackbar]);

  useEffect(() => {
    setItemForm((previous) => {
      if ((previous.currency || '').trim()) return previous;
      return { ...previous, currency: contractCurrency || 'UGX' };
    });
  }, [contractCurrency]);
  useEffect(() => {
  if (!shouldLockTransactionCurrency || !contractCurrency) return;

  setItemForm((previous) => {
    if (
      String(previous.currency || '').trim().toUpperCase() ===
      String(contractCurrency || '').trim().toUpperCase()
    ) {
      return previous;
    }

    return {
      ...previous,
      currency: contractCurrency
    };
  });
}, [contractCurrency, shouldLockTransactionCurrency]);

useEffect(() => {
  if (!shouldLockTransactionCurrency || !contractCurrency || !itemRecords.length) return;

  const hasMismatch = itemRecords.some(
    (item) =>
      String(item.currency || '').trim().toUpperCase() !==
      String(contractCurrency || '').trim().toUpperCase()
  );

  if (!hasMismatch) return;

  const normalizedItems = itemRecords.map((item) => ({
    ...item,
    currency: contractCurrency
  }));

  setItemRecords(normalizedItems);
  syncTransactionDetailsToPayload(normalizedItems);
}, [
  contractCurrency,
  itemRecords,
  shouldLockTransactionCurrency,
  syncTransactionDetailsToPayload
]);

  useEffect(() => {
    const code = efrisCodeTrimmed;

    if (efrisAbortRef.current) {
      efrisAbortRef.current.abort();
      efrisAbortRef.current = null;
    }

    if (!code || !EIGHT_DIGIT.test(code)) {
      resetEfrisState();
      setItemForm((previous) => ({ ...previous, efrisDesc: '', hsCode: '' }));
      return undefined;
    }

    if (EFRIS_CACHE.has(code)) {
      const cached = EFRIS_CACHE.get(code);
      if (cached?.valid) {
        setItemForm((previous) => ({ ...previous, efrisDesc: cached.name, hsCode: cached.hsCode }));
        setEfrisError(false);
        setEfrisErrorText('');
        setEfrisValidated(true);
        setEfrisLoading(false);
      } else {
        setItemForm((previous) => ({ ...previous, efrisDesc: '', hsCode: '' }));
        setEfrisError(true);
        setEfrisErrorText(cached?.message || 'EFRIS code not found.');
        setEfrisValidated(false);
        setEfrisLoading(false);
      }
      return undefined;
    }

    const controller = new AbortController();
    efrisAbortRef.current = controller;
    let cancelled = false;

    setEfrisLoading(true);
    setEfrisError(false);
    setEfrisErrorText('');
    setEfrisValidated(false);

    const timer = setTimeout(async () => {
      try {
        const data = await ApplicationsApis.getEfrisCodeDesc(code, controller.signal);
        if (cancelled || controller.signal.aborted) return;

        const name = data?.commodityCategoryName || data?.description || data?.name || '';
        const hsCode = data?.hsCode || data?.commodityCategoryCode || data?.code || '';

        if (!name) {
          const message = 'EFRIS code not found. Please check the 8-digit code.';
          EFRIS_CACHE.set(code, { valid: false, message });
          setItemForm((previous) => ({ ...previous, efrisDesc: '', hsCode: '' }));
          setEfrisError(true);
          setEfrisErrorText(message);
          setEfrisValidated(false);
          return;
        }

        EFRIS_CACHE.set(code, { valid: true, name, hsCode });
        setItemForm((previous) => ({ ...previous, efrisDesc: name, hsCode }));
        setEfrisError(false);
        setEfrisErrorText('');
        setEfrisValidated(true);
      } catch (error) {
        if (cancelled || controller.signal.aborted) return;

        const message =
          error?.response?.status === 404
            ? 'EFRIS code not found.'
            : 'Could not validate EFRIS code. Try again.';

        EFRIS_CACHE.set(code, { valid: false, message });
        setItemForm((previous) => ({ ...previous, efrisDesc: '', hsCode: '' }));
        setEfrisError(true);
        setEfrisErrorText(message);
        setEfrisValidated(false);
      } finally {
        if (!cancelled) setEfrisLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [efrisCodeTrimmed, resetEfrisState]);

  const helperNode = useMemo(() => {
    if (efrisLoading) {
      return (
        <Stack direction="row" spacing={1} alignItems="center" component="span" sx={{ color: 'info.main' }}>
          <CircularProgress size={14} thickness={6} />
          <span>Validating…</span>
        </Stack>
      );
    }

    if (efrisIsValid) {
      return (
        <Stack direction="row" spacing={0.75} alignItems="center" component="span" sx={{ color: 'success.main', fontWeight: 800 }}>
          <CheckCircleRoundedIcon fontSize="small" />
          <span>Code validated</span>
        </Stack>
      );
    }

    if (efrisIsInvalid) {
      return (
        <Stack direction="row" spacing={0.75} alignItems="center" component="span" sx={{ color: 'error.main', fontWeight: 700 }}>
          <ErrorOutlineIcon fontSize="small" />
          <span>{efrisErrorText || (!isEight ? '8 digits required' : 'Invalid code')}</span>
        </Stack>
      );
    }

    return itemForm.efrisCode ? '8 digits required' : 'Example: 12345678';
  }, [efrisErrorText, efrisIsInvalid, efrisIsValid, efrisLoading, isEight, itemForm.efrisCode]);

  const validateItem = useCallback(() => {
    if (!itemForm.efrisCode) return 'EFRIS code is required.';
    if (!EIGHT_DIGIT.test(itemForm.efrisCode)) return 'EFRIS code must be exactly 8 digits.';
    if (efrisLoading) return 'Please wait for EFRIS validation to complete.';
    if (!efrisValidated) return efrisErrorText || 'EFRIS code is not validated.';
    if (!itemForm.measureUnitCode) return 'Measure Unit is required.';
    if (
  shouldLockTransactionCurrency &&
  String(itemForm.currency || '').trim().toUpperCase() !==
    String(contractCurrency || '').trim().toUpperCase()
) {
  return `Transaction item currency must match the contract currency ${contractCurrency}.`;
}
    if (!itemForm.unitPrice || !NUMERIC.test(itemForm.unitPrice)) return 'Unit Price is required and must be numeric.';
    if (!itemForm.quantity || !NUMERIC.test(itemForm.quantity) || Number(itemForm.quantity) <= 0) {
      return 'Quantity is required and must be greater than zero.';
    }
    if (hasContractAmountLimit && candidateExceedsContractAmount) {
  return `Saving this item would make the transaction total ${formatMoney(
    contractCurrency,
    candidateGrandTotal
  )}, which exceeds the contract amount ${formatMoney(
    contractCurrency,
    contractAmountLimit
  )}.`;
}
    if (!Array.isArray(itemForm.benefits) || itemForm.benefits.length === 0) {
      return 'Select at least one Tax Benefit.';
    }
    return '';
  }, [
  candidateExceedsContractAmount,
  candidateGrandTotal,
  contractAmountLimit,
  contractCurrency,
  efrisErrorText,
  efrisLoading,
  efrisValidated,
  hasContractAmountLimit,
  itemForm,
  shouldLockTransactionCurrency
]);

  const pushRow = useCallback(() => {
    const validationError = validateItem();
    if (validationError) {
      showSnackbar(validationError, 'error');
      return;
    }

    const row = {
      itemType: 'Product',
      productType: itemForm.productType,
      efrisCode: normalizeEfrisCode(itemForm.efrisCode),
      hsCode: itemForm.hsCode,
      codeDescription: itemForm.efrisDesc,
      measureUnit: String(itemForm.measureUnitCode || ''),
      measureUnitLabel: itemForm.measureUnit,
      currency: shouldLockTransactionCurrency ? contractCurrency : itemForm.currency,
      unitPrice: Number(itemForm.unitPrice) || 0,
      quantity: Number(itemForm.quantity) || 0,
      amount: computedAmount,
      description: itemForm.description,
      benefits: [...itemForm.benefits]
    };

    setItemRecords((previous) => {
      const next = [...previous];
      if (itemEditIdx === -1) next.push(row);
      else next[itemEditIdx] = row;
      syncTransactionDetailsToPayload(next);
      return next;
    });

    showSnackbar(itemEditIdx === -1 ? 'Item added.' : 'Item updated.', 'success');
    resetItemForm();
   }, [
  computedAmount,
  contractCurrency,
  itemEditIdx,
  itemForm,
  resetItemForm,
  shouldLockTransactionCurrency,
  showSnackbar,
  syncTransactionDetailsToPayload,
  validateItem
]);
  const editRow = useCallback(
    (index) => {
      const row = itemRecords[index];
      if (!row) return;

      const code = resolveMeasureUnitCode(row.measureUnit, descByValue, valueByDesc);
      const label = row.measureUnitLabel || (code ? descByValue.get(code) || '' : '') || '';

      setItemForm({
        productType: row.productType || 'GOODS',
        efrisCode: normalizeEfrisCode(row.efrisCode),
        efrisDesc: row.codeDescription || '',
        hsCode: row.hsCode || '',
        measureUnitCode: code,
        measureUnit: label,
        currency: shouldLockTransactionCurrency
  ? contractCurrency
  : row.currency || contractCurrency,
        unitPrice: String(row.unitPrice ?? ''),
        quantity: String(row.quantity ?? ''),
        description: row.description || '',
        benefits: Array.isArray(row.benefits) ? [...row.benefits] : []
      });
      setItemEditIdx(index);
      resetEfrisState();
    },
   [
  contractCurrency,
  descByValue,
  itemRecords,
  resetEfrisState,
  shouldLockTransactionCurrency,
  valueByDesc
]
  );

  const handleDeleteConfirmed = useCallback(() => {
    if (deleteIdx === null || deleteIdx === undefined) return;

    const updated = itemRecords.filter((_, index) => index !== deleteIdx);
    setItemRecords(updated);
    syncTransactionDetailsToPayload(updated);
    setDeleteOpen(false);
    setDeleteIdx(null);
    showSnackbar('Record deleted.', 'info');
  }, [deleteIdx, itemRecords, showSnackbar, syncTransactionDetailsToPayload]);

  const resetAll = useCallback(() => {
    setReferenceNo('');
    setStartDate('');
    setEndDate('');
    setDescription('');
    setCountryOfUsage('');
    setCountryOfPerformance('');
    setItemRecords([]);
    setAttemptedNext(false);
    resetItemForm();
    syncTransactionDetailsToPayload([], {
      referenceNo: '',
      description: '',
      startDate: '',
      endDate: '',
      countryOfUsage: '',
      countryOfPerformance: ''
    });
    showSnackbar('Transaction details reset.', 'info');
  }, [resetItemForm, showSnackbar, syncTransactionDetailsToPayload]);

  const handleProceed = useCallback(() => {
    setAttemptedNext(true);

    if (!mainValid) {
      showSnackbar(validationIssues[0] || 'Complete the required transaction details.', 'error');
      return;
    }

    syncTransactionDetailsToPayload(itemRecords);
    setProceedOpen(true);
  }, [itemRecords, mainValid, showSnackbar, syncTransactionDetailsToPayload, validationIssues]);

  const fetchByReference = useCallback(async () => {
    const ref = referenceNo.trim();
    if (!ref) {
      showSnackbar('Enter an EACOP reference number first.', 'warning');
      return;
    }

    try {
      setFetchingByRef(true);
      let payload = null;

      if (MOCK_MODE) {
        await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
        payload = MOCK_APPS.find((item) => item.ref === ref) || null;
      } else if (typeof ApplicationsApis.getTransactionByReference === 'function') {
        const response = await ApplicationsApis.getTransactionByReference(ref);
        payload = response?.data ?? response;
      }

      if (!payload) {
        showSnackbar('No transaction found for the provided reference.', 'warning');
        return;
      }

      const transactionDetails = payload.transactionDetails || payload;
    const normalizedItems = Array.isArray(transactionDetails.transactionItems)
  ? transactionDetails.transactionItems
      .map((item) => normalizeTransactionItem(item, descByValue, valueByDesc, contractCurrency))
      .map((item) =>
        shouldLockTransactionCurrency
          ? {
              ...item,
              currency: contractCurrency
            }
          : item
      )
      .filter(isValidProductItem)
  : [];

const referenceTotal = normalizedItems.reduce(
  (sum, item) => sum + getRecordAmount(item),
  0
);

if (
  hasContractAmountLimit &&
  exceedsMoneyLimit(referenceTotal, contractAmountLimit)
) {
  showSnackbar(
    `Fetched transaction total ${formatMoney(
      contractCurrency,
      referenceTotal
    )} exceeds the contract amount ${formatMoney(contractCurrency, contractAmountLimit)}.`,
    'error'
  );
  return;
}

setStartDate(transactionDetails.transactionStartDate || '');
setEndDate(transactionDetails.transactionEndDate || '');
setDescription(transactionDetails.description || '');
setCountryOfUsage(transactionDetails.countryOfUsage || '');
setCountryOfPerformance(transactionDetails.countryOfPerformance || '');
setItemRecords(normalizedItems);

      syncTransactionDetailsToPayload(normalizedItems, {
        referenceNo: ref,
        description: transactionDetails.description || '',
        startDate: transactionDetails.transactionStartDate || '',
        endDate: transactionDetails.transactionEndDate || '',
        countryOfUsage: transactionDetails.countryOfUsage || '',
        countryOfPerformance: transactionDetails.countryOfPerformance || ''
      });

      showSnackbar('Transaction details fetched successfully.', 'success');
    } catch (error) {
      console.error('[TransactionDetailsLocalSuppliesAmendment] fetchByReference error:', error);
      showSnackbar('Failed to fetch details for that reference. Please try again.', 'error');
    } finally {
      setFetchingByRef(false);
    }
  }, [contractCurrency, contractAmountLimit,
hasContractAmountLimit,
shouldLockTransactionCurrency,descByValue, referenceNo, showSnackbar, syncTransactionDetailsToPayload, valueByDesc]);

  const handleBulkUpload = useCallback(() => {
    if (typeof navigateToBulkUpload === 'function') {
      navigateToBulkUpload();
      return;
    }
    showSnackbar('Bulk upload route is not configured for this step.', 'warning');
  }, [navigateToBulkUpload, showSnackbar]);

  const handleItemFormKeyDown = useCallback(
    (event) => {
      if (event.key !== 'Enter') return;
      if (event.target?.tagName === 'TEXTAREA') return;
      event.preventDefault();
      pushRow();
    },
    [pushRow]
  );

  return (
    <>
      <Box sx={{ p: { xs: 1.5, md: 2.5 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.5, md: 2 },
            mb: 2,
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
            bgcolor: 'background.paper'
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2.5,
                  display: 'grid',
                  placeItems: 'center',
                  color: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, 0.09)
                }}
              >
                <LocalShippingIcon />
              </Box>
              <Box>
                <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 900, lineHeight: 1 }}>
                  Step 5 · Local Supplies Amendment
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.25 }}>
                  Transaction Details
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button size="small" variant="outlined" startIcon={<RestartAltIcon />} onClick={resetAll}>
                Reset
              </Button>
              <Button size="small" variant="outlined" startIcon={<InfoOutlinedIcon />} onClick={() => setInfoOpen(true)}>
                Info
              </Button>
            </Stack>
          </Stack>

          <Divider sx={{ my: 1.5 }} />

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {referenceNo ? <Chip size="small" variant="outlined" icon={<NumbersIcon />} label={`Ref: ${referenceNo}`} /> : null}
            <Chip
              size="small"
              variant="outlined"
              color={contractWindowPresent ? 'success' : 'warning'}
              label={
                contractWindowPresent
                  ? `Contract: ${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)}`
                  : 'Contract period missing'
              }
            />
            {startDate || endDate ? (
              <Chip size="small" variant="outlined" label={`Transaction: ${formatDMY(startDate)} → ${formatDMY(endDate)}`} />
            ) : null}
            {typeof windowDays === 'number' ? <Chip size="small" variant="outlined" label={`${windowDays} day${windowDays === 1 ? '' : 's'}`} /> : null}
            <Chip size="small" color={itemRecords.length ? 'success' : 'default'} variant="outlined" label={`Items: ${itemRecords.length}`} />
            {totalsByCurrency.map(({ currency, total }) => (
              <Chip key={currency} size="small" variant="outlined" label={`${currency}: ${formatNumber(total)}`} />
            ))}
          </Stack>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.5, md: 2 },
            mb: 2,
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.18)}`,
            bgcolor: alpha(theme.palette.primary.main, 0.025)
          }}
        >
          <SectionHeader
            icon={<NumbersIcon fontSize="small" />}
            title="Transaction period and classification"
            caption="Keep the amended transaction window inside the contract window."
            action={
              <Button size="small" variant="outlined" startIcon={<SearchIcon />} onClick={fetchByReference} disabled={!referenceNo.trim() || fetchingByRef}>
                {fetchingByRef ? 'Fetching…' : 'Fetch Ref'}
              </Button>
            }
          />

          <Grid container spacing={1.5}>
            <Grid item xs={12} md={4}>
              <TextField
                size="small"
                label="Original EACOP Reference"
                fullWidth
                value={referenceNo}
                onChange={(event) => setReferenceNo(event.target.value.trim())}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') fetchByReference();
                }}
                InputProps={{
                  endAdornment: fetchingByRef ? (
                    <InputAdornment position="end">
                      <CircularProgress size={16} thickness={6} />
                    </InputAdornment>
                  ) : undefined
                }}
                helperText="Use the reference validated in the earlier amendment step."
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                size="small"
                label="Start Date"
                type="date"
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                inputProps={{ min: contractStartIso || undefined, max: contractEndIso || undefined }}
                error={(attemptedNext && !startDate) || (contractWindowPresent && Boolean(startDate) && !txWithinContract)}
                helperText={
                  attemptedNext && !startDate
                    ? 'Start Date is required'
                    : contractWindowPresent && Boolean(startDate) && !(toLocalDate(startDate) >= toLocalDate(contractStartIso) && toLocalDate(startDate) <= toLocalDate(contractEndIso))
                    ? `Must be within contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)})`
                    : startDate
                    ? formatDMY(startDate)
                    : ' '
                }
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                size="small"
                label="End Date"
                type="date"
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                inputProps={{ min: startDate || contractStartIso || undefined, max: contractEndIso || undefined }}
                error={(attemptedNext && !endDate) || (startDate && endDate && !dateWindowValid) || (contractWindowPresent && Boolean(endDate) && !txWithinContract)}
                helperText={
                  attemptedNext && !endDate
                    ? 'End Date is required'
                    : startDate && endDate && !dateWindowValid
                    ? 'End Date cannot be before Start Date'
                    : contractWindowPresent && Boolean(endDate) && !(toLocalDate(endDate) >= toLocalDate(contractStartIso) && toLocalDate(endDate) <= toLocalDate(contractEndIso))
                    ? `Must be within contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)})`
                    : endDate
                    ? formatDMY(endDate)
                    : ' '
                }
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel id="country-of-usage-label">Country of Usage</InputLabel>
                <Select
                  labelId="country-of-usage-label"
                  label="Country of Usage"
                  value={countryOfUsage}
                  onChange={(event) => setCountryOfUsage(event.target.value)}
                >
                  {USAGE_OPTIONS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel id="country-of-performance-label">Country of Performance</InputLabel>
                <Select
                  labelId="country-of-performance-label"
                  label="Country of Performance"
                  value={countryOfPerformance}
                  onChange={(event) => setCountryOfPerformance(event.target.value)}
                >
                  {USAGE_OPTIONS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                size="small"
                label="Description"
                multiline
                rows={3}
                fullWidth
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                helperText="Optional summary of the amended supply or service."
              />
            </Grid>
          </Grid>
        </Paper>

        {!dateWindowValid ? (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
            End Date cannot be before Start Date.
          </Alert>
        ) : null}

        {contractWindowPresent && periodPresent && !txWithinContract ? (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
            Transaction dates must fall within the Contract period ({formatDMY(contractStartIso)} → {formatDMY(contractEndIso)}).
          </Alert>
        ) : null}
{hasContractAmountLimit ? (
  <Alert
    severity={totalExceedsContractAmount ? 'error' : 'info'}
    sx={{
      mb: 2,
      borderRadius: 2
    }}
  >
    Contract amount validation is active. Transaction total is{' '}
    <strong>{formatMoney(contractCurrency, grandTotal)}</strong> against contract amount{' '}
    <strong>{formatMoney(contractCurrency, contractAmountLimit)}</strong>.
    {!totalExceedsContractAmount ? (
      <>
        {' '}Remaining balance:{' '}
        <strong>{formatMoney(contractCurrency, contractRemainingAmount)}</strong>.
      </>
    ) : null}
  </Alert>
) : null}

{itemCurrencyMismatch ? (
  <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
    One or more transaction items use a currency different from the contract currency{' '}
    <strong>{contractCurrency}</strong>. Correct the items before proceeding.
  </Alert>
) : null}
        <Paper
          elevation={0}
          onKeyDown={handleItemFormKeyDown}
          sx={{
            p: { xs: 1.5, md: 2 },
            mb: 2.5,
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            bgcolor: 'background.paper'
          }}
        >
          <SectionHeader
            icon={<DescriptionIcon fontSize="small" />}
            title={itemEditIdx === -1 ? 'Add good or service item' : 'Edit good or service item'}
            caption="Validate EFRIS code first, then complete quantity, value, and tax benefit."
            action={
              <Stack direction="row" spacing={1}>
                {itemEditIdx !== -1 ? <Chip label="Editing" color="warning" size="small" /> : null}
                <Button size="small" variant="outlined" startIcon={<RestartAltIcon />} onClick={resetItemForm}>
                  Clear
                </Button>
              </Stack>
            }
          />

          <Grid container spacing={1.5}>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="product-type-label">Product Type</InputLabel>
                <Select
                  labelId="product-type-label"
                  label="Product Type"
                  value={itemForm.productType}
                  onChange={(event) => setItemForm((previous) => ({ ...previous, productType: event.target.value }))}
                >
                  {PRODUCT_TYPES.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                id="efris-code"
                size="small"
                label="EFRIS Code"
                required
                fullWidth
                value={itemForm.efrisCode}
                onChange={(event) =>
                  setItemForm((previous) => ({
                    ...previous,
                    efrisCode: normalizeEfrisCode(event.target.value)
                  }))
                }
                inputProps={{ inputMode: 'numeric', pattern: '\\d*', maxLength: 8, 'aria-live': 'polite' }}
                error={efrisIsInvalid}
                helperText={helperNode}
                FormHelperTextProps={{ component: 'div', sx: { m: 0, mt: 0.5 } }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      {efrisLoading ? (
                        <CircularProgress size={16} thickness={6} />
                      ) : efrisIsValid ? (
                        <CheckCircleRoundedIcon color="success" fontSize="small" />
                      ) : efrisIsInvalid ? (
                        <ErrorOutlineIcon color="error" fontSize="small" />
                      ) : null}
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField size="small" label="EFRIS Description" fullWidth value={itemForm.efrisDesc} InputProps={{ readOnly: true }} />
            </Grid>

            <Grid item xs={12}>
              <TextField
                size="small"
                label="Item Description"
                multiline
                rows={2}
                fullWidth
                value={itemForm.description}
                onChange={(event) => setItemForm((previous) => ({ ...previous, description: event.target.value }))}
                helperText="Optional user-entered item description for review and audit trail."
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Autocomplete
                size="small"
                fullWidth
                loading={unitsLoading}
                options={unitOptions}
                value={selectedMeasureUnit}
                getOptionLabel={(option) => option?.label || ''}
                isOptionEqualToValue={(option, value) => option.value === value?.value}
                onChange={(_, newValue) => {
                  setItemForm((previous) => ({
                    ...previous,
                    measureUnitCode: newValue?.value || '',
                    measureUnit: newValue?.label || ''
                  }));
                }}
                renderOption={(props, option) => (
                  <li {...props}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="body2">{option.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Code: {option.value}
                      </Typography>
                    </Box>
                  </li>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Measure Unit"
                    required
                    error={!itemForm.measureUnitCode && attemptedNext}
                    helperText={
                      unitsLoading
                        ? 'Loading units…'
                        : !itemForm.measureUnitCode && attemptedNext
                        ? 'Measure Unit is required'
                        : 'Example: piece, kilogram, litre'
                    }
                  />
                )}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
            <FormControl
  fullWidth
  size="small"
  error={
    (!itemForm.currency && attemptedNext) ||
    (shouldLockTransactionCurrency &&
      String(itemForm.currency || '').trim().toUpperCase() !==
        String(contractCurrency || '').trim().toUpperCase())
  }
>
  <InputLabel id="currency-label">Currency *</InputLabel>

  <Select
    labelId="currency-label"
    label="Currency *"
    value={itemForm.currency}
    disabled={shouldLockTransactionCurrency}
    onChange={(event) =>
      setItemForm((previous) => ({
        ...previous,
        currency: event.target.value
      }))
    }
  >
                  {CURRENCY_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
               {!itemForm.currency && attemptedNext ? (
  <FormHelperText>Currency is required</FormHelperText>
) : null}

{shouldLockTransactionCurrency && itemForm.currency ? (
  <FormHelperText>
    Locked to contract currency because contract amount validation is active.
  </FormHelperText>
) : null}
              </FormControl>
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField
                size="small"
                label="Unit Price"
                type="number"
                required
                fullWidth
                value={itemForm.unitPrice}
                onChange={(event) => setItemForm((previous) => ({ ...previous, unitPrice: event.target.value }))}
                inputProps={{ min: 0, step: 'any' }}
                error={Boolean(itemForm.unitPrice) && !NUMERIC.test(itemForm.unitPrice)}
                helperText={Boolean(itemForm.unitPrice) && !NUMERIC.test(itemForm.unitPrice) ? 'Numeric value required' : 'Tax-inclusive value'}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField
                size="small"
                label="Quantity"
                type="number"
                required
                fullWidth
                value={itemForm.quantity}
                onChange={(event) => setItemForm((previous) => ({ ...previous, quantity: event.target.value }))}
                inputProps={{ min: 0, step: 'any' }}
                error={Boolean(itemForm.quantity) && (!NUMERIC.test(itemForm.quantity) || Number(itemForm.quantity) <= 0)}
                helperText={Boolean(itemForm.quantity) && (!NUMERIC.test(itemForm.quantity) || Number(itemForm.quantity) <= 0) ? 'Must be greater than zero' : ' '}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={3}>
            <TextField
  size="small"
  label="Amount"
  fullWidth
  value={formatMoney(
    shouldLockTransactionCurrency ? contractCurrency : itemForm.currency,
    computedAmount
  )}
  error={candidateExceedsContractAmount}
  InputProps={{ readOnly: true }}
  helperText={
    candidateExceedsContractAmount
      ? `Saving this item would exceed the contract amount ${formatMoney(
          contractCurrency,
          contractAmountLimit
        )}.`
      : hasContractAmountLimit
        ? `Projected transaction total: ${formatMoney(contractCurrency, candidateGrandTotal)}`
        : 'Computed as Unit Price × Quantity'
  }
/>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth size="small" error={attemptedNext && (!itemForm.benefits || itemForm.benefits.length === 0)}>
                <InputLabel id="tax-benefits-label">Tax Benefits *</InputLabel>
                <Select
                  labelId="tax-benefits-label"
                  multiple
                  input={<OutlinedInput label="Tax Benefits *" />}
                  value={itemForm.benefits}
                  onChange={(event) => {
                    const value = typeof event.target.value === 'string' ? event.target.value.split(',') : event.target.value;
                    setItemForm((previous) => ({ ...previous, benefits: value }));
                  }}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={TAX_LABELS[value] || value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {TAX_OPTIONS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {TAX_LABELS[option] || option}
                    </MenuItem>
                  ))}
                </Select>
                {attemptedNext && (!itemForm.benefits || itemForm.benefits.length === 0) ? (
                  <FormHelperText>Provide at least one tax benefit</FormHelperText>
                ) : null}
              </FormControl>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="flex-end">
            <Tooltip title="Copy line summary">
              <span>
                <Button
                  variant="outlined"
                  startIcon={<ContentCopyIcon />}
                  onClick={async () => {
                    try {
                      const summary = `${itemForm.productType} • ${itemForm.efrisCode || '—'} • ${itemForm.measureUnit || '—'} • ${itemForm.currency || '—'} ${itemForm.unitPrice || 0} × ${itemForm.quantity || 0}`;
                      await navigator.clipboard.writeText(summary);
                      showSnackbar('Copied summary.', 'info');
                    } catch {
                      showSnackbar('Copy failed.', 'error');
                    }
                  }}
                  disabled={!itemForm.efrisCode}
                >
                  Copy
                </Button>
              </span>
            </Tooltip>

            <Button
              variant="contained"
              onClick={pushRow}
              startIcon={itemEditIdx !== -1 ? <EditIcon /> : <CheckCircleIcon />}
              disabled={efrisLoading}
              sx={{ minWidth: 150, fontWeight: 800, borderRadius: 2 }}
            >
              {itemEditIdx === -1 ? 'Add Record' : 'Save Changes'}
            </Button>
          </Stack>
        </Paper>

        {itemRecords.length ? (
        <TransactionsTableLocalSuppliesAmmendment
  itemRecords={itemRecords}
  contractAmountLimit={hasContractAmountLimit ? contractAmountLimit : null}
  contractCurrency={contractCurrency}
  onEditRow={editRow}
  onViewRow={(row) => {
    setViewItem(row);
    setViewOpen(true);
  }}
  onDeleteRow={(index) => {
    setDeleteIdx(index);
    setDeleteOpen(true);
  }}
/>
        ) : (
          <Paper
            elevation={0}
            sx={{
              py: 4,
              mb: 2,
              border: '1px dashed',
              borderColor: alpha(theme.palette.primary.main, 0.35),
              borderRadius: 3,
              textAlign: 'center',
              bgcolor: alpha(theme.palette.primary.main, 0.025)
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 0.5 }}>
              No transaction items yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Add a good/service above, fetch by reference, or use bulk upload.
            </Typography>
            <Button variant="outlined" onClick={handleBulkUpload}>
              Bulk Upload Items
            </Button>
          </Paper>
        )}

        <Paper
          elevation={0}
          sx={{
            position: 'sticky',
            bottom: 0,
            zIndex: 5,
            mt: 2,
            px: { xs: 1, md: 0 },
            py: 1.5,
            bgcolor: 'background.paper',
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.8)}`
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
            <Button variant="outlined" onClick={onBack}>
              Back
            </Button>

            <Stack direction="row" spacing={1}>
              <Button variant="outlined" onClick={handleBulkUpload}>
                Bulk Upload
              </Button>
              <Tooltip title={!mainValid ? validationIssues[0] || 'Complete required details' : 'Continue to the next step'}>
                <span>
                  <Button variant="contained" onClick={handleProceed}>
                    Next
                  </Button>
                </span>
              </Tooltip>
            </Stack>
          </Stack>
        </Paper>

        <TransactionRecordDialog
          open={viewOpen}
          onClose={() => setViewOpen(false)}
          record={viewItem}
          title="Transaction Record Details"
          FIELD_LABELS={FIELD_LABELS}
          TAX_LABELS={TAX_LABELS}
          applicationPurpose={formData?.applicationPurpose}
        />

        <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth aria-labelledby="delete-confirm-title">
          <DialogTitle id="delete-confirm-title" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 900 }}>
            <InfoOutlinedIcon color="error" />
            Confirm Deletion
          </DialogTitle>
          <DialogContent dividers>
            <DialogContentText sx={{ lineHeight: 1.7 }}>
              Are you sure you want to delete this record? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="contained" color="error" onClick={handleDeleteConfirmed}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={proceedOpen} onClose={() => setProceedOpen(false)} maxWidth="sm" fullWidth aria-labelledby="proceed-confirm-title">
          <DialogTitle id="proceed-confirm-title" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 900 }}>
            <InfoOutlinedIcon color="primary" />
            Confirm Transaction Details
          </DialogTitle>
          <DialogContent dividers>
            <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
              You are about to submit the amended transaction details for processing. Review the summary before proceeding.
            </Alert>

            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6} md={3}>
                <Chip icon={<ChecklistIcon />} label={`Items: ${itemRecords.length}`} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
               <Chip
  icon={<DescriptionIcon />}
  label={`Total: ${formatMoney(contractCurrency, grandTotal)}`}
  color={totalExceedsContractAmount ? 'error' : 'primary'}
  variant="outlined"
/>
              </Grid>
              {hasContractAmountLimit ? (
  <Grid item xs={12} sm={6} md={3}>
    <Chip
      icon={<LocalOfferIcon />}
      label={`Contract Cap: ${formatMoney(contractCurrency, contractAmountLimit)}`}
      color={totalExceedsContractAmount ? 'error' : 'success'}
      variant="outlined"
    />
  </Grid>
) : null}
              <Grid item xs={12} sm={6} md={3}>
                <Chip icon={<NumbersIcon />} label={`Window: ${formatDMY(startDate)} → ${formatDMY(endDate)}`} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Chip
                  icon={<LocalOfferIcon />}
                  label={currencies.length > 1 ? `Currencies: ${currencies.join(', ')}` : `Currency: ${currencies[0] || '—'}`}
                  color={currencies.length > 1 ? 'warning' : 'default'}
                  variant="outlined"
                />
              </Grid>
            </Grid>

            {currencies.length > 1 ? (
              <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
                You have multiple currencies in your items. Ensure this is intentional and supported by the contract.
              </Alert>
            ) : null}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setProceedOpen(false)} startIcon={<CloseIcon />} color="inherit">
              Cancel
            </Button>
            <Box sx={{ flex: 1 }} />
            <Button
              onClick={() => {
                syncTransactionDetailsToPayload(itemRecords);
                setProceedOpen(false);
                onNext?.();
              }}
              startIcon={<CheckCircleIcon />}
              variant="contained"
              autoFocus
            >
              Proceed
            </Button>
          </DialogActions>
        </Dialog>

        <InfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} />
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={closeSnackbar}
        TransitionComponent={SlideTransition}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={closeSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: '100%', fontWeight: 700, borderRadius: 2 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

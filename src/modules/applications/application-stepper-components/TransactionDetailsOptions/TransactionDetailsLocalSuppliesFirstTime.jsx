// src/modules/applications/pages/application-stepper-components/TransactionDetailsLocalSuppliesFirstTime.jsx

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
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery
} from '@mui/material';

import Slide from '@mui/material/Slide';
import { alpha, useTheme } from '@mui/material/styles';

import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import NumbersIcon from '@mui/icons-material/Numbers';
import DescriptionIcon from '@mui/icons-material/Description';
import ChecklistIcon from '@mui/icons-material/Checklist';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import RuleOutlinedIcon from '@mui/icons-material/RuleOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';

import ApplicationsApis, {
  getMeasureUnits
} from 'modules/applications/apis/ApplicationsApis';

import TransactionsTableLocalSuppliesFirstTime from 'modules/applications/tables/TransactionsTableLocalSuppliesFirstTime';
import TransactionRecordDialog from 'modules/applications/modals/TransactionRecordDialog';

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

const USAGE_OPTIONS = ['Uganda', 'Tanzania', 'Uganda and Tanzania'];

const CURRENCY_OPTIONS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'TZS', label: 'TZS' },
  { value: 'USD', label: 'USD' }
];

const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY'];

const PRODUCT_TYPES = [
  { value: 'GOODS', label: 'Goods' },
  { value: 'SERVICES', label: 'Service' }
];

const TAX_LABELS = {
  VAT: 'VAT',
  EXCISE_DUTY: 'Excise Duty'
};

const FIELD_LABELS = {
  efrisCode: 'EFRIS Code',
  codeDescription: 'EFRIS Code Description',
  taxBenefits: 'Tax Benefits'
};

const NUMERIC = /^\d+(\.\d+)?$/;
const EIGHT_DIGIT = /^\d{8}$/;

const DESC_LIMIT = 200;
const BULK_CACHE_KEY = 'lsft-bulk-items';

const SlideDownTransition = React.forwardRef(function SlideDownTransition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const SlideUpTransition = React.forwardRef(function SlideUpTransition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function makeBlankItem(currency = 'UGX') {
  return {
    productType: 'GOODS',
    efrisCode: '',
    efrisDesc: '',
    hsCode: '',
    measureUnit: '',
    measureUnitCode: '',
    currency: currency || 'UGX',
    unitPrice: '',
    quantity: '',
    description: '',
    benefits: []
  };
}

function toLocalDate(iso) {
  if (!iso) return null;

  const [year, month, day] = String(iso).split('-').map(Number);
  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

function getTodayIso() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatDMY(iso) {
  const date = toLocalDate(iso);

  return date
    ? date.toLocaleDateString(undefined, {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : '—';
}

function fmt(value) {
  return value || value === 0 ? Number(value).toLocaleString('en-US') : '';
}

function parseAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}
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

  return parseAmount(record.unitPrice) * parseAmount(record.quantity);
}

function formatCurrencyAmount(currency, amount) {
  const safeCurrency = String(currency || '').trim();
  const safeAmount = Number.isFinite(Number(amount)) ? fmt(Number(amount)) : '—';

  return safeCurrency ? `${safeCurrency} ${safeAmount}` : safeAmount;
}
function normalizeProductItem(record) {
  if (!record) return null;

  const quantity = Number(record.quantity);
  const unitPrice = Number(record.unitPrice);

  return {
    ...record,
    itemType: record.itemType || 'Product',
    productType: record.productType || 'GOODS',
    efrisCode: String(record.efrisCode || '').trim(),
    hsCode: record.hsCode || '',
    codeDescription: record.codeDescription || record.efrisDesc || '',
    measureUnit: String(record.measureUnitCode || record.measureUnit || ''),
    currency: record.currency || '',
    unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
    quantity: Number.isFinite(quantity) ? quantity : 0,
    amount:
      typeof record.amount === 'number'
        ? record.amount
        : (Number.isFinite(unitPrice) ? unitPrice : 0) *
          (Number.isFinite(quantity) ? quantity : 0),
    description: record.description || '',
    benefits: Array.isArray(record.benefits) ? record.benefits : []
  };
}

function isValidProductItem(record) {
  if (!record) return false;

  const typeOk = String(record.itemType || '').toUpperCase() === 'PRODUCT';
  const quantity = Number(record.quantity);
  const unitPrice = Number(record.unitPrice);

  return (
    typeOk &&
    EIGHT_DIGIT.test(String(record.efrisCode || '')) &&
    String(record.measureUnit || record.measureUnitCode || '').trim() !== '' &&
    String(record.currency || '').trim() !== '' &&
    Number.isFinite(quantity) &&
    quantity > 0 &&
    Number.isFinite(unitPrice) &&
    unitPrice >= 0 &&
    Array.isArray(record.benefits) &&
    record.benefits.length === 1
  );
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

function buildEfrisHelper({
  efrisLoading,
  isValid,
  isInvalid,
  efrisErrorText,
  isEight,
  hasCode
}) {
  if (efrisLoading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'info.main' }}>
        <CircularProgress size={14} thickness={6} />
        <span>Validating…</span>
      </Box>
    );
  }

  if (isValid) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'success.main', fontWeight: 800 }}>
        <CheckCircleRoundedIcon fontSize="small" />
        <span>Code validated</span>
      </Box>
    );
  }

  if (isInvalid) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'error.main', fontWeight: 700 }}>
        <ErrorOutlineIcon fontSize="small" />
        <span>{efrisErrorText || (!isEight ? '8 digits required' : 'Invalid code')}</span>
      </Box>
    );
  }

  return hasCode ? '8 digits required' : 'Enter 8-digit EFRIS code';
}
function TransactionDetailsLocalSuppliesFirstTime({
  formData = {},
  setFormData,
  onNext,
  onBack,
  navigateToBulkUpload
}) {
  const theme = useTheme();
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down('sm'));

  const formPanelRef = useRef(null);
  const tableRef = useRef(null);
  const efrisSeqRef = useRef(0);
  const mountedRef = useRef(true);

const contractStartIso = String(formData?.contractDetails?.startDate || '').trim();
const contractEndIso = String(formData?.contractDetails?.endDate || '').trim();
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

const contractWindowPresent = Boolean(contractStartIso && contractEndIso);

  const todayIso = useMemo(() => getTodayIso(), []);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [countryOfUsage, setCountryOfUsage] = useState('');
  const [countryOfPerformance, setCountryOfPerformance] = useState('');

  const [units, setUnits] = useState([]);
  const [itemRecords, setItemRecords] = useState([]);
  const [itemForm, setItemForm] = useState(() => makeBlankItem(contractCurrency));
  const [itemEditIdx, setItemEditIdx] = useState(-1);

  const [attemptedNext, setAttemptedNext] = useState(false);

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

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error'
  });

  const showSnackbar = useCallback((message, severity = 'error') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  }, []);

  const closeSnackbar = useCallback((_event, reason) => {
    if (reason === 'clickaway') return;

    setSnackbar((current) => ({
      ...current,
      open: false
    }));
  }, []);

  const descByValue = useMemo(() => {
    const map = new Map();

    units.forEach((unit) => {
      map.set(String(unit.value), unit.description);
    });

    return map;
  }, [units]);

  const valueByDesc = useMemo(() => {
    const map = new Map();

    units.forEach((unit) => {
      map.set(unit.description, String(unit.value));
    });

    return map;
  }, [units]);

  const unitOptions = useMemo(
    () =>
      units.map((unit) => ({
        value: String(unit.value),
        label: unit.description
      })),
    [units]
  );

  const efrisCodeTrimmed = String(itemForm.efrisCode || '').trim();
  const isEight = EIGHT_DIGIT.test(efrisCodeTrimmed);
  const isInvalid = Boolean(efrisCodeTrimmed) && (!isEight || efrisError);
  const isValid =
    Boolean(efrisCodeTrimmed) &&
    isEight &&
    efrisValidated &&
    !efrisError &&
    !efrisLoading;

  const computedAmount = useMemo(() => {
    const unitPrice = parseFloat(itemForm.unitPrice);
    const quantity = parseFloat(itemForm.quantity);

    return Number.isFinite(unitPrice) && Number.isFinite(quantity) ? unitPrice * quantity : 0;
  }, [itemForm.unitPrice, itemForm.quantity]);

  const descLen = description.length;
  const itemDescLen = itemForm.description.length;

  const dateWindowValid = useMemo(() => {
    if (!startDate || !endDate) return true;

    const start = toLocalDate(startDate);
    const end = toLocalDate(endDate);

    if (!start || !end) return false;

    return end >= start;
  }, [startDate, endDate]);

  const txWithinContract = useMemo(() => {
    if (!contractWindowPresent) return true;

    const txStart = startDate ? toLocalDate(startDate) : null;
    const txEnd = endDate ? toLocalDate(endDate) : null;

    const contractStart = toLocalDate(contractStartIso);
    const contractEnd = toLocalDate(contractEndIso);

    if (!contractStart || !contractEnd) return true;

    const startOk = !txStart || (txStart >= contractStart && txStart <= contractEnd);
    const endOk = !txEnd || (txEnd >= contractStart && txEnd <= contractEnd);

    return startOk && endOk;
  }, [contractWindowPresent, contractStartIso, contractEndIso, startDate, endDate]);

  const startNotFuture = useMemo(() => {
    if (!startDate) return true;

    const start = toLocalDate(startDate);
    const today = toLocalDate(todayIso);

    return !start || !today ? true : start <= today;
  }, [startDate, todayIso]);

  const startDateMaxIso = useMemo(() => {
    if (!contractEndIso) return todayIso;

    const contractEnd = toLocalDate(contractEndIso);
    const today = toLocalDate(todayIso);

    return contractEnd && today && contractEnd < today ? contractEndIso : todayIso;
  }, [contractEndIso, todayIso]);

  const windowDays = useMemo(() => {
    if (!startDate || !endDate) return null;

    const start = toLocalDate(startDate);
    const end = toLocalDate(endDate);

    if (!start || !end || end < start) return null;

    const ms = end.getTime() - start.getTime();
    return Math.round(ms / (1000 * 60 * 60 * 24)) + 1;
  }, [startDate, endDate]);

  const currencies = useMemo(
    () => Array.from(new Set(itemRecords.map((record) => record.currency).filter(Boolean))),
    [itemRecords]
  );

const grandTotal = useMemo(
  () =>
    itemRecords.reduce((sum, record) => {
      return sum + getRecordAmount(record);
    }, 0),
  [itemRecords]
);

const grandTotalExcludingEditedRow = useMemo(
  () =>
    itemRecords.reduce((sum, record, index) => {
      if (index === itemEditIdx) return sum;
      return sum + getRecordAmount(record);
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
    (record) =>
      String(record.currency || '').trim().toUpperCase() !==
      String(contractCurrency || '').trim().toUpperCase()
  );
}, [contractCurrency, itemRecords, shouldLockTransactionCurrency]);

  const periodPresent = Boolean(startDate && endDate);

 const mainValid =
  itemRecords.length > 0 &&
  periodPresent &&
  dateWindowValid &&
  txWithinContract &&
  startNotFuture &&
  contractWindowPresent &&
  !totalExceedsContractAmount &&
  !itemCurrencyMismatch;

  const efrisHelperNode = useMemo(
    () =>
      buildEfrisHelper({
        efrisLoading,
        isValid,
        isInvalid,
        efrisErrorText,
        isEight,
        hasCode: Boolean(efrisCodeTrimmed)
      }),
    [efrisLoading, isValid, isInvalid, efrisErrorText, isEight, efrisCodeTrimmed]
  );

  const syncTransactionDetailsToPayload = useCallback(
    (updatedItems = itemRecords) => {
      setFormData((previous) => ({
        ...(previous || {}),
        transactionDetails: {
          ...(previous?.transactionDetails || {}),
          description,
          transactionStartDate: startDate,
          transactionEndDate: endDate,
          countryOfUsage,
          countryOfPerformance,
          isFirstTimeImport: 'Y',
          transactionItems: updatedItems
        }
      }));
    },
    [
      countryOfPerformance,
      countryOfUsage,
      description,
      endDate,
      itemRecords,
      setFormData,
      startDate
    ]
  );

  const resetItemForm = useCallback(() => {
    setItemForm(makeBlankItem(contractCurrency));
    setItemEditIdx(-1);
    setEfrisLoading(false);
    setEfrisError(false);
    setEfrisErrorText('');
    setEfrisValidated(false);
  }, [contractCurrency]);

  const resetHeader = useCallback(() => {
    setStartDate('');
    setEndDate('');
    setDescription('');
    setCountryOfUsage('');
    setCountryOfPerformance('');
    setAttemptedNext(false);
  }, []);

  const handleCopy = useCallback(
    async (value, label = 'Value') => {
      const copied = await copyText(value);
      showSnackbar(
        copied ? `${label} copied.` : `Could not copy ${label.toLowerCase()}.`,
        copied ? 'info' : 'error'
      );
    },
    [showSnackbar]
  );

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      efrisSeqRef.current += 1;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getMeasureUnits(controller.signal)
      .then((data) => {
        if (!mountedRef.current) return;
        setUnits(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        if (error?.name === 'AbortError' || error?.code === 'ERR_CANCELED') return;
        console.error('[TransactionDetailsLocalSuppliesFirstTime] getMeasureUnits error:', error);
        showSnackbar('Could not load measure units. Please refresh and try again.', 'error');
      });

    return () => controller.abort();
  }, [showSnackbar]);

  useEffect(() => {
    setItemForm((current) => {
      if (String(current.currency || '').trim()) return current;

      return {
        ...current,
        currency: contractCurrency || 'UGX'
      };
    });
  }, [contractCurrency]);

  useEffect(() => {
    const transactionDetails = formData?.transactionDetails;
    if (!transactionDetails) return;

    setStartDate(transactionDetails.transactionStartDate || '');
    setEndDate(transactionDetails.transactionEndDate || '');
    setDescription(transactionDetails.description || '');
    setCountryOfUsage(transactionDetails.countryOfUsage || '');
    setCountryOfPerformance(transactionDetails.countryOfPerformance || '');

    const incomingItems = Array.isArray(transactionDetails.transactionItems)
      ? transactionDetails.transactionItems
      : [];

    const validProducts = incomingItems
      .map(normalizeProductItem)
      .filter(Boolean)
      .filter(isValidProductItem);

    setItemRecords(validProducts);
  }, [formData?.transactionDetails]);

  useEffect(() => {
    const raw = localStorage.getItem(BULK_CACHE_KEY);
    if (!raw) return;

    try {
      const bulk = JSON.parse(raw);
      const validBulk = Array.isArray(bulk)
        ? bulk.map(normalizeProductItem).filter(Boolean).filter(isValidProductItem)
        : [];

     if (validBulk.length > 0) {
  const normalizedBulk = shouldLockTransactionCurrency
    ? validBulk.map((record) => ({
        ...record,
        currency: contractCurrency
      }))
    : validBulk;

  const bulkTotal = normalizedBulk.reduce(
    (sum, record) => sum + getRecordAmount(record),
    0
  );

  if (
    hasContractAmountLimit &&
    exceedsMoneyLimit(bulkTotal, contractAmountLimit)
  ) {
    showSnackbar(
      `Bulk upload total ${formatCurrencyAmount(
        contractCurrency,
        bulkTotal
      )} exceeds the contract amount ${formatCurrencyAmount(
        contractCurrency,
        contractAmountLimit
      )}.`,
      'error'
    );
    return;
  }

  setItemRecords(normalizedBulk);

  setFormData((previous) => ({
    ...(previous || {}),
    transactionDetails: {
      ...(previous?.transactionDetails || {}),
      transactionItems: normalizedBulk
    }
  }));

  showSnackbar(`${normalizedBulk.length} bulk item(s) loaded.`, 'success');
}
    } catch (error) {
      console.error('[TransactionDetailsLocalSuppliesFirstTime] Invalid bulk cache:', error);
      showSnackbar('Bulk upload cache could not be loaded.', 'warning');
    } finally {
      localStorage.removeItem(BULK_CACHE_KEY);
    }
}, [
  contractAmountLimit,
  contractCurrency,
  hasContractAmountLimit,
  setFormData,
  shouldLockTransactionCurrency,
  showSnackbar
]);

  useEffect(() => {
    const code = efrisCodeTrimmed;

    if (!code || !EIGHT_DIGIT.test(code)) {
      setEfrisLoading(false);
      setEfrisError(false);
      setEfrisErrorText('');
      setEfrisValidated(false);

      setItemForm((current) => {
        if (!current.efrisDesc && !current.hsCode) return current;

        return {
          ...current,
          efrisDesc: '',
          hsCode: ''
        };
      });

      return undefined;
    }

    const requestSeq = efrisSeqRef.current + 1;
    efrisSeqRef.current = requestSeq;

    let cancelled = false;

    setEfrisLoading(true);
    setEfrisError(false);
    setEfrisErrorText('');
    setEfrisValidated(false);

    const timer = window.setTimeout(async () => {
      try {
        const data = await ApplicationsApis.getEfrisCodeDesc(code);

        if (cancelled || !mountedRef.current || efrisSeqRef.current !== requestSeq) return;

        const name =
          data?.commodityCategoryName ||
          data?.description ||
          data?.name ||
          '';

        const hs =
          data?.hsCode ||
          data?.commodityCategoryCode ||
          data?.code ||
          '';

        if (!name) {
          setItemForm((current) => ({
            ...current,
            efrisDesc: '',
            hsCode: ''
          }));

          setEfrisError(true);
          setEfrisErrorText('EFRIS code not found. Please check the 8-digit code.');
          setEfrisValidated(false);
          return;
        }

        setItemForm((current) => ({
          ...current,
          efrisDesc: name,
          hsCode: hs
        }));

        setEfrisError(false);
        setEfrisErrorText('');
        setEfrisValidated(true);
      } catch (error) {
        if (cancelled || !mountedRef.current || efrisSeqRef.current !== requestSeq) return;

        setItemForm((current) => ({
          ...current,
          efrisDesc: '',
          hsCode: ''
        }));

        setEfrisError(true);
        setEfrisErrorText(
          String(error?.message || '').includes('404')
            ? 'EFRIS code not found.'
            : 'Could not validate EFRIS code. Try again.'
        );
        setEfrisValidated(false);
      } finally {
        if (!cancelled && mountedRef.current && efrisSeqRef.current === requestSeq) {
          setEfrisLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [efrisCodeTrimmed]);

  const validateItem = useCallback(() => {
    if (!itemForm.efrisCode) {
      showSnackbar('EFRIS code is required.');
      return false;
    }

    if (!EIGHT_DIGIT.test(itemForm.efrisCode)) {
      showSnackbar('EFRIS code must be 8 digits.');
      return false;
    }

    if (efrisLoading) {
      showSnackbar('Please wait for EFRIS validation to complete.');
      return false;
    }

    if (!efrisValidated) {
      showSnackbar(efrisErrorText || 'EFRIS code not found or not validated.');
      return false;
    }

    if (!itemForm.measureUnitCode) {
      showSnackbar('Measure Unit is required.');
      return false;
    }

    if (itemForm.description && itemForm.description.length > DESC_LIMIT) {
      showSnackbar(`Item description must not exceed ${DESC_LIMIT} characters.`);
      return false;
    }

    if (!itemForm.currency) {
      showSnackbar('Currency is required.');
      return false;
    }
if (
  shouldLockTransactionCurrency &&
  String(itemForm.currency || '').trim().toUpperCase() !==
    String(contractCurrency || '').trim().toUpperCase()
) {
  showSnackbar(
    `Transaction item currency must match the contract currency ${contractCurrency}.`,
    'error'
  );
  return false;
}
    if (itemForm.unitPrice === '' || !NUMERIC.test(String(itemForm.unitPrice))) {
      showSnackbar('Unit Price must be numeric.');
      return false;
    }

    if (!itemForm.quantity || !NUMERIC.test(String(itemForm.quantity))) {
      showSnackbar('Quantity must be numeric.');
      return false;
    }

    if (Number(itemForm.quantity) <= 0) {
      showSnackbar('Quantity must be greater than zero.');
      return false;
    }

    if (Number(itemForm.unitPrice) < 0) {
      showSnackbar('Unit Price cannot be negative.');
      return false;
    }
if (hasContractAmountLimit && candidateExceedsContractAmount) {
  showSnackbar(
    `Transaction total ${formatCurrencyAmount(
      contractCurrency,
      candidateGrandTotal
    )} exceeds the contract amount ${formatCurrencyAmount(
      contractCurrency,
      contractAmountLimit
    )}. Reduce the unit price, quantity, or remove another item.`,
    'error'
  );
  return false;
}
    if (!Array.isArray(itemForm.benefits) || itemForm.benefits.length !== 1) {
      showSnackbar('Select exactly one Tax Type.');
      return false;
    }

    return true;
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
  shouldLockTransactionCurrency,
  showSnackbar
]);
useEffect(() => {
  if (!shouldLockTransactionCurrency || !contractCurrency) return;

  setItemForm((current) => {
    if (String(current.currency || '').trim() === contractCurrency) return current;

    return {
      ...current,
      currency: contractCurrency
    };
  });
}, [contractCurrency, shouldLockTransactionCurrency]);
useEffect(() => {
  if (!shouldLockTransactionCurrency || !contractCurrency || !itemRecords.length) return;

  const hasMismatch = itemRecords.some(
    (record) =>
      String(record.currency || '').trim().toUpperCase() !==
      String(contractCurrency || '').trim().toUpperCase()
  );

  if (!hasMismatch) return;

  const normalizedRecords = itemRecords.map((record) => ({
    ...record,
    currency: contractCurrency
  }));

  setItemRecords(normalizedRecords);

  setFormData((previous) => ({
    ...(previous || {}),
    transactionDetails: {
      ...(previous?.transactionDetails || {}),
      transactionItems: normalizedRecords
    }
  }));
}, [
  contractCurrency,
  itemRecords,
  setFormData,
  shouldLockTransactionCurrency
]);
  const pushRow = useCallback(() => {
    if (!validateItem()) return;

    const row = {
      itemType: 'Product',
      productType: itemForm.productType,
      efrisCode: itemForm.efrisCode.trim(),
      hsCode: itemForm.hsCode,
      codeDescription: itemForm.efrisDesc,
      measureUnit: String(itemForm.measureUnitCode || ''),
      currency: shouldLockTransactionCurrency ? contractCurrency : itemForm.currency,
      unitPrice: Number(itemForm.unitPrice) || 0,
      quantity: Number(itemForm.quantity) || 0,
      amount: computedAmount,
      description: itemForm.description,
      contractCurrency,
shouldLockTransactionCurrency,
      benefits: [...itemForm.benefits]
    };

    const updatedRecords = [...itemRecords];

    if (itemEditIdx === -1) {
      updatedRecords.push(row);
    } else {
      updatedRecords[itemEditIdx] = row;
    }

    setItemRecords(updatedRecords);
    syncTransactionDetailsToPayload(updatedRecords);

    showSnackbar(itemEditIdx === -1 ? 'Item added.' : 'Item updated.', 'success');
    resetItemForm();
  }, [
    computedAmount,
    itemEditIdx,
    itemForm,
    itemRecords,
    resetItemForm,
    showSnackbar,
    syncTransactionDetailsToPayload,
    validateItem
  ]);

  const editRow = useCallback(
    (index) => {
      const record = itemRecords[index];
      if (!record) return;

      const rawMeasureUnit = String(record.measureUnit || '');
      const measureUnitCode =
        record.measureUnitCode ||
        (descByValue.has(rawMeasureUnit) ? rawMeasureUnit : valueByDesc.get(rawMeasureUnit)) ||
        '';

      setItemForm({
        productType: record.productType || 'GOODS',
        efrisCode: record.efrisCode || '',
        efrisDesc: record.codeDescription || '',
        hsCode: record.hsCode || '',
        measureUnitCode,
        measureUnit: measureUnitCode ? descByValue.get(measureUnitCode) || '' : '',
        currency: shouldLockTransactionCurrency
  ? contractCurrency
  : record.currency || contractCurrency || 'UGX',
  shouldLockTransactionCurrency,
        unitPrice: String(record.unitPrice ?? ''),
        quantity: String(record.quantity ?? ''),
        description: record.description || '',
        benefits: Array.isArray(record.benefits) ? [...record.benefits] : []
      });

      setItemEditIdx(index);
      setEfrisError(false);
      setEfrisErrorText('');
      setEfrisValidated(Boolean(record.efrisCode && record.codeDescription));

      formPanelRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    },
    [contractCurrency, descByValue, itemRecords, valueByDesc]
  );

  const deleteRow = useCallback(() => {
    if (deleteIdx === null) return;

    const updated = itemRecords.filter((_, index) => index !== deleteIdx);

    setItemRecords(updated);
    syncTransactionDetailsToPayload(updated);

    setDeleteOpen(false);
    setDeleteIdx(null);

    showSnackbar('Record deleted.', 'info');
  }, [deleteIdx, itemRecords, showSnackbar, syncTransactionDetailsToPayload]);

  const handleViewRow = useCallback((row) => {
    setViewItem(row);
    setViewOpen(true);
  }, []);

  const handleProceed = useCallback(() => {
    setAttemptedNext(true);

    if (!contractWindowPresent) {
      showSnackbar('Contract period is missing. Please go back and enter Contract Start/End dates.');
      return;
    }

    if (!startDate || !endDate) {
      showSnackbar('Transaction period is required: select Start Date and End Date.');
      return;
    }

    if (!startNotFuture) {
      showSnackbar(
        `Transaction Start Date cannot be after today (${formatDMY(todayIso)}). This is required for EFRIS processing.`
      );
      return;
    }

    if (!dateWindowValid) {
      showSnackbar('End date cannot be before start date.');
      return;
    }

    if (!txWithinContract) {
      showSnackbar(
        `Transaction dates must fall within the Contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)}).`
      );
      return;
    }

    if (itemRecords.length < 1) {
      showSnackbar('Add at least one item.');
      return;
    }
if (itemCurrencyMismatch) {
  showSnackbar(
    `All transaction items must use the contract currency ${contractCurrency}.`,
    'error'
  );
  return;
}

if (totalExceedsContractAmount) {
  showSnackbar(
    `Transaction total ${formatCurrencyAmount(
      contractCurrency,
      grandTotal
    )} exceeds the contract amount ${formatCurrencyAmount(
      contractCurrency,
      contractAmountLimit
    )}.`,
    'error'
  );
  return;
}
    syncTransactionDetailsToPayload(itemRecords);
    setProceedOpen(true);
  }, [
    contractEndIso,
    contractStartIso,
    contractWindowPresent,
    dateWindowValid,
    endDate,
    itemRecords,
    showSnackbar,
    startDate,
    startNotFuture,
    syncTransactionDetailsToPayload,
    todayIso,
	contractAmountLimit,
contractCurrency,
grandTotal,
itemCurrencyMismatch,
totalExceedsContractAmount,
    txWithinContract
  ]);

  const handleConfirmProceed = useCallback(() => {
    setProceedOpen(false);
    onNext?.();
  }, [onNext]);

  const handleBulkUpload = useCallback(() => {
    syncTransactionDetailsToPayload(itemRecords);
    navigateToBulkUpload?.();
  }, [itemRecords, navigateToBulkUpload, syncTransactionDetailsToPayload]);

  const handleItemPanelKeyDown = useCallback(
    (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        pushRow();
      }
    },
    [pushRow]
  );

  const copyLineSummary = useCallback(async () => {
    const summary = `${itemForm.productType} • ${itemForm.efrisCode || 'No EFRIS'} • ${
      itemForm.measureUnit || 'No unit'
    } • ${itemForm.currency || 'No currency'} ${itemForm.unitPrice || 0} × ${
      itemForm.quantity || 0
    }`;

    await handleCopy(summary, 'Line summary');
  }, [handleCopy, itemForm]);

  const statusMessage = useMemo(() => {
    if (!contractWindowPresent) return 'Contract period missing';
    if (!periodPresent) return 'Transaction period pending';
    if (!dateWindowValid) return 'Fix date window';
    if (!startNotFuture) return 'Start date cannot be future';
    if (!txWithinContract) return 'Dates outside contract';
   if (itemRecords.length < 1) return 'Add at least one item';
if (itemCurrencyMismatch) return `Use contract currency ${contractCurrency}`;
if (totalExceedsContractAmount) return 'Total exceeds contract amount';
return 'Ready to continue';
  }, [
    contractWindowPresent,
    dateWindowValid,
    itemRecords.length,
    periodPresent,
    startNotFuture,
    contractCurrency,
itemCurrencyMismatch,
totalExceedsContractAmount,
    txWithinContract
  ]);

  return (
    <>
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
              <LocalShippingIcon />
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
                Transaction Details · Local Supplies First-Time
              </Typography>

              <Typography
                sx={{
                  mt: 0.35,
                  color: COLORS.muted,
                  fontSize: 13.5,
                  lineHeight: 1.55
                }}
              >
                Capture the transaction period, usage classification, EFRIS item details, and exemption tax type.
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ flex: 1 }} />

          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <Button
              size="small"
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={resetHeader}
              sx={utilityButtonSx}
            >
              Reset Header
            </Button>

            <Button
              size="small"
              variant="outlined"
              startIcon={<UploadFileOutlinedIcon />}
              onClick={handleBulkUpload}
              sx={utilityButtonSx}
            >
              Bulk Upload
            </Button>

            <Button
              size="small"
              variant="outlined"
              startIcon={<ChecklistIcon />}
              onClick={() =>
                tableRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                })
              }
              disabled={itemRecords.length === 0}
              sx={utilityButtonSx}
            >
              Review Items
            </Button>

            <Button
              size="small"
              variant="outlined"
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

       <TransactionSummary
  contractStartIso={contractStartIso}
  contractEndIso={contractEndIso}
  startDate={startDate}
  endDate={endDate}
  windowDays={windowDays}
  itemCount={itemRecords.length}
  grandTotal={grandTotal}
  currency={contractCurrency}
  statusMessage={statusMessage}
  mainValid={mainValid}
  contractAmountLimit={contractAmountLimit}
  hasContractAmountLimit={hasContractAmountLimit}
  contractRemainingAmount={contractRemainingAmount}
  totalExceedsContractAmount={totalExceedsContractAmount}
/>

        {!dateWindowValid && (
          <Alert
            severity="warning"
            icon={<WarningAmberRoundedIcon />}
            sx={{
              mb: 2,
              borderRadius: 2.5,
              backgroundColor: alpha(COLORS.warning, 0.08),
              border: `1px solid ${alpha(COLORS.warning, 0.25)}`
            }}
          >
            End date cannot be before start date.
          </Alert>
        )}

        {contractWindowPresent && !txWithinContract && (
          <Alert
            severity="warning"
            sx={{
              mb: 2,
              borderRadius: 2.5,
              backgroundColor: alpha(COLORS.warning, 0.08),
              border: `1px solid ${alpha(COLORS.warning, 0.25)}`
            }}
          >
            Transaction dates must fall within the contract period: {formatDMY(contractStartIso)} →{' '}
            {formatDMY(contractEndIso)}.
          </Alert>
        )}

        {!contractWindowPresent && (
          <Alert
            severity="warning"
            sx={{
              mb: 2,
              borderRadius: 2.5,
              backgroundColor: alpha(COLORS.warning, 0.08),
              border: `1px solid ${alpha(COLORS.warning, 0.25)}`
            }}
          >
            Contract period is missing. Go back and enter contract start and end dates before continuing.
          </Alert>
        )}
{hasContractAmountLimit && (
  <Alert
    severity={totalExceedsContractAmount ? 'error' : 'info'}
    icon={totalExceedsContractAmount ? <WarningAmberRoundedIcon /> : <PaidOutlinedIcon />}
    sx={{
      mb: 2,
      borderRadius: 2.5,
      backgroundColor: totalExceedsContractAmount
        ? alpha(COLORS.danger, 0.08)
        : alpha(COLORS.blue, 0.06),
      border: `1px solid ${
        totalExceedsContractAmount
          ? alpha(COLORS.danger, 0.25)
          : alpha(COLORS.blue, 0.16)
      }`
    }}
  >
    Contract amount validation is active. Transaction total is{' '}
    <strong>{formatCurrencyAmount(contractCurrency, grandTotal)}</strong> against contract amount{' '}
    <strong>{formatCurrencyAmount(contractCurrency, contractAmountLimit)}</strong>.
    {!totalExceedsContractAmount && (
      <>
        {' '}Remaining balance:{' '}
        <strong>{formatCurrencyAmount(contractCurrency, contractRemainingAmount)}</strong>.
      </>
    )}
  </Alert>
)}

{itemCurrencyMismatch && (
  <Alert
    severity="error"
    sx={{
      mb: 2,
      borderRadius: 2.5,
      backgroundColor: alpha(COLORS.danger, 0.08),
      border: `1px solid ${alpha(COLORS.danger, 0.25)}`
    }}
  >
    One or more transaction items use a currency different from the contract currency{' '}
    <strong>{contractCurrency}</strong>. Correct the items before proceeding.
  </Alert>
)}
        <HeaderPanel
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          description={description}
          setDescription={setDescription}
          countryOfUsage={countryOfUsage}
          setCountryOfUsage={setCountryOfUsage}
          countryOfPerformance={countryOfPerformance}
          setCountryOfPerformance={setCountryOfPerformance}
          contractStartIso={contractStartIso}
          contractEndIso={contractEndIso}
          contractWindowPresent={contractWindowPresent}
          attemptedNext={attemptedNext}
          dateWindowValid={dateWindowValid}
          txWithinContract={txWithinContract}
          startNotFuture={startNotFuture}
          todayIso={todayIso}
          startDateMaxIso={startDateMaxIso}
          descLen={descLen}
        />

        <Divider sx={{ my: 2.5, borderColor: COLORS.line }} />

        <Paper
          ref={formPanelRef}
          elevation={0}
          onKeyDown={handleItemPanelKeyDown}
          sx={{
            p: {
              xs: 1.5,
              sm: 2
            },
            mb: 3,
            borderRadius: 3,
            border: `1px solid ${COLORS.line}`,
            backgroundColor: COLORS.surface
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
                {itemEditIdx === -1 ? 'Add Good / Service Record' : 'Editing Record'}
              </Typography>

              <Typography
                sx={{
                  mt: 0.35,
                  color: COLORS.muted,
                  fontSize: 13.2,
                  lineHeight: 1.55
                }}
              >
                Validate the EFRIS code first, then classify the measure unit, currency, quantity, and tax exemption type.
              </Typography>
            </Box>

            {itemEditIdx !== -1 && (
              <Chip
                label="Editing"
                color="warning"
                size="small"
                sx={chipSx}
              />
            )}

            <Button
              size="small"
              variant="text"
              startIcon={<RestartAltIcon />}
              onClick={resetItemForm}
              sx={utilityButtonSx}
            >
              Clear
            </Button>
          </Stack>

          <Grid container spacing={1.5}>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <InputLabel id="product-type-label">Product Type</InputLabel>
                <Select
                  labelId="product-type-label"
                  label="Product Type"
                  value={itemForm.productType}
                  onChange={(event) =>
                    setItemForm((current) => ({
                      ...current,
                      productType: event.target.value
                    }))
                  }
                >
                  {PRODUCT_TYPES.map(({ value, label }) => (
                    <MenuItem key={value} value={value}>
                      {label}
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
                  setItemForm((current) => ({
                    ...current,
                    efrisCode: event.target.value.replace(/\D/g, '').slice(0, 8)
                  }))
                }
                inputProps={{
                  inputMode: 'numeric',
                  pattern: '\\d*',
                  maxLength: 8,
                  'aria-live': 'polite'
                }}
                error={isInvalid}
                helperText={efrisHelperNode}
                FormHelperTextProps={{
                  component: 'div',
                  sx: {
                    m: 0,
                    mt: 0.5
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      {efrisLoading ? (
                        <CircularProgress size={16} thickness={6} />
                      ) : isValid ? (
                        <CheckCircleRoundedIcon color="success" fontSize="small" />
                      ) : isInvalid ? (
                        <ErrorOutlineIcon color="error" fontSize="small" />
                      ) : null}
                    </InputAdornment>
                  )
                }}
                sx={{
                  ...fieldSx,
                  '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
                    borderColor: isValid
                      ? 'success.main'
                      : isInvalid
                        ? 'error.main'
                        : COLORS.line
                  },
                  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: isValid
                      ? 'success.main'
                      : isInvalid
                        ? 'error.main'
                        : COLORS.blue
                  },
                  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: isValid
                      ? 'success.main'
                      : isInvalid
                        ? 'error.main'
                        : COLORS.blue,
                    borderWidth: 1.5
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                size="small"
                label="EFRIS Description"
                fullWidth
                value={itemForm.efrisDesc}
                InputProps={{
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <DescriptionIcon fontSize="small" />
                    </InputAdornment>
                  )
                }}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                size="small"
                label="Item Description"
                multiline
                rows={2}
                fullWidth
                value={itemForm.description}
                inputProps={{ maxLength: DESC_LIMIT }}
                onChange={(event) => {
                  const value = String(event.target.value || '').slice(0, DESC_LIMIT);

                  setItemForm((current) => ({
                    ...current,
                    description: value
                  }));
                }}
                helperText={`${itemDescLen}/${DESC_LIMIT}`}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Autocomplete
                size="small"
                fullWidth
                options={unitOptions}
                getOptionLabel={(option) => option?.label || ''}
                value={
                  unitOptions.find((option) => option.value === String(itemForm.measureUnitCode || '')) ||
                  null
                }
                onChange={(_event, newValue) => {
                  const code = newValue?.value || '';
                  const label = newValue?.label || '';

                  setItemForm((current) => ({
                    ...current,
                    measureUnitCode: code,
                    measureUnit: label
                  }));
                }}
                isOptionEqualToValue={(option, value) => option.value === (value?.value || value)}
                renderOption={(props, option) => {
                  const { key, ...rest } = props;

                  return (
                    <li key={key} {...rest}>
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="body2">{option.label}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Code: {option.value}
                        </Typography>
                      </Box>
                    </li>
                  );
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Measure Unit"
                    required
                    error={!itemForm.measureUnitCode}
                    helperText={!itemForm.measureUnitCode ? 'This field is required' : ' '}
                    sx={fieldSx}
                  />
                )}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
             <FormControl
  fullWidth
  size="small"
  error={
    !itemForm.currency ||
    (shouldLockTransactionCurrency &&
      String(itemForm.currency || '').trim().toUpperCase() !==
        String(contractCurrency || '').trim().toUpperCase())
  }
  sx={fieldSx}
>
                <InputLabel id="currency-label">Currency</InputLabel>
                <Select
                  labelId="currency-label"
                  label="Currency"
                  value={itemForm.currency}
                   disabled={shouldLockTransactionCurrency}
                  onChange={(event) =>
                    setItemForm((current) => ({
                      ...current,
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
               {!itemForm.currency && <FormHelperText>Currency is required</FormHelperText>}

{shouldLockTransactionCurrency && itemForm.currency && (
  <FormHelperText>
    Locked to contract currency because contract amount validation is active.
  </FormHelperText>
)}
              </FormControl>
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField
                size="small"
                label="Unit Price"
                type="number"
                fullWidth
                required
                value={itemForm.unitPrice}
                error={itemForm.unitPrice === ''}
                helperText={itemForm.unitPrice === '' ? 'Unit price is required' : ' '}
                onChange={(event) =>
                  setItemForm((current) => ({
                    ...current,
                    unitPrice: event.target.value
                  }))
                }
                inputProps={{
                  min: 0,
                  step: 'any'
                }}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField
                size="small"
                label="Quantity"
                type="number"
                fullWidth
                required
                value={itemForm.quantity}
                error={!itemForm.quantity}
                helperText={!itemForm.quantity ? 'Provide quantity' : ' '}
                onChange={(event) =>
                  setItemForm((current) => ({
                    ...current,
                    quantity: event.target.value
                  }))
                }
                inputProps={{
                  min: 0,
                  step: 'any'
                }}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={3}>
            <TextField
  size="small"
  label="Amount"
  fullWidth
  value={fmt(computedAmount)}
  error={candidateExceedsContractAmount}
  helperText={
    candidateExceedsContractAmount
      ? `Saving this item would make the transaction total exceed ${formatCurrencyAmount(
          contractCurrency,
          contractAmountLimit
        )}.`
      : hasContractAmountLimit
        ? `Projected total: ${formatCurrencyAmount(contractCurrency, candidateGrandTotal)}`
        : ' '
  }
  InputProps={{
    readOnly: true,
    startAdornment: (
      <InputAdornment position="start">
        <PaidOutlinedIcon fontSize="small" />
      </InputAdornment>
    )
  }}
  sx={fieldSx}
/>
            </Grid>

            <Grid item xs={12}>
              <FormControl
                fullWidth
                size="small"
                error={!itemForm.benefits || itemForm.benefits.length !== 1}
                sx={fieldSx}
              >
                <InputLabel id="tax-type-label">Tax Type for Exemption</InputLabel>
                <Select
                  labelId="tax-type-label"
                  label="Tax Type for Exemption"
                  value={itemForm.benefits?.[0] ?? ''}
                  onChange={(event) =>
                    setItemForm((current) => ({
                      ...current,
                      benefits: event.target.value ? [event.target.value] : []
                    }))
                  }
                >
                  {TAX_OPTIONS.map((tax) => (
                    <MenuItem key={tax} value={tax}>
                      {TAX_LABELS[tax] || tax}
                    </MenuItem>
                  ))}
                </Select>
                {(!itemForm.benefits || itemForm.benefits.length !== 1) && (
                  <FormHelperText>Select exactly one tax type</FormHelperText>
                )}
              </FormControl>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2, borderColor: COLORS.line }} />

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1,
              flexWrap: 'wrap'
            }}
          >
            <Tooltip title="Copy line summary">
              <span>
                <Button
                  variant="text"
                  startIcon={<ContentCopyIcon />}
                  onClick={copyLineSummary}
                  disabled={!itemForm.efrisCode}
                  sx={utilityButtonSx}
                >
                  Copy
                </Button>
              </span>
            </Tooltip>

            <Button
              variant="contained"
              onClick={pushRow}
              startIcon={itemEditIdx !== -1 ? <EditIcon /> : <CheckCircleRoundedIcon />}
              disabled={efrisLoading || !efrisValidated}
              sx={{
                minWidth: 150,
                minHeight: 42,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 900,
                backgroundColor: COLORS.blue,
                boxShadow: `0 10px 22px ${alpha(COLORS.blue, 0.18)}`,
                '&:hover': {
                  backgroundColor: COLORS.navy
                },
                '&.Mui-disabled': {
                  backgroundColor: alpha(COLORS.blue, 0.28),
                  color: alpha('#FFFFFF', 0.82)
                }
              }}
            >
              {itemEditIdx === -1 ? 'Add Record' : 'Save Changes'}
            </Button>
          </Box>

          <Typography
            sx={{
              mt: 1,
              color: COLORS.muted,
              fontSize: 12.2,
              textAlign: 'right'
            }}
          >
            Tip: press Ctrl + Enter to save the current line.
          </Typography>
        </Paper>

        <Box ref={tableRef}>
          {itemRecords.length ? (
          <TransactionsTableLocalSuppliesFirstTime
  itemRecords={itemRecords}
  contractAmountLimit={hasContractAmountLimit ? contractAmountLimit : null}
  contractCurrency={contractCurrency}
  onEditRow={editRow}
  onViewRow={handleViewRow}
  onDeleteRow={(index) => {
    setDeleteIdx(index);
    setDeleteOpen(true);
  }}
/>
          ) : (
            <EmptyItemsState
              onAdd={() =>
                formPanelRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                })
              }
            />
          )}
        </Box>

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
            onClick={onBack}
            startIcon={<ArrowBackRoundedIcon />}
            sx={footerButtonSx}
          >
            Back
          </Button>

          <Tooltip title={!mainValid ? statusMessage : ''}>
            <span>
              <Button
                variant="contained"
                disabled={!mainValid}
                onClick={handleProceed}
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

        <Divider sx={{ my: 2.5, borderColor: COLORS.line }} />

        <TransactionRecordDialog
          open={viewOpen}
          onClose={() => setViewOpen(false)}
          record={viewItem}
          title="Transaction Record Details"
          FIELD_LABELS={FIELD_LABELS}
          TAX_LABELS={TAX_LABELS}
          applicationPurpose={formData?.applicationPurpose}
        />

        <DeleteConfirmDialog
          open={deleteOpen}
          onClose={() => {
            setDeleteOpen(false);
            setDeleteIdx(null);
          }}
          onConfirm={deleteRow}
        />

       <ProceedConfirmDialog
  open={proceedOpen}
  onClose={() => setProceedOpen(false)}
  onConfirm={handleConfirmProceed}
  itemCount={itemRecords.length}
  startDate={startDate}
  endDate={endDate}
  currencies={currencies}
  grandTotal={grandTotal}
  contractCurrency={contractCurrency}
  contractAmountLimit={hasContractAmountLimit ? contractAmountLimit : null}
/>

        <InfoDialog
          open={infoOpen}
          fullScreen={fullScreenDialog}
          onClose={() => setInfoOpen(false)}
        />
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={closeSnackbar}
        TransitionComponent={SlideDownTransition}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            width: '100%',
            fontWeight: 700,
            borderRadius: 2
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

function HeaderPanel({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  description,
  setDescription,
  countryOfUsage,
  setCountryOfUsage,
  countryOfPerformance,
  setCountryOfPerformance,
  contractStartIso,
  contractEndIso,
  contractWindowPresent,
  attemptedNext,
  dateWindowValid,
  txWithinContract,
  startNotFuture,
  todayIso,
  startDateMaxIso,
  descLen
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: {
          xs: 1.5,
          sm: 2
        },
        borderRadius: 3,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
        <CalendarMonthOutlinedIcon sx={{ color: COLORS.blue }} />

        <Box>
          <Typography
            sx={{
              color: COLORS.navy,
              fontWeight: 900,
              fontSize: 15.5
            }}
          >
            Transaction Header
          </Typography>
          <Typography
            sx={{
              color: COLORS.muted,
              fontSize: 13.2,
              lineHeight: 1.5
            }}
          >
            Define the period and country classification before adding line items.
          </Typography>
        </Box>
      </Stack>

      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={4}>
          <TextField
            size="small"
            label="Start Date"
            type="date"
            fullWidth
            required
            InputLabelProps={{ shrink: true }}
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            inputProps={{
              min: contractStartIso || undefined,
              max: startDateMaxIso || undefined
            }}
            error={
              (attemptedNext && !startDate) ||
              (contractWindowPresent && Boolean(startDate) && !txWithinContract) ||
              (Boolean(startDate) && !startNotFuture)
            }
            helperText={
              attemptedNext && !startDate
                ? 'Start date is required.'
                : Boolean(startDate) && !startNotFuture
                  ? `Start date cannot be in the future. Max ${formatDMY(todayIso)}.`
                  : contractWindowPresent &&
                      Boolean(startDate) &&
                      !(
                        toLocalDate(startDate) >= toLocalDate(contractStartIso) &&
                        toLocalDate(startDate) <= toLocalDate(contractEndIso)
                      )
                    ? `Must be within contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)}).`
                    : startDate
                      ? `${formatDMY(startDate)} — EFRIS requires today or earlier.`
                      : ' '
            }
            sx={fieldSx}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            size="small"
            label="End Date"
            type="date"
            fullWidth
            required
            InputLabelProps={{ shrink: true }}
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            inputProps={{
              min: startDate || contractStartIso || undefined,
              max: contractEndIso || undefined
            }}
            error={
              (attemptedNext && !endDate) ||
              (!dateWindowValid && Boolean(startDate && endDate)) ||
              (contractWindowPresent && Boolean(endDate) && !txWithinContract)
            }
            helperText={
              attemptedNext && !endDate
                ? 'End date is required.'
                : !dateWindowValid && Boolean(startDate && endDate)
                  ? 'End date cannot be before start date.'
                  : contractWindowPresent &&
                      Boolean(endDate) &&
                      !(
                        toLocalDate(endDate) >= toLocalDate(contractStartIso) &&
                        toLocalDate(endDate) <= toLocalDate(contractEndIso)
                      )
                    ? `Must be within contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)}).`
                    : endDate
                      ? formatDMY(endDate)
                      : ' '
            }
            sx={fieldSx}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            size="small"
            label="Description"
            multiline
            rows={2}
            fullWidth
            value={description}
            inputProps={{ maxLength: DESC_LIMIT }}
            onChange={(event) => {
              const value = String(event.target.value || '').slice(0, DESC_LIMIT);
              setDescription(value);
            }}
            helperText={`${descLen}/${DESC_LIMIT}`}
            sx={fieldSx}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth size="small" sx={fieldSx}>
            <InputLabel id="usage-label">Country of Usage</InputLabel>
            <Select
              labelId="usage-label"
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

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth size="small" sx={fieldSx}>
            <InputLabel id="performance-label">Country of Performance</InputLabel>
            <Select
              labelId="performance-label"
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
      </Grid>
    </Paper>
  );
}

function TransactionSummary({
  contractStartIso,
  contractEndIso,
  startDate,
  endDate,
  windowDays,
  itemCount,
  grandTotal,
  currency,
  statusMessage,
  mainValid,
  contractAmountLimit,
  hasContractAmountLimit,
  contractRemainingAmount,
  totalExceedsContractAmount
}) {
  const cards = [
    {
      label: 'Contract Period',
      value:
        contractStartIso && contractEndIso
          ? `${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)}`
          : 'Missing',
      icon: <RuleOutlinedIcon />
    },
    {
      label: 'Transaction Window',
      value:
        startDate || endDate
          ? `${formatDMY(startDate)} → ${formatDMY(endDate)}`
          : 'Not selected',
      icon: <NumbersIcon />,
      chip: typeof windowDays === 'number' ? `${windowDays} day${windowDays === 1 ? '' : 's'}` : null
    },
    {
      label: 'Line Items',
      value: `${itemCount} item${itemCount === 1 ? '' : 's'}`,
      icon: <Inventory2OutlinedIcon />
    },
    {
      label: 'Total Value',
      value: `${currency || ''} ${fmt(grandTotal)}`,
      icon: <PaidOutlinedIcon />
    },
    ...(hasContractAmountLimit
    ? [
        {
          label: 'Contract Cap',
          value: formatCurrencyAmount(currency, contractAmountLimit),
          icon: totalExceedsContractAmount ? <WarningAmberRoundedIcon /> : <PaidOutlinedIcon />,
          chip: totalExceedsContractAmount
            ? 'Exceeded'
            : `Remaining ${formatCurrencyAmount(currency, contractRemainingAmount)}`,
          status: totalExceedsContractAmount ? 'warning' : 'success'
        }
      ]
    : []),
  {
    label: 'Status',
    value: statusMessage,
    icon: mainValid ? <CheckCircleRoundedIcon /> : <WarningAmberRoundedIcon />,
    status: mainValid ? 'success' : 'warning'
  }
];

  return (
    <Box
      sx={{
        mb: 2,
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
         lg: hasContractAmountLimit ? 'repeat(6, 1fr)' : 'repeat(5, 1fr)'
        },
        gap: 1.25
      }}
    >
      {cards.map((card) => (
        <Box
          key={card.label}
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.line}`,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.25
          }}
        >
          <Box
            sx={{
              width: 34,
              height: 34,
              flex: '0 0 auto',
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              color:
                card.status === 'success'
                  ? COLORS.success
                  : card.status === 'warning'
                    ? COLORS.warning
                    : COLORS.blue,
              backgroundColor:
                card.status === 'success'
                  ? alpha(COLORS.success, 0.08)
                  : card.status === 'warning'
                    ? alpha(COLORS.warning, 0.1)
                    : alpha(COLORS.blue, 0.08)
            }}
          >
            {card.icon}
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: COLORS.muted,
                fontSize: 11.3,
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: 0.45
              }}
            >
              {card.label}
            </Typography>

            <Typography
              sx={{
                mt: 0.25,
                color: COLORS.ink,
                fontSize: 13.4,
                lineHeight: 1.4,
                fontWeight: 850
              }}
            >
              {card.value}
            </Typography>

            {card.chip && (
              <Chip
                size="small"
                variant="outlined"
                label={card.chip}
                sx={{
                  ...chipSx,
                  mt: 0.75
                }}
              />
            )}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function EmptyItemsState({ onAdd }) {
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
        <Inventory2OutlinedIcon sx={{ fontSize: 38 }} />
      </Box>

      <Typography
        sx={{
          color: COLORS.navy,
          fontWeight: 900,
          fontSize: 16
        }}
      >
        No transaction items yet
      </Typography>

      <Typography
        sx={{
          mt: 0.5,
          mb: 2,
          color: COLORS.muted,
          fontSize: 13.5
        }}
      >
        Add at least one good or service record before continuing.
      </Typography>

      <Button
        variant="contained"
        onClick={onAdd}
        startIcon={<Inventory2OutlinedIcon />}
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
        Add Record
      </Button>
    </Paper>
  );
}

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
            <DeleteOutlineRoundedIcon />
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
            Confirm Deletion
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
          Are you sure you want to delete this record? This action cannot be undone.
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

function ProceedConfirmDialog({
  open,
  onClose,
  onConfirm,
  itemCount,
  startDate,
  endDate,
  currencies,
  grandTotal,
  contractCurrency,
  contractAmountLimit
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      TransitionComponent={SlideUpTransition}
      aria-labelledby="proceed-confirm-title"
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
          border: `1px solid ${COLORS.line}`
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
            <CheckCircleIcon />
          </Box>

          <DialogTitle
            id="proceed-confirm-title"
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
            Confirm Transaction Details
          </DialogTitle>

          <Box sx={{ flex: 1 }} />

          <IconButton onClick={onClose} sx={{ color: '#FFFFFF' }} aria-label="Close confirmation">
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

      <DialogContent dividers>
        <Alert
          severity="info"
          icon={<InfoOutlinedIcon />}
          sx={{
            mb: 2,
            borderRadius: 2.5,
            backgroundColor: alpha(COLORS.blue, 0.06),
            border: `1px solid ${alpha(COLORS.blue, 0.16)}`
          }}
        >
          Review the summary below before proceeding to the next step.
        </Alert>

        <Grid container spacing={1.25}>
          <Grid item xs={12} sm={6}>
            <SummaryTile icon={<ChecklistIcon />} label="Items" value={`${itemCount}`} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <SummaryTile icon={<CalendarMonthOutlinedIcon />} label="Period" value={`${formatDMY(startDate)} → ${formatDMY(endDate)}`} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <SummaryTile icon={<PaidOutlinedIcon />} label="Total" value={fmt(grandTotal)} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <SummaryTile icon={<PublicOutlinedIcon />} label="Currencies" value={currencies.join(', ') || '—'} />
          </Grid>
          {contractAmountLimit !== null && contractAmountLimit !== undefined && (
  <Grid item xs={12} sm={6}>
    <SummaryTile
      icon={<PaidOutlinedIcon />}
      label="Contract Cap"
      value={formatCurrencyAmount(contractCurrency, contractAmountLimit)}
    />
  </Grid>
)}
        </Grid>

        {currencies.length > 1 && (
          <Alert
            severity="warning"
            sx={{
              mt: 2,
              borderRadius: 2
            }}
          >
            Multiple currencies are present. Ensure this is intentional and supported by the contract.
          </Alert>
        )}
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
          onClick={onClose}
          startIcon={<CloseIcon />}
          variant="outlined"
          sx={utilityButtonSx}
        >
          Cancel
        </Button>

        <Box sx={{ flex: 1 }} />

        <Button
          onClick={onConfirm}
          startIcon={<CheckCircleIcon />}
          variant="contained"
          autoFocus
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 900,
            minWidth: 140,
            backgroundColor: COLORS.blue,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: COLORS.navy,
              boxShadow: 'none'
            }
          }}
        >
          Proceed
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function SummaryTile({ icon, label, value }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface,
        display: 'flex',
        gap: 1.25,
        alignItems: 'flex-start',
        height: '100%'
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 2,
          color: COLORS.blue,
          backgroundColor: alpha(COLORS.blue, 0.08)
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            color: COLORS.muted,
            fontSize: 11.5,
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: 0.45
          }}
        >
          {label}
        </Typography>

        <Typography
          sx={{
            mt: 0.25,
            color: COLORS.ink,
            fontSize: 13.6,
            fontWeight: 850,
            lineHeight: 1.4,
            wordBreak: 'break-word'
          }}
        >
          {value || '—'}
        </Typography>
      </Box>
    </Box>
  );
}

function InfoDialog({ open, fullScreen, onClose }) {
  const sections = [
    {
      title: 'What this page captures',
      icon: <DescriptionIcon />,
      items: [
        'Transaction period and country usage/performance classification.',
        'EFRIS product or service code details.',
        'Measure unit, currency, unit price, quantity, and computed amount.',
        'Exactly one tax type for exemption.'
      ]
    },
    {
      title: 'Examples',
      icon: <Inventory2OutlinedIcon />,
      items: [
        'Goods example: EFRIS code, measure unit, quantity, unit price, VAT.',
        'Service example: EFRIS code, measure unit, contract currency, service quantity, Excise Duty where applicable.'
      ]
    },
    {
      title: 'Validation rules',
      icon: <RuleOutlinedIcon />,
      items: [
        'EFRIS code must be 8 digits and successfully validated.',
        'Transaction dates must be within the contract period.',
        'Start date cannot be in the future.',
        'At least one transaction item is required before proceeding.'
      ]
    }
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
            Transaction Details Guidance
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
          sx={{
            mb: 2,
            borderRadius: 2.5,
            backgroundColor: alpha(COLORS.blue, 0.06),
            border: `1px solid ${alpha(COLORS.blue, 0.16)}`
          }}
        >
          This step uses focused navigation: complete the header, add items, review the table, then proceed.
        </Alert>

        <Grid container spacing={1.5}>
          {sections.map((section) => (
            <Grid key={section.title} item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 1.75,
                  borderRadius: 2.5,
                  border: `1px solid ${COLORS.line}`,
                  height: '100%'
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <Box
                    sx={{
                      width: 34,
                      height: 34,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: 2,
                      color: COLORS.blue,
                      backgroundColor: alpha(COLORS.blue, 0.08)
                    }}
                  >
                    {section.icon}
                  </Box>

                  <Typography
                    sx={{
                      color: COLORS.navy,
                      fontWeight: 900
                    }}
                  >
                    {section.title}
                  </Typography>
                </Stack>

                <Stack spacing={0.75}>
                  {section.items.map((item) => (
                    <Stack key={item} direction="row" spacing={0.75} alignItems="flex-start">
                      <CheckCircleRoundedIcon sx={{ mt: 0.1, fontSize: 17, color: COLORS.success }} />
                      <Typography
                        sx={{
                          color: COLORS.ink,
                          fontSize: 13.3,
                          lineHeight: 1.5,
                          fontWeight: 600
                        }}
                      >
                        {item}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          ))}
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

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    backgroundColor: '#FFFFFF'
  }
};

export default memo(TransactionDetailsLocalSuppliesFirstTime);
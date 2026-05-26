// src/modules/applications/pages/application-stepper-components/TransactionsTable.jsx
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  alpha,
  Box,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';

const NUMBER_FORMATTER = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2
});

const DEFAULT_ROWS_PER_PAGE = 10;
const ROWS_PER_PAGE_OPTIONS = [5, 10, 25, 50];

const TABLE_COLUMNS = Object.freeze([
  { id: 'rownum', label: '#', sortable: false, width: 56 },
  {
    id: 'codeDescription',
    label: 'EFRIS Code Description',
    sortable: true,
    minWidth: 220
  },
  {
    id: 'efrisCode',
    label: 'EFRIS Code',
    sortable: true,
    minWidth: 128
  },
  {
    id: 'productType',
    label: 'Type',
    sortable: true,
    minWidth: 120
  },
  {
    id: 'description',
    label: 'User Description',
    sortable: true,
    minWidth: 220
  },
  {
    id: 'unitPrice',
    label: 'Unit Price',
    sortable: true,
    align: 'right',
    minWidth: 124,
    numeric: true
  },
  {
    id: 'quantity',
    label: 'Qty',
    sortable: true,
    align: 'right',
    minWidth: 88,
    numeric: true
  },
  {
    id: 'amount',
    label: 'Amount',
    sortable: true,
    align: 'right',
    minWidth: 148,
    numeric: true
  },
  {
    id: 'benefits',
    label: 'Benefits',
    sortable: false,
    minWidth: 160
  },
  {
    id: 'actions',
    label: 'Actions',
    sortable: false,
    width: 132,
    align: 'center'
  }
]);

const visuallyHidden = {
  border: 0,
  clip: 'rect(0 0 0 0)',
  height: 1,
  margin: -1,
  overflow: 'hidden',
  padding: 0,
  position: 'absolute',
  top: 20,
  width: 1
};

const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;

  const normalized = typeof value === 'string' ? value.replace(/,/g, '').trim() : value;
  const parsed = Number(normalized);

  return Number.isFinite(parsed) ? parsed : null;
};

const formatNumber = (value) => {
  const numberValue = toNumber(value);
  return numberValue === null ? '—' : NUMBER_FORMATTER.format(numberValue);
};

const getAmount = (row) => {
  const explicitAmount = toNumber(row?.amount);
  if (explicitAmount !== null) return explicitAmount;

  const unitPrice = toNumber(row?.unitPrice);
  const quantity = toNumber(row?.quantity);

  if (unitPrice === null || quantity === null) return null;
  return unitPrice * quantity;
};

const formatCurrency = (currency, amount) => {
  const formattedAmount = formatNumber(amount);
  const safeCurrency = String(currency || '').trim();

  return safeCurrency ? `${safeCurrency} ${formattedAmount}` : formattedAmount;
};
const MONEY_EPSILON = 0.000001;

const exceedsMoneyLimit = (value, limit) => {
  if (!Number.isFinite(value) || !Number.isFinite(limit)) return false;
  return value - limit > MONEY_EPSILON;
};

const sumRowsAmount = (rows = []) =>
  rows.reduce((sum, row) => sum + (getAmount(row) ?? 0), 0);
const normalizeProductType = (value) => {
  const raw = String(value || '').trim().toUpperCase();

  if (raw === 'SERVICES' || raw === 'SERVICE') return 'Service';
  if (raw === 'GOODS' || raw === 'GOOD') return 'Goods';

  return value || '—';
};

const normalizeBenefits = (benefits) => {
  if (Array.isArray(benefits)) return benefits.filter(Boolean).map(String);
  if (typeof benefits === 'string' && benefits.trim()) return [benefits.trim()];
  return [];
};

const getCellValue = (row, key, originalIndex) => {
  switch (key) {
    case 'rownum':
      return originalIndex + 1;
    case 'codeDescription':
      return row?.codeDescription || row?.hsDesc || row?.commodityCategoryName || row?.hsCode || '';
    case 'efrisCode':
      return row?.efrisCode || row?.hsCode || '';
    case 'productType':
      return row?.productType || '';
    case 'description':
      return row?.description || row?.taxpayerTransactionDescription || '';
    case 'unitPrice':
      return toNumber(row?.unitPrice) ?? 0;
    case 'quantity':
      return toNumber(row?.quantity) ?? 0;
    case 'amount':
      return getAmount(row) ?? 0;
    case 'benefits':
      return normalizeBenefits(row?.benefits).join(', ');
    default:
      return row?.[key] ?? '';
  }
};

const compareValues = (left, right) => {
  if (left === right) return 0;
  if (left === null || left === undefined || left === '') return 1;
  if (right === null || right === undefined || right === '') return -1;

  if (typeof left === 'number' && typeof right === 'number') {
    return left - right;
  }

  return String(left).localeCompare(String(right), undefined, {
    numeric: true,
    sensitivity: 'base'
  });
};

const stableSort = (rows, order, orderBy) => {
  const direction = order === 'desc' ? -1 : 1;

  return rows
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const left = getCellValue(a.entry.row, orderBy, a.entry.originalIndex);
      const right = getCellValue(b.entry.row, orderBy, b.entry.originalIndex);
      const result = compareValues(left, right);

      if (result !== 0) return result * direction;
      return a.index - b.index;
    })
    .map(({ entry }) => entry);
};

const getRowKey = (row, originalIndex) => {
  return (
    row?.id ||
    row?.instanceId ||
    row?.transactionItemId ||
    row?.referenceNo ||
    `${originalIndex}-${row?.efrisCode || row?.hsCode || 'item'}-${row?.description || row?.codeDescription || 'row'}`
  );
};

const getVisibleColumns = ({ isXs, isSm }) => {
  return TABLE_COLUMNS.filter((column) => {
    if (column.id === 'codeDescription') return !isXs;
    if (column.id === 'productType') return !isXs;
    if (column.id === 'description') return !isSm;
    if (column.id === 'unitPrice') return !isXs;
    if (column.id === 'quantity') return !isXs;
    if (column.id === 'benefits') return !isSm;

    return true;
  });
};

function buildSearchText(row, originalIndex) {
  return [
    getCellValue(row, 'rownum', originalIndex),
    getCellValue(row, 'codeDescription', originalIndex),
    getCellValue(row, 'efrisCode', originalIndex),
    normalizeProductType(row?.productType),
    getCellValue(row, 'description', originalIndex),
    getCellValue(row, 'benefits', originalIndex),
    row?.currency,
    row?.measureUnit,
    row?.measureUnitLabel
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function TransactionsTableLocalSuppliesFirstTime({
  items,
  itemRecords = [],
  contractAmountLimit = null,
  contractCurrency = '',
  onEditRow,
  onViewRow,
  onDeleteRow,
  title = 'TRANSACTION ITEMS',
  stickyHeader = true,
  maxHeight = 520
}) {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const isSm = useMediaQuery(theme.breakpoints.down('md'));

  const rowsSource = useMemo(() => {
    if (Array.isArray(items)) return items;
    if (Array.isArray(itemRecords)) return itemRecords;
    return [];
  }, [items, itemRecords]);
const contractLimit = toNumber(contractAmountLimit);
const hasContractLimit = contractLimit !== null;
const fullRowsTotal = useMemo(() => sumRowsAmount(rowsSource), [rowsSource]);

const tableTotalExceedsLimit = useMemo(
  () => hasContractLimit && exceedsMoneyLimit(fullRowsTotal, contractLimit),
  [contractLimit, fullRowsTotal, hasContractLimit]
);

const remainingContractAmount = useMemo(() => {
  if (!hasContractLimit) return null;
  return Math.max(contractLimit - fullRowsTotal, 0);
}, [contractLimit, fullRowsTotal, hasContractLimit]);

const hasCurrencyMismatch = useMemo(() => {
  if (!hasContractLimit || !contractCurrency) return false;

  return rowsSource.some(
    (row) =>
      String(row?.currency || '').trim().toUpperCase() !==
      String(contractCurrency || '').trim().toUpperCase()
  );
}, [contractCurrency, hasContractLimit, rowsSource]);
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('efrisCode');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);
  const [query, setQuery] = useState('');

  const visibleColumns = useMemo(() => getVisibleColumns({ isXs, isSm }), [isXs, isSm]);

  const enrichedRows = useMemo(() => {
    return rowsSource.map((row, originalIndex) => ({
      row,
      originalIndex,
      rowKey: getRowKey(row, originalIndex),
      searchText: buildSearchText(row, originalIndex)
    }));
  }, [rowsSource]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return enrichedRows;

    return enrichedRows.filter(({ searchText }) => searchText.includes(normalizedQuery));
  }, [enrichedRows, query]);

  const sortedRows = useMemo(() => {
    if (!orderBy) return filteredRows;
    return stableSort(filteredRows, order, orderBy);
  }, [filteredRows, order, orderBy]);

  const pagedRows = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedRows.slice(start, start + rowsPerPage);
  }, [page, rowsPerPage, sortedRows]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / rowsPerPage));

  useEffect(() => {
    if (page > totalPages - 1) {
      setPage(totalPages - 1);
    }
  }, [page, totalPages]);

  const handleRequestSort = useCallback(
    (property) => {
      setOrder((currentOrder) => {
        const isAsc = orderBy === property && currentOrder === 'asc';
        return isAsc ? 'desc' : 'asc';
      });
      setOrderBy(property);
      setPage(0);
    },
    [orderBy]
  );

  const handleQueryChange = useCallback((event) => {
    setQuery(event.target.value);
    setPage(0);
  }, []);

  const handleClearQuery = useCallback(() => {
    setQuery('');
    setPage(0);
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    const nextRowsPerPage = Number.parseInt(event.target.value, 10);
    setRowsPerPage(Number.isFinite(nextRowsPerPage) ? nextRowsPerPage : DEFAULT_ROWS_PER_PAGE);
    setPage(0);
  }, []);

  const handleEdit = useCallback(
    (originalIndex) => {
      if (typeof onEditRow === 'function') {
        onEditRow(originalIndex);
      }
    },
    [onEditRow]
  );

  const handleView = useCallback(
    (row) => {
      if (typeof onViewRow === 'function') {
        onViewRow(row);
      }
    },
    [onViewRow]
  );

  const handleDelete = useCallback(
    (originalIndex) => {
      if (typeof onDeleteRow === 'function') {
        onDeleteRow(originalIndex);
      }
    },
    [onDeleteRow]
  );

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
        bgcolor: 'background.paper'
      }}
    >
      <Box
        sx={{
          p: { xs: 1.5, md: 2 },
          display: 'flex',
          alignItems: { xs: 'stretch', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 1.5,
          bgcolor: alpha(theme.palette.primary.main, 0.035),
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.8)}`
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              color: 'primary.main',
              bgcolor: alpha(theme.palette.primary.main, 0.1)
            }}
            aria-hidden="true"
          >
            <Inventory2OutlinedIcon fontSize="small" />
          </Box>

          <Box>
            <Typography
              variant="overline"
              sx={{
                color: 'text.secondary',
                fontWeight: 800,
                lineHeight: 1
              }}
            >
              Transaction classification
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.2 }}>
              {title}
            </Typography>
          </Box>

          <Chip
            size="small"
            label={`${rowsSource.length} item${rowsSource.length === 1 ? '' : 's'}`}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
{hasContractLimit && (
  <Chip
    size="small"
    label={`Contract cap: ${formatCurrency(contractCurrency, contractLimit)}`}
    color={tableTotalExceedsLimit ? 'error' : 'success'}
    variant="outlined"
    sx={{ fontWeight: 800 }}
  />
)}

{hasContractLimit && !tableTotalExceedsLimit && (
  <Chip
    size="small"
    label={`Remaining: ${formatCurrency(contractCurrency, remainingContractAmount)}`}
    variant="outlined"
    sx={{ fontWeight: 800 }}
  />
)}
          {query.trim() && (
            <Chip
              size="small"
              label={`${filteredRows.length} match${filteredRows.length === 1 ? '' : 'es'}`}
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          )}
        </Stack>

        <Box sx={{ flex: 1 }} />

        <TextField
          value={query}
          onChange={handleQueryChange}
          size="small"
          placeholder="Search code, type, description, benefit…"
          aria-label="Search transaction items"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: query ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={handleClearQuery}
                  edge="end"
                >
                  <CloseRoundedIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null
          }}
          sx={{ width: { xs: '100%', sm: 380 } }}
        />
      </Box>
{hasContractLimit && (
  <Box sx={{ px: { xs: 1.5, md: 2 }, pt: 1.25 }}>
    <Alert
      severity={tableTotalExceedsLimit || hasCurrencyMismatch ? 'error' : 'info'}
      sx={{
        borderRadius: 2,
        border: `1px solid ${
          tableTotalExceedsLimit || hasCurrencyMismatch
            ? alpha(theme.palette.error.main, 0.25)
            : alpha(theme.palette.primary.main, 0.16)
        }`,
        bgcolor:
          tableTotalExceedsLimit || hasCurrencyMismatch
            ? alpha(theme.palette.error.main, 0.06)
            : alpha(theme.palette.primary.main, 0.035)
      }}
    >
      Transaction total is{' '}
      <strong>{formatCurrency(contractCurrency, fullRowsTotal)}</strong> against contract cap{' '}
      <strong>{formatCurrency(contractCurrency, contractLimit)}</strong>.
      {tableTotalExceedsLimit
        ? ' Reduce item quantity or unit price before proceeding.'
        : ` Remaining balance: ${formatCurrency(contractCurrency, remainingContractAmount)}.`}
      {hasCurrencyMismatch && ` All rows must use contract currency ${contractCurrency}.`}
    </Alert>
  </Box>
)}
      <TableContainer sx={{ maxHeight: stickyHeader ? maxHeight : 'unset' }}>
        <Table size="small" stickyHeader={stickyHeader} aria-label="Transaction items table">
          <TableHead>
            <TableRow>
              {visibleColumns.map((column) => {
                const commonCellProps = {
                  key: column.id,
                  align: column.align,
                  sx: {
                    bgcolor: 'primary.main',
                    color: theme.palette.primary.contrastText,
                    p: 1,
                    fontWeight: 800,
                    width: column.width,
                    minWidth: column.minWidth,
                    whiteSpace: 'nowrap',
                    borderBottom: 0
                  }
                };

                if (!column.sortable) {
                  return <TableCell {...commonCellProps}>{column.label}</TableCell>;
                }

                return (
                  <TableCell
                    {...commonCellProps}
                    sortDirection={orderBy === column.id ? order : false}
                  >
                    <TableSortLabel
                      active={orderBy === column.id}
                      direction={orderBy === column.id ? order : 'asc'}
                      onClick={() => handleRequestSort(column.id)}
                      sx={{
                        color: 'inherit',
                        '&.Mui-active': { color: 'inherit' },
                        '&:hover': { color: 'inherit' },
                        '& .MuiTableSortLabel-icon': {
                          color: `${theme.palette.primary.contrastText} !important`
                        }
                      }}
                    >
                      {column.label}
                      {orderBy === column.id && (
                        <Box component="span" sx={visuallyHidden}>
                          {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                        </Box>
                      )}
                    </TableSortLabel>
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>

          <TableBody>
            {pagedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleColumns.length}>
                  <EmptyState query={query} />
                </TableCell>
              </TableRow>
            ) : (
              pagedRows.map(({ row, originalIndex, rowKey }, rowPosition) => {
                const displayIndex = page * rowsPerPage + rowPosition + 1;
                const amount = getAmount(row);
                const benefits = normalizeBenefits(row?.benefits);
                const isService = String(row?.productType || '').toUpperCase().includes('SERVICE');

                return (
                  <TableRow
                    hover
                    key={rowKey}
                    sx={{
                      '&:nth-of-type(odd)': {
                        bgcolor: alpha(theme.palette.primary.main, 0.018)
                      },
                      '&:last-child td': {
                        borderBottom: 0
                      }
                    }}
                  >
                    <TableCell sx={{ fontWeight: 800, color: 'text.secondary' }}>
                      {displayIndex}
                    </TableCell>

                    {!isXs && (
                      <TableCell title={String(getCellValue(row, 'codeDescription', originalIndex) || '—')}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {getCellValue(row, 'codeDescription', originalIndex) || '—'}
                        </Typography>
                      </TableCell>
                    )}

                    <TableCell title={String(getCellValue(row, 'efrisCode', originalIndex) || '—')}>
                      <Typography variant="body2" sx={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                        {getCellValue(row, 'efrisCode', originalIndex) || '—'}
                      </Typography>
                      {isXs && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                          {getCellValue(row, 'codeDescription', originalIndex) || 'No description'}
                        </Typography>
                      )}
                    </TableCell>

                    {!isXs && (
                      <TableCell>
                        <Chip
                          size="small"
                          label={normalizeProductType(row?.productType)}
                          variant="outlined"
                          color={isService ? 'info' : 'default'}
                          sx={{ borderRadius: 1.5, fontWeight: 700 }}
                        />
                      </TableCell>
                    )}

                    {!isSm && (
                      <TableCell
                        sx={{
                          maxWidth: 260,
                          whiteSpace: 'normal',
                          wordBreak: 'break-word',
                          overflowWrap: 'anywhere'
                        }}
                      >
                        {getCellValue(row, 'description', originalIndex) || '—'}
                      </TableCell>
                    )}

                    {!isXs && <TableCell align="right">{formatNumber(row?.unitPrice)}</TableCell>}

                    {!isXs && <TableCell align="right">{formatNumber(row?.quantity)}</TableCell>}

                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 900,
                          fontVariantNumeric: 'tabular-nums',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {formatCurrency(row?.currency, amount)}
                      </Typography>
                    </TableCell>

                    {!isSm && (
                      <TableCell>
                        {benefits.length > 0 ? (
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {benefits.slice(0, 4).map((benefit) => (
                              <Chip
                                key={benefit}
                                size="small"
                                label={benefit}
                                variant="outlined"
                                sx={{ borderRadius: 1.5 }}
                              />
                            ))}
                            {benefits.length > 4 && <Chip size="small" label={`+${benefits.length - 4}`} />}
                          </Stack>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            —
                          </Typography>
                        )}
                      </TableCell>
                    )}

                    <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <Tooltip title="Edit item" arrow enterDelay={300}>
                          <span>
                            <IconButton
                              aria-label={`Edit item ${displayIndex}`}
                              size="small"
                              onClick={() => handleEdit(originalIndex)}
                              color="primary"
                              disabled={typeof onEditRow !== 'function'}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>

                        <Tooltip title="View details" arrow enterDelay={300}>
                          <span>
                            <IconButton
                              aria-label={`View item ${displayIndex}`}
                              size="small"
                              onClick={() => handleView(row)}
                              color="info"
                              disabled={typeof onViewRow !== 'function'}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>

                        <Tooltip title="Delete item" arrow enterDelay={300}>
                          <span>
                            <IconButton
                              aria-label={`Delete item ${displayIndex}`}
                              size="small"
                              onClick={() => handleDelete(originalIndex)}
                              color="error"
                              disabled={typeof onDeleteRow !== 'function'}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          px: { xs: 1.5, md: 2 },
          py: 1,
          display: 'flex',
          alignItems: { xs: 'stretch', md: 'center' },
          flexDirection: { xs: 'column', md: 'row' },
          gap: 1.5,
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
          bgcolor: alpha(theme.palette.background.default, 0.45)
        }}
      >
        <Totals rows={filteredRows} />

        <Box sx={{ flex: 1 }} />

        <TablePagination
          component="div"
          count={sortedRows.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
          showFirstButton
          showLastButton
          labelRowsPerPage="Rows"
          sx={{
            '.MuiTablePagination-toolbar': {
              px: 0,
              flexWrap: 'wrap',
              justifyContent: { xs: 'center', md: 'flex-end' }
            }
          }}
        />
      </Box>
    </Paper>
  );
}

function Totals({ rows }) {
  const theme = useTheme();

  const totalsByCurrency = useMemo(() => {
    const totals = new Map();

    rows.forEach(({ row }) => {
      const currency = String(row?.currency || 'Unspecified').trim() || 'Unspecified';
      const amount = getAmount(row) ?? 0;
      totals.set(currency, (totals.get(currency) || 0) + amount);
    });

    return Array.from(totals.entries()).map(([currency, total]) => ({ currency, total }));
  }, [rows]);

  if (!rows.length) return null;

  return (
    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
      <Stack direction="row" spacing={0.75} alignItems="center">
        <ReceiptLongOutlinedIcon fontSize="small" color="primary" />
        <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
          Filtered totals
        </Typography>
      </Stack>

      <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />

      {totalsByCurrency.map(({ currency, total }) => (
        <Chip
          key={currency}
          size="small"
          label={`${currency}: ${NUMBER_FORMATTER.format(total)}`}
          variant="outlined"
          sx={{
            borderRadius: 1.5,
            fontWeight: 800,
            bgcolor: alpha(theme.palette.primary.main, 0.035)
          }}
        />
      ))}
    </Stack>
  );
}

function EmptyState({ query }) {
  return (
    <Box sx={{ py: 7, px: 2, textAlign: 'center' }}>
      <Inventory2OutlinedIcon sx={{ fontSize: 42, color: 'text.disabled', mb: 1 }} />
      <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 0.5 }}>
        {query ? 'No matching transaction items' : 'No transaction items yet'}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {query
          ? 'Clear the search or try another EFRIS code, type, description, or benefit.'
          : 'Items added manually or through bulk upload will appear here for review.'}
      </Typography>
    </Box>
  );
}

export default memo(TransactionsTableLocalSuppliesFirstTime);

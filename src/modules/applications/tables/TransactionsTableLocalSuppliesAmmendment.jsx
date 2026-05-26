// src/modules/applications/tables/TransactionsTableLocalSuppliesAmmendment.jsx

import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';

import {
    Alert,
  Box,
  Button,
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

import { alpha, useTheme } from '@mui/material/styles';

import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
const COLORS = {
  navy: '#061B3A',
  blue: '#0F559F',
  gold: '#FFD400',
  ink: '#142238',
  muted: '#5D6B7C',
  line: '#D8E2F0',
  surface: '#FFFFFF',
  softBlue: '#F4F8FD',
  success: '#118A4B',
  warning: '#B7791F',
  danger: '#B42318'
};

const ROWS_PER_PAGE_OPTIONS = [5, 10, 25, 50];

const NUMBER_FORMATTER = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2
});

const COLUMNS = [
  {
    id: 'rownum',
    label: '#',
    sortable: false,
    width: 56,
    priority: 'always'
  },
  {
    id: 'codeDescription',
    label: 'EFRIS Code Description',
    sortable: true,
    minWidth: 230,
    priority: 'always'
  },
  {
    id: 'efrisCode',
    label: 'EFRIS Code',
    sortable: true,
    minWidth: 125,
    priority: 'smUp'
  },
  {
    id: 'hsCode',
    label: 'HS Code',
    sortable: true,
    minWidth: 125,
    priority: 'mdUp'
  },
  {
    id: 'productType',
    label: 'Type',
    sortable: true,
    minWidth: 115,
    priority: 'smUp'
  },
  {
    id: 'description',
    label: 'User Description',
    sortable: true,
    minWidth: 230,
    priority: 'smUp'
  },
  {
    id: 'unitPrice',
    label: 'Unit Price',
    sortable: true,
    align: 'right',
    minWidth: 125,
    isNumber: true,
    priority: 'smUp'
  },
  {
    id: 'quantity',
    label: 'Qty',
    sortable: true,
    align: 'right',
    minWidth: 85,
    isNumber: true,
    priority: 'smUp'
  },
  {
    id: 'amount',
    label: 'Amount',
    sortable: true,
    align: 'right',
    minWidth: 145,
    isNumber: true,
    priority: 'always'
  },
  {
    id: 'benefits',
    label: 'Benefits',
    sortable: false,
    minWidth: 170,
    priority: 'smUp'
  },
  {
    id: 'actions',
    label: 'Actions',
    sortable: false,
    width: 128,
    priority: 'always'
  }
];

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

function formatNumber(value) {
  const number = Number(value);

  if (value === null || value === undefined || value === '' || !Number.isFinite(number)) {
    return '—';
  }

  return NUMBER_FORMATTER.format(number);
}

function formatCurrency(currency, amount) {
  const prefix = currency ? `${currency} ` : '';
  return `${prefix}${formatNumber(amount)}`;
}
const MONEY_EPSILON = 0.000001;

function toOptionalNumber(value) {
  if (value === null || value === undefined || value === '') return null;

  const parsed = Number(
    typeof value === 'string' ? value.replace(/,/g, '').trim() : value
  );

  return Number.isFinite(parsed) ? parsed : null;
}

function exceedsMoneyLimit(value, limit) {
  if (!Number.isFinite(value) || !Number.isFinite(limit)) return false;
  return value - limit > MONEY_EPSILON;
}
function formatEnumLabel(value) {
  if (!value) return '—';

  return String(value)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function computeAmount(row) {
  if (row?.amount !== null && row?.amount !== undefined && Number.isFinite(Number(row.amount))) {
    return Number(row.amount);
  }

  const unitPrice = Number(row?.unitPrice);
  const quantity = Number(row?.quantity);

  if (!Number.isFinite(unitPrice) || !Number.isFinite(quantity)) {
    return null;
  }

  return unitPrice * quantity;
}

function getSortValue(row, key) {
  if (key === 'amount') return computeAmount(row) ?? 0;
  if (key === 'benefits') return Array.isArray(row?.benefits) ? row.benefits.join(', ') : '';

  const value = row?.[key];

  if (value === null || value === undefined) return '';

  if (['unitPrice', 'quantity'].includes(key)) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  return value;
}

function descendingComparator(a, b, orderBy) {
  const av = getSortValue(a, orderBy);
  const bv = getSortValue(b, orderBy);

  if (typeof av === 'number' && typeof bv === 'number') {
    return bv - av;
  }

  return String(bv).localeCompare(String(av), undefined, {
    numeric: true,
    sensitivity: 'base'
  });
}

function getComparator(order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function buildSearchText(row) {
  return [
    row?.codeDescription,
    row?.hsCode,
    row?.efrisCode,
    row?.productType,
    formatEnumLabel(row?.productType),
    row?.description,
    row?.currency,
    row?.unitPrice,
    row?.quantity,
    computeAmount(row),
    ...(Array.isArray(row?.benefits) ? row.benefits : [])
  ]
    .filter((value) => value !== null && value !== undefined && value !== '')
    .join(' ')
    .toLowerCase();
}

function getRowIdentity(row, index) {
  return [
    row?.efrisCode || 'efris',
    row?.hsCode || 'hs',
    row?.codeDescription || 'desc',
    row?.currency || 'cur',
    index
  ].join('-');
}

function enrichRows(itemRecords = []) {
  return itemRecords.map((row, originalIndex) => ({
    ...row,
    __originalIndex: originalIndex,
    __searchText: buildSearchText(row),
    __amount: computeAmount(row)
  }));
}

function getVisibleColumnIds({ isXs, isSm }) {
  const visible = new Set();

  COLUMNS.forEach((column) => {
    if (column.priority === 'always') visible.add(column.id);
    if (column.priority === 'smUp' && !isXs) visible.add(column.id);
    if (column.priority === 'mdUp' && !isSm) visible.add(column.id);
  });

  return visible;
}

function TransactionsTableLocalSuppliesAmmendment({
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

  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('efrisCode');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [query, setQuery] = useState('');

  const rows = useMemo(() => enrichRows(Array.isArray(itemRecords) ? itemRecords : []), [itemRecords]);
const contractLimit = toOptionalNumber(contractAmountLimit);
const hasContractLimit = contractLimit !== null;

const fullRowsTotal = useMemo(
  () =>
    rows.reduce((sum, row) => {
      const amount = computeAmount(row);
      return sum + (Number.isFinite(amount) ? amount : 0);
    }, 0),
  [rows]
);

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

  return rows.some(
    (row) =>
      String(row.currency || '').trim().toUpperCase() !==
      String(contractCurrency || '').trim().toUpperCase()
  );
}, [contractCurrency, hasContractLimit, rows]);
  const visibleColumnIds = useMemo(
    () =>
      getVisibleColumnIds({
        isXs,
        isSm
      }),
    [isXs, isSm]
  );

  const visibleColumnCount = useMemo(
    () => COLUMNS.filter((column) => visibleColumnIds.has(column.id)).length,
    [visibleColumnIds]
  );

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return rows;

    return rows.filter((row) => row.__searchText.includes(q));
  }, [rows, query]);

  const sortedRows = useMemo(() => {
    if (!orderBy) return filteredRows;

    return [...filteredRows].sort(getComparator(order, orderBy));
  }, [filteredRows, order, orderBy]);

  const pagedRows = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedRows.slice(start, start + rowsPerPage);
  }, [sortedRows, page, rowsPerPage]);

  const stats = useMemo(() => {
    const currencies = new Set();
    const productTypes = new Set();
    const benefits = new Set();

    let total = 0;

    filteredRows.forEach((row) => {
      if (row.currency) currencies.add(row.currency);
      if (row.productType) productTypes.add(row.productType);

      if (Array.isArray(row.benefits)) {
        row.benefits.forEach((benefit) => benefits.add(benefit));
      }

      const amount = computeAmount(row);
      if (Number.isFinite(amount)) total += amount;
    });

    return {
      totalRows: rows.length,
      filteredRows: filteredRows.length,
      currencies: Array.from(currencies),
      productTypes: Array.from(productTypes),
      benefits: Array.from(benefits),
      total
    };
  }, [filteredRows, rows.length]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(sortedRows.length / rowsPerPage) - 1);

    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [page, rowsPerPage, sortedRows.length]);

  const handleRequestSort = useCallback(
    (property) => {
      const isAsc = orderBy === property && order === 'asc';

      setOrder(isAsc ? 'desc' : 'asc');
      setOrderBy(property);
      setPage(0);
    },
    [order, orderBy]
  );

  const handleClearSearch = useCallback(() => {
    setQuery('');
    setPage(0);
  }, []);

  const handleEdit = useCallback(
    (row) => {
      if (row.__originalIndex > -1) {
        onEditRow?.(row.__originalIndex);
      }
    },
    [onEditRow]
  );

  const handleView = useCallback(
    (row) => {
      const { __originalIndex, __searchText, __amount, ...cleanRow } = row;
      onViewRow?.(cleanRow);
    },
    [onViewRow]
  );

  const handleDelete = useCallback(
    (row) => {
      if (row.__originalIndex > -1) {
        onDeleteRow?.(row.__originalIndex);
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
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface
      }}
    >
      <Box
        sx={{
          p: {
            xs: 1.5,
            sm: 2
          },
          display: 'flex',
          alignItems: {
            xs: 'stretch',
            md: 'center'
          },
          gap: 1.5,
          flexDirection: {
            xs: 'column',
            md: 'row'
          },
          bgcolor: COLORS.softBlue,
          borderBottom: `1px solid ${COLORS.line}`
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              display: 'grid',
              placeItems: 'center',
              flex: '0 0 auto',
              borderRadius: 2,
              color: COLORS.blue,
              backgroundColor: alpha(COLORS.blue, 0.09),
              border: `1px solid ${alpha(COLORS.blue, 0.14)}`
            }}
          >
            <ReceiptLongOutlinedIcon />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                color: COLORS.navy,
                fontWeight: 900,
                fontSize: {
                  xs: 16,
                  sm: 18
                },
                lineHeight: 1.2,
                letterSpacing: -0.15
              }}
            >
              {title}
            </Typography>

            <Typography
              sx={{
                color: COLORS.muted,
                fontSize: 12.5,
                lineHeight: 1.5
              }}
            >
              Search, classify, review, and manage amendment transaction items.
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ flex: 1 }} />

        <Stack
          direction="row"
          spacing={0.75}
          useFlexGap
          flexWrap="wrap"
          alignItems="center"
        >
          <Chip
            size="small"
            icon={<Inventory2OutlinedIcon />}
            label={`Items: ${stats.totalRows}`}
            color={stats.totalRows ? 'primary' : 'default'}
            variant="outlined"
            sx={chipSx}
          />

          <Chip
            size="small"
            icon={<CategoryOutlinedIcon />}
            label={`Types: ${stats.productTypes.length}`}
            variant="outlined"
            sx={chipSx}
          />

          <Chip
            size="small"
            icon={<PaidOutlinedIcon />}
            label={`Total: ${formatNumber(stats.total)}`}
            color="success"
            variant="outlined"
            sx={chipSx}
          />
          {hasContractLimit ? (
  <Chip
    size="small"
    icon={<LocalOfferIcon />}
    label={`Cap: ${formatCurrency(contractCurrency, contractLimit)}`}
    color={tableTotalExceedsLimit ? 'error' : 'success'}
    variant="outlined"
    sx={chipSx}
  />
) : null}

{hasContractLimit && !tableTotalExceedsLimit ? (
  <Chip
    size="small"
    label={`Remaining: ${formatCurrency(contractCurrency, remainingContractAmount)}`}
    variant="outlined"
    sx={chipSx}
  />
) : null}
        </Stack>

        <TextField
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
          size="small"
          placeholder="Search EFRIS, HS, type, description…"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: query ? (
              <InputAdornment position="end">
                <Tooltip title="Clear search">
                  <IconButton size="small" onClick={handleClearSearch} edge="end">
                    <RestartAltIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ) : null
          }}
          sx={{
            width: {
              xs: '100%',
              md: 360
            },
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              backgroundColor: COLORS.surface
            }
          }}
        />
      </Box>
{hasContractLimit ? (
  <Box sx={{ px: { xs: 1.5, sm: 2 }, pt: 1.25 }}>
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
      {hasCurrencyMismatch ? ` All rows must use contract currency ${contractCurrency}.` : ''}
    </Alert>
  </Box>
) : null}
      <Box
        sx={{
          px: {
            xs: 1.5,
            sm: 2
          },
          py: 1,
          display: 'flex',
          gap: 1,
          alignItems: 'center',
          flexWrap: 'wrap',
          borderBottom: `1px solid ${COLORS.line}`,
          backgroundColor: COLORS.surface
        }}
      >
        <Typography
          sx={{
            color: COLORS.muted,
            fontSize: 12.5,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: 0.35
          }}
        >
          Classification
        </Typography>

        <Divider orientation="vertical" flexItem />

        {stats.currencies.length > 0 ? (
          stats.currencies.slice(0, 4).map((currency) => (
            <Chip
              key={currency}
              size="small"
              label={currency}
              variant="outlined"
              sx={chipSx}
            />
          ))
        ) : (
          <Chip size="small" label="No currency" variant="outlined" sx={chipSx} />
        )}

        {stats.benefits.slice(0, 4).map((benefit) => (
          <Chip
            key={benefit}
            size="small"
            label={formatEnumLabel(benefit)}
            color="info"
            variant="outlined"
            sx={chipSx}
          />
        ))}

        {query && (
          <Chip
            size="small"
            label={`${stats.filteredRows} match${stats.filteredRows === 1 ? '' : 'es'}`}
            color="primary"
            variant="filled"
            sx={chipSx}
          />
        )}
      </Box>

      <TableContainer
        sx={{
          maxHeight: stickyHeader ? maxHeight : 'unset'
        }}
      >
        <Table
          size="small"
          stickyHeader={stickyHeader}
          aria-label="transaction items amendment table"
        >
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => {
                if (!visibleColumnIds.has(column.id)) return null;

                const commonSx = {
                  bgcolor: COLORS.navy,
                  color: '#FFFFFF',
                  p: 1,
                  fontWeight: 900,
                  width: column.width,
                  minWidth: column.minWidth,
                  whiteSpace: 'nowrap',
                  borderBottom: `1px solid ${alpha('#FFFFFF', 0.14)}`
                };

                if (!column.sortable) {
                  return (
                    <TableCell
                      key={column.id}
                      align={column.align}
                      sx={commonSx}
                    >
                      {column.label}
                    </TableCell>
                  );
                }

                return (
                  <TableCell
                    key={column.id}
                    align={column.align}
                    sortDirection={orderBy === column.id ? order : false}
                    sx={commonSx}
                  >
                    <TableSortLabel
                      active={orderBy === column.id}
                      direction={orderBy === column.id ? order : 'asc'}
                      onClick={() => handleRequestSort(column.id)}
                      sx={{
                        color: '#FFFFFF',
                        '&.Mui-active': {
                          color: '#FFFFFF'
                        },
                        '&:hover': {
                          color: '#FFFFFF'
                        },
                        '& .MuiTableSortLabel-icon': {
                          color: '#FFFFFF !important'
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
                <TableCell colSpan={visibleColumnCount}>
                  <EmptyState query={query} onClearSearch={handleClearSearch} />
                </TableCell>
              </TableRow>
            ) : (
              pagedRows.map((row, index) => {
                const displayIndex = page * rowsPerPage + index + 1;
                const amount = computeAmount(row);

                return (
                  <TableRow
                    hover
                    key={getRowIdentity(row, displayIndex)}
                    sx={{
                      backgroundColor:
                        index % 2 === 0 ? COLORS.surface : alpha(COLORS.blue, 0.025),
                      transition: 'background-color 140ms ease',
                      '&:hover': {
                        backgroundColor: alpha(COLORS.blue, 0.075)
                      }
                    }}
                  >
                    {visibleColumnIds.has('rownum') && (
                      <TableCell
                        sx={{
                          fontWeight: 850,
                          color: COLORS.muted,
                          width: 56
                        }}
                      >
                        {displayIndex}
                      </TableCell>
                    )}

                    {visibleColumnIds.has('codeDescription') && (
                      <TableCell
                        title={String(row.codeDescription ?? '—')}
                        sx={{
                          color: COLORS.ink,
                          fontWeight: 700,
                          maxWidth: 320,
                          whiteSpace: 'normal',
                          wordBreak: 'break-word'
                        }}
                      >
                        {row.codeDescription || '—'}
                      </TableCell>
                    )}

                    {visibleColumnIds.has('efrisCode') && (
                      <TableCell
                        title={String(row.efrisCode ?? '—')}
                        sx={{
                          fontVariantNumeric: 'tabular-nums',
                          fontWeight: 800,
                          color: COLORS.ink
                        }}
                      >
                        {row.efrisCode || '—'}
                      </TableCell>
                    )}

                    {visibleColumnIds.has('hsCode') && (
                      <TableCell
                        title={String(row.hsCode ?? '—')}
                        sx={{
                          fontVariantNumeric: 'tabular-nums',
                          color: COLORS.ink
                        }}
                      >
                        {row.hsCode || '—'}
                      </TableCell>
                    )}

                    {visibleColumnIds.has('productType') && (
                      <TableCell>
                        <Chip
                          size="small"
                          label={formatEnumLabel(row.productType)}
                          variant="outlined"
                          sx={chipSx}
                        />
                      </TableCell>
                    )}

                    {visibleColumnIds.has('description') && (
                      <TableCell
                        sx={{
                          maxWidth: 260,
                          color: COLORS.ink,
                          whiteSpace: 'normal',
                          wordBreak: 'break-word',
                          overflowWrap: 'anywhere'
                        }}
                      >
                        {row.description || '—'}
                      </TableCell>
                    )}

                    {visibleColumnIds.has('unitPrice') && (
                      <TableCell
                        align="right"
                        sx={{
                          color: COLORS.ink,
                          fontVariantNumeric: 'tabular-nums'
                        }}
                      >
                        {formatNumber(row.unitPrice)}
                      </TableCell>
                    )}

                    {visibleColumnIds.has('quantity') && (
                      <TableCell
                        align="right"
                        sx={{
                          color: COLORS.ink,
                          fontVariantNumeric: 'tabular-nums'
                        }}
                      >
                        {formatNumber(row.quantity)}
                      </TableCell>
                    )}

                    {visibleColumnIds.has('amount') && (
                      <TableCell
                        align="right"
                        sx={{
                          color: COLORS.navy,
                          fontWeight: 900,
                          fontVariantNumeric: 'tabular-nums',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {formatCurrency(row.currency, amount)}
                      </TableCell>
                    )}

                    {visibleColumnIds.has('benefits') && (
                      <TableCell>
                        <BenefitsDisplay benefits={row.benefits} isCompact={isSm} />
                      </TableCell>
                    )}

                    {visibleColumnIds.has('actions') && (
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Stack direction="row" spacing={0.5}>
                          <Tooltip title="Edit item" arrow enterDelay={300}>
                            <IconButton
                              aria-label={`Edit item ${displayIndex}`}
                              size="small"
                              onClick={() => handleEdit(row)}
                              color="primary"
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="View details" arrow enterDelay={300}>
                            <IconButton
                              aria-label={`View item ${displayIndex}`}
                              size="small"
                              onClick={() => handleView(row)}
                              color="info"
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete item" arrow enterDelay={300}>
                            <IconButton
                              aria-label={`Delete item ${displayIndex}`}
                              size="small"
                              onClick={() => handleDelete(row)}
                              color="error"
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          px: {
            xs: 1,
            sm: 2
          },
          py: 1,
          display: 'flex',
          alignItems: {
            xs: 'stretch',
            md: 'center'
          },
          flexDirection: {
            xs: 'column',
            md: 'row'
          },
          gap: 1.5,
          borderTop: `1px solid ${COLORS.line}`,
          backgroundColor: COLORS.surface
        }}
      >
        <Totals itemRecords={filteredRows} />

        <Box sx={{ flex: 1 }} />

        <TablePagination
          component="div"
          count={sortedRows.length}
          page={page}
          onPageChange={(_event, nextPage) => setPage(nextPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number.parseInt(event.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
          showFirstButton
          showLastButton
          labelRowsPerPage="Rows"
          sx={{
            '.MuiTablePagination-toolbar': {
              px: {
                xs: 0,
                sm: 1
              },
              flexWrap: 'wrap'
            }
          }}
        />
      </Box>
    </Paper>
  );
}

function BenefitsDisplay({ benefits, isCompact }) {
  if (!Array.isArray(benefits) || benefits.length === 0) {
    return <Typography sx={{ color: COLORS.muted, fontSize: 13 }}>—</Typography>;
  }

  const maxVisible = isCompact ? 2 : 4;
  const visible = benefits.slice(0, maxVisible);
  const hiddenCount = benefits.length - visible.length;

  return (
    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
      {visible.map((benefit) => (
        <Chip
          key={benefit}
          size="small"
          label={formatEnumLabel(benefit)}
          variant="outlined"
          sx={chipSx}
        />
      ))}

      {hiddenCount > 0 && (
        <Tooltip title={benefits.slice(maxVisible).map(formatEnumLabel).join(', ')}>
          <Chip
            size="small"
            label={`+${hiddenCount}`}
            color="primary"
            variant="outlined"
            sx={chipSx}
          />
        </Tooltip>
      )}
    </Stack>
  );
}

function Totals({ itemRecords }) {
  const totals = useMemo(() => {
    const currencies = new Set();

    const amount = itemRecords.reduce((sum, row) => {
      if (row?.currency) currencies.add(row.currency);

      const rowAmount = computeAmount(row);
      return sum + (Number.isFinite(rowAmount) ? rowAmount : 0);
    }, 0);

    return {
      amount,
      currencies: Array.from(currencies)
    };
  }, [itemRecords]);

  if (!itemRecords.length) return null;

  const currencyLabel = totals.currencies.length === 1 ? totals.currencies[0] : '';

  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
      useFlexGap
      flexWrap="wrap"
      sx={{
        px: {
          xs: 1,
          sm: 0
        }
      }}
    >
      <Typography
        sx={{
          color: COLORS.muted,
          fontSize: 13,
          fontWeight: 800
        }}
      >
        Filtered total
      </Typography>

      <Divider orientation="vertical" flexItem />

      <Typography
        sx={{
          color: COLORS.navy,
          fontWeight: 900,
          fontSize: 14,
          fontVariantNumeric: 'tabular-nums'
        }}
      >
        {formatCurrency(currencyLabel, totals.amount)}
      </Typography>

      {totals.currencies.length > 1 && (
        <Chip
          size="small"
          color="warning"
          variant="outlined"
          label={`${totals.currencies.length} currencies`}
          sx={chipSx}
        />
      )}
    </Stack>
  );
}

function EmptyState({ query, onClearSearch }) {
  return (
    <Box
      sx={{
        py: 6,
        px: 2,
        textAlign: 'center'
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
        <SearchOffOutlinedIcon sx={{ fontSize: 38 }} />
      </Box>

      <Typography
        variant="subtitle1"
        sx={{
          color: COLORS.navy,
          fontWeight: 900,
          mb: 0.5
        }}
      >
        {query ? 'No matches found' : 'No items yet'}
      </Typography>

      <Typography
        variant="body2"
        sx={{
          color: COLORS.muted,
          maxWidth: 420,
          mx: 'auto',
          lineHeight: 1.6
        }}
      >
        {query
          ? 'Try another EFRIS code, HS code, product type, description, currency, or benefit.'
          : 'Items added in the transaction step will appear here for review, amendment, viewing, and deletion.'}
      </Typography>

      {query && (
        <Button
          variant="outlined"
          startIcon={<RestartAltIcon />}
          onClick={onClearSearch}
          sx={{
            mt: 2,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 850
          }}
        >
          Clear search
        </Button>
      )}
    </Box>
  );
}

const chipSx = {
  borderRadius: 2,
  fontWeight: 800
};

export default memo(TransactionsTableLocalSuppliesAmmendment);
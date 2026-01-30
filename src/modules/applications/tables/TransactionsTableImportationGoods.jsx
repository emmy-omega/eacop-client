import React, { useRef, useState, useMemo, useEffect } from 'react';

import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  IconButton,
  Tooltip,
  Typography,
  TextField,
  InputAdornment,
  Chip,
  Stack,
  Divider,
  useMediaQuery,
} from "@mui/material";
import { useTheme, alpha } from "@mui/material/styles";

import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";

// ---------- Helpers ----------

const nf = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});
const fmtNum = (v) =>
  v === null || v === undefined || v === "" ? "—" : nf.format(Number(v));

const fmtCurrency = (currency, amount) =>
  `${currency ?? ""}${currency ? " " : ""}${fmtNum(amount)}`;

// Same duty codes you’re using in TransactionDetailsImportationGoods
const DUTY_LABELS = {
  VAT: "Value Added Tax",
  EXCISE_DUTY: "Excise duty",
  WHT0: "Withholding 0%",
  WHT5: "Withholding 5%",
  WHT10: "Withholding 10%",
  IMPORT_DUTY: "Import duty",
  ENVIRONMENT_LEVY: "Environmental levy",
  INFRASTRUCTURE_LEVY: "Infrastructure Levy",
};

const benefitLabel = (code) => DUTY_LABELS[code] || code;

const columns = [
  { id: "rownum", label: "#", sortable: false, width: 56 },
  {
    id: "hsDesc",
    label: "HS Description",
    sortable: true,
    minWidth: 220,
  },
  {
    id: "hsCode",
    label: "HS Code",
    sortable: true,
    minWidth: 120,
  },
  {
    id: "measureUnit",
    label: "Measure",
    sortable: true,
    minWidth: 120,
  },
  {
    id: "quantity",
    label: "Qty",
    sortable: true,
    align: "right",
    minWidth: 80,
    isNumber: true,
  },
  {
    id: "unitPrice",
    label: "Unit Price",
    sortable: true,
    align: "right",
    minWidth: 120,
    isNumber: true,
  },
  {
    id: "total",
    label: "Amount",
    sortable: true,
    align: "right",
    minWidth: 140,
    isNumber: true,
  },
  {
    id: "currency",
    label: "Currency",
    sortable: true,
    minWidth: 90,
  },
  {
    id: "mode",
    label: "Mode",
    sortable: true,
    minWidth: 90,
  },
  {
    id: "benefits",
    label: "Benefits",
    sortable: false,
    minWidth: 160,
  },
  { id: "actions", label: "Actions", sortable: false, width: 120 },
];

// Generic sort comparator
function descendingComparator(a, b, orderBy) {
  const av = a?.[orderBy];
  const bv = b?.[orderBy];

  if (bv == null && av == null) return 0;
  if (bv == null) return -1;
  if (av == null) return 1;

  if (typeof bv === "number" && typeof av === "number") return bv - av;

  return String(bv).localeCompare(String(av));
}

function getComparator(order, orderBy) {
  return order === "desc"
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

// a11y helper
const visuallyHidden = {
  border: 0,
  clip: "rect(0 0 0 0)",
  height: 1,
  margin: -1,
  overflow: "hidden",
  padding: 0,
  position: "absolute",
  top: 20,
  width: 1,
};

// ---------- Main component ----------

export default function TransactionsTableImportationGoods({
 itemRecords = [],
  onEditRow, // (originalIndex: number) => void
  onViewRow, // (row: object) => void
  onDeleteRow, // (originalIndex: number) => void
  title = "IMPORTATION GOODS ITEMS",
  stickyHeader = true,
  maxHeight = 520,
  readOnly = false, // NEW
}) {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));
  const isSm = useMediaQuery(theme.breakpoints.down("md"));

  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("hsCode");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [query, setQuery] = useState("");

  // Search filter: HS, measure, currency, mode, benefits, description
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return itemRecords;

    return itemRecords.filter((r) =>
      [
        r.hsDesc,
        r.hsCode,
        r.measureUnit,
        r.currency,
        r.mode,
        (r.benefits || []).join(", "),
        r.desc,
      ]
        .filter(Boolean)
        .some((x) => String(x).toLowerCase().includes(q))
    );
  }, [itemRecords, query]);

  // Sorted + keep original index for seamless edit/delete
  const sorted = useMemo(() => {
    if (!filtered.length) return [];

    const withMeta = filtered.map((r) => {
      const originalIndex = itemRecords.indexOf(r);
      const totalNumeric =
        r?.total != null && r.total !== ""
          ? Number(r.total)
          : r?.unitPrice != null && r?.quantity != null
          ? Number(r.unitPrice) * Number(r.quantity)
          : null;

      return {
        ...r,
        __originalIndex: originalIndex,
        totalComputed: totalNumeric,
        quantityNumeric:
          r.quantity != null && r.quantity !== ""
            ? Number(r.quantity)
            : null,
        unitPriceNumeric:
          r.unitPrice != null && r.unitPrice !== ""
            ? Number(r.unitPrice)
            : null,
      };
    });

    let key = orderBy;
    if (orderBy === "total") key = "totalComputed";
    if (orderBy === "quantity") key = "quantityNumeric";
    if (orderBy === "unitPrice") key = "unitPriceNumeric";

    return [...withMeta].sort(getComparator(order, key));
  }, [filtered, itemRecords, order, orderBy]);

  // Pagination
  const paged = useMemo(() => {
    const start = page * rowsPerPage;
    return sorted.slice(start, start + rowsPerPage);
  }, [sorted, page, rowsPerPage]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
    setPage(0);
  };

  const showCol = {
    hsDesc: true,
    hsCode: !isXs,
    measureUnit: !isSm,
    quantity: true,
    unitPrice: !isXs,
    total: true,
    currency: !isXs,
    mode: !isXs,
    benefits: !isXs,
    actions: !readOnly, // NEW
  };


  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        border: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          p: 2,
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
          bgcolor: alpha(theme.palette.primary.main, 0.04),
          borderBottom: `1px solid ${alpha(
            theme.palette.divider,
            0.7
          )}`,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          flexWrap="wrap"
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {title}{" "}
            <Chip
              size="small"
              label={itemRecords.length}
              sx={{ ml: 0.5 }}
              color="primary"
              variant="outlined"
            />
          </Typography>
        </Stack>

        <Box sx={{ flex: 1 }} />

        <TextField
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          size="small"
          placeholder="Search HS, measure, currency, mode…"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ width: { xs: "100%", sm: 360 } }}
        />
      </Box>

      {/* Table */}
      <TableContainer
        sx={{ maxHeight: stickyHeader ? maxHeight : "unset" }}
      >
        <Table
          size="small"
          stickyHeader={stickyHeader}
          aria-label="importation goods table"
        >
          <TableHead>
            <TableRow>
              {columns.map((c) => {
                if (c.id === "hsDesc" && !showCol.hsDesc) return null;
                if (c.id === "hsCode" && !showCol.hsCode) return null;
                if (
                  c.id === "measureUnit" &&
                  !showCol.measureUnit
                )
                  return null;
                if (c.id === "quantity" && !showCol.quantity)
                  return null;
                if (
                  c.id === "unitPrice" &&
                  !showCol.unitPrice
                )
                  return null;
                if (c.id === "total" && !showCol.total) return null;
                if (
                  c.id === "currency" &&
                  !showCol.currency
                )
                  return null;
                if (c.id === "mode" && !showCol.mode) return null;
                if (c.id === "benefits" && !showCol.benefits) return null;
if (c.id === "actions" && !showCol.actions) return null;


                const common = {
                  key: c.id,
                  align: c.align,
                  sx: {
                    bgcolor: "primary.main",
                    color: "#fff",
                    p: 1,
                    position: stickyHeader ? "sticky" : "static",
                    top: 0,
                    zIndex: 1,
                    fontWeight: 700,
                    width: c.width,
                    minWidth: c.minWidth,
                    whiteSpace: "nowrap",
                  },
                };

                if (!c.sortable) {
                  return (
                    <TableCell {...common}>{c.label}</TableCell>
                  );
                }

                return (
                  <TableCell
                    {...common}
                    sortDirection={
                      orderBy === c.id ? order : false
                    }
                  >
                    <TableSortLabel
                      active={orderBy === c.id}
                      direction={
                        orderBy === c.id ? order : "asc"
                      }
                      onClick={() =>
                        handleRequestSort(c.id)
                      }
                      sx={{
                        "& .MuiTableSortLabel-icon": {
                          color: "#fff !important",
                        },
                        color: "#fff",
                        "&.Mui-active": { color: "#fff" },
                      }}
                    >
                      {c.label}
                      <Box component="span" sx={visuallyHidden}>
                        {order === "desc"
                          ? "sorted descending"
                          : "sorted ascending"}
                      </Box>
                    </TableSortLabel>
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>

          <TableBody>
            {paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={12}>
                  <EmptyState query={query} />
                </TableCell>
              </TableRow>
            ) : (
              paged.map((row, i) => {
                const displayIndex = i + page * rowsPerPage;
                const originalIndex =
                  typeof row.__originalIndex === "number"
                    ? row.__originalIndex
                    : displayIndex;

                const amount =
                  row.totalComputed ??
                  (row.total != null && row.total !== ""
                    ? Number(row.total)
                    : null);

                return (
                  <TableRow
                    hover
                    key={`${row.hsCode ?? "row"}-${originalIndex}`}
                    sx={{
                      "&:nth-of-type(odd)": {
                        backgroundColor: alpha(
                          theme.palette.primary.main,
                          0.02
                        ),
                      },
                    }}
                  >
                    {/* # (row number in current page) */}
                    <TableCell sx={{ fontWeight: 600 }}>
                      {displayIndex + 1}
                    </TableCell>

                    {/* HS Description */}
                    {showCol.hsDesc && (
                      <TableCell
                        title={String(row.hsDesc ?? "—")}
                      >
                        {row.hsDesc || "—"}
                      </TableCell>
                    )}

                    {/* HS Code */}
                    {showCol.hsCode && (
                      <TableCell
                        title={String(row.hsCode ?? "—")}
                      >
                        {row.hsCode || "—"}
                      </TableCell>
                    )}

                    {/* Measure Unit */}
                    {showCol.measureUnit && (
                      <TableCell>
                        {row.measureUnit || "—"}
                      </TableCell>
                    )}

                    {/* Quantity */}
                    {showCol.quantity && (
                      <TableCell align="right">
                        {fmtNum(row.quantity)}
                      </TableCell>
                    )}

                    {/* Unit Price */}
                    {showCol.unitPrice && (
                      <TableCell align="right">
                        {fmtNum(row.unitPrice)}
                      </TableCell>
                    )}

                    {/* Amount */}
                    {showCol.total && (
                      <TableCell align="right">
                        {fmtCurrency(row.currency, amount)}
                      </TableCell>
                    )}

                    {/* Currency */}
                    {showCol.currency && (
                      <TableCell>
                        {row.currency || "—"}
                      </TableCell>
                    )}

                    {/* Mode */}
                    {showCol.mode && (
                      <TableCell>
                        {row.mode || "—"}
                      </TableCell>
                    )}

                    {/* Benefits */}
                    {showCol.benefits && (
                      <TableCell>
                        {Array.isArray(row.benefits) &&
                        row.benefits.length > 0 ? (
                          <Stack
                            direction="row"
                            spacing={0.5}
                            flexWrap="wrap"
                            useFlexGap
                          >
                            {row.benefits
                              .slice(0, isSm ? 2 : 4)
                              .map((b, k) => (
                                <Chip
                                  key={`${b}-${k}`}
                                  size="small"
                                  label={benefitLabel(b)}
                                  variant="outlined"
                                  sx={{ borderRadius: 1 }}
                                />
                              ))}
                            {row.benefits.length >
                              (isSm ? 2 : 4) && (
                              <Chip
                                size="small"
                                label={`+${
                                  row.benefits.length -
                                  (isSm ? 2 : 4)
                                }`}
                              />
                            )}
                          </Stack>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                    )}

                   {/* Actions */}
{showCol.actions && (
  <TableCell sx={{ whiteSpace: "nowrap" }}>
    <Stack direction="row" spacing={0.5}>
      <Tooltip title="Edit item" arrow enterDelay={300}>
        <IconButton
          aria-label="edit"
          size="small"
          onClick={() => onEditRow?.(originalIndex)}
          color="primary"
        >
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Tooltip title="View details" arrow enterDelay={300}>
        <IconButton
          aria-label="view"
          size="small"
          onClick={() => onViewRow?.(row)}
          color="info"
        >
          <VisibilityIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Tooltip title="Delete item" arrow enterDelay={300}>
        <IconButton
          aria-label="delete"
          size="small"
          onClick={() => onDeleteRow?.(originalIndex)}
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

      {/* Footer: totals + pagination */}
      <Box
        sx={{
          px: 2,
          py: 1,
          display: "flex",
          alignItems: "center",
          gap: 2,
          borderTop: `1px solid ${alpha(
            theme.palette.divider,
            0.7
          )}`,
        }}
      >
        {/* <Totals itemRecords={filtered} /> */}

        <Box sx={{ flex: 1 }} />

        <TablePagination
          component="div"
          count={sorted.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          showFirstButton
          showLastButton
          labelRowsPerPage="Rows"
        />
      </Box>
    </Paper>
  );
}

// ---------- Subcomponents ----------

function Totals({ itemRecords }) {
  const total = useMemo(() => {
    return itemRecords.reduce((acc, r) => {
      const a =
        r?.total != null && r.total !== ""
          ? Number(r.total)
          : r?.unitPrice != null && r?.quantity != null
          ? Number(r.unitPrice) * Number(r.quantity)
          : 0;
      return acc + (Number.isFinite(a) ? Number(a) : 0);
    }, 0);
  }, [itemRecords]);

  if (!itemRecords.length) return null;

  const uniqueCurrencies = new Set(
    itemRecords
      .map((r) => r.currency)
      .filter(Boolean)
  );
  const oneCurrency =
    uniqueCurrencies.size === 1
      ? [...uniqueCurrencies][0]
      : null;

  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
    >
      <Typography
        variant="body2"
        sx={{ opacity: 0.7 }}
      >
        Total
      </Typography>
      <Divider orientation="vertical" flexItem />
      <Typography
        variant="subtitle2"
        sx={{ fontWeight: 700 }}
      >
        {oneCurrency
          ? fmtCurrency(oneCurrency, total)
          : fmtNum(total)}
      </Typography>
    </Stack>
  );
}

function EmptyState({ query }) {
  return (
    <Box sx={{ py: 6, textAlign: "center" }}>
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 700, mb: 0.5 }}
      >
        {query ? "No matches found" : "No goods records yet"}
      </Typography>
      <Typography
        variant="body2"
        sx={{ opacity: 0.7 }}
      >
        {query
          ? "Try adjusting your search terms."
          : "Goods you add will appear here."}
      </Typography>
    </Box>
  );
}

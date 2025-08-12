// TransactionsTable.jsx
import React, { useMemo, useState } from "react";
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
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import TransactionRecordDialog from "../modals/TransactionRecordDialog";
// ——— Helpers
const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const fmtNum = (v) => (v === null || v === undefined ? "—" : nf.format(v));
const fmtCurrency = (currency, amount) =>
  `${currency ?? ""}${currency ? " " : ""}${fmtNum(amount)}`;

const columns = [
  { id: "rownum", label: "#", sortable: false, width: 56 },
  { id: "hsCode", label: "HS Description", sortable: true, minWidth: 160 },
  { id: "efrisCode", label: "EFRIS/HS Code", sortable: true, minWidth: 140 },
  { id: "productType", label: "Type", sortable: true, minWidth: 120 },
  { id: "description", label: "Description", sortable: true, minWidth: 220 },
  { id: "unitPrice", label: "Unit Price", sortable: true, align: "right", minWidth: 120, isNumber: true },
  { id: "quantity", label: "Qty", sortable: true, align: "right", minWidth: 80, isNumber: true },
  { id: "amount", label: "Amount", sortable: true, align: "right", minWidth: 140, isNumber: true },
  { id: "benefits", label: "Benefits", sortable: false, minWidth: 160 },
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

// ——— Component
export default function TransactionsTableLocalSuppliesFirstTime({
  itemRecords = [],
  onEditRow,            // (index) => void
  onViewRow,            // (row) => void
  onDeleteRow,          // (index) => void
  title = "TRANSACTION ITEMS",
  stickyHeader = true,
  maxHeight = 520,
}) {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));
  const isSm = useMediaQuery(theme.breakpoints.down("md"));

  // State
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("hsCode");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [query, setQuery] = useState("");

  // Search filter (simple: checks a few key fields)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return itemRecords;
    return itemRecords.filter((r) =>
      [
        r.hsCode,
        r.efrisCode,
        r.productType,
        r.description,
        (r.benefits || []).join(", "),
      ]
        .filter(Boolean)
        .some((x) => String(x).toLowerCase().includes(q))
    );
  }, [itemRecords, query]);

  // Sorted
  const sorted = useMemo(() => {
    if (!orderBy) return filtered;
    const withAmount = filtered.map((r) => ({
      ...r,
      // If amount is missing, compute naive amount = unitPrice * quantity
      amountComputed:
        (r?.amount ?? null) == null && r?.unitPrice != null && r?.quantity != null
          ? Number(r.unitPrice) * Number(r.quantity)
          : r?.amount,
    }));
    const key = orderBy === "amount" ? "amountComputed" : orderBy;
    return [...withAmount].sort(getComparator(order, key));
  }, [filtered, order, orderBy]);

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

  // Responsive column visibility: hide some columns on very small screens
  const showCol = {
    efrisCode: !isXs,
    productType: !isXs,
    description: !isXs,
    unitPrice: !isXs,
    benefits: !isXs && !isSm ? true : !isSm, // hide on xs only
    amount: true,
    quantity: !isXs,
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
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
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
          <Tooltip title="Summary">
            <InfoOutlinedIcon
              fontSize="small"
              aria-hidden
              sx={{ opacity: 0.7 }}
            />
          </Tooltip>
        </Stack>

        <Box sx={{ flex: 1 }} />

        <TextField
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          size="small"
          placeholder="Search HS, EFRIS code, type, description…"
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
      <TableContainer sx={{ maxHeight: stickyHeader ? maxHeight : "unset" }}>
        <Table size="small" stickyHeader={stickyHeader} aria-label="transactions table">
          <TableHead>
            <TableRow>
              {columns.map((c) => {
                // conditional hide for some columns
                if (c.id === "efrisCode" && !showCol.efrisCode) return null;
                if (c.id === "productType" && !showCol.productType) return null;
                if (c.id === "description" && !showCol.description) return null;
                if (c.id === "unitPrice" && !showCol.unitPrice) return null;
                if (c.id === "quantity" && !showCol.quantity) return null;
                if (c.id === "benefits" && !showCol.benefits) return null;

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
                  return <TableCell {...common}>{c.label}</TableCell>;
                }
                return (
                  <TableCell {...common} sortDirection={orderBy === c.id ? order : false}>
                    <TableSortLabel
                      active={orderBy === c.id}
                      direction={orderBy === c.id ? order : "asc"}
                      onClick={() => handleRequestSort(c.id)}
                      sx={{
                        "& .MuiTableSortLabel-icon": { color: "#fff !important" },
                        color: "#fff",
                        "&.Mui-active": { color: "#fff" },
                      }}
                    >
                      {c.label}
                      <Box component="span" sx={visuallyHidden}>
                        {order === "desc" ? "sorted descending" : "sorted ascending"}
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
              paged.map((r, i) => {
                const idx = i + page * rowsPerPage;
                const amount = r.amount ?? (r.unitPrice != null && r.quantity != null
                  ? Number(r.unitPrice) * Number(r.quantity)
                  : null);

                return (
                  <TableRow
                    hover
                    key={`${r.efrisCode ?? "row"}-${idx}`}
                    sx={{
                      "&:nth-of-type(odd)": {
                        backgroundColor: alpha(theme.palette.primary.main, 0.02),
                      },
                    }}
                  >
                    {/* # */}
                    <TableCell sx={{ fontWeight: 600 }}>{idx + 1}</TableCell>

                    {/* HS */}
                    <TableCell title={String(r.hsCode ?? "—")}>{r.hsCode ?? "—"}</TableCell>

                    {/* EFRIS/HS Code */}
                    {showCol.efrisCode && (
                      <TableCell title={String(r.efrisCode ?? "—")}>
                        {r.efrisCode ?? "—"}
                      </TableCell>
                    )}

                    {/* Type */}
                    {showCol.productType && (
                      <TableCell>{r.productType ?? "—"}</TableCell>
                    )}

                    {/* Description */}
                    {showCol.description && (
                      <TableCell
                      sx={{
                        maxWidth: 220,                 // limit width so actions are visible
                        whiteSpace: "normal",          // allow wrapping
                        wordBreak: "break-word",       // break long words
                        overflowWrap: "anywhere",      // fallback for older browsers
                      }}
                    >
                      {r.description || "—"}
                    </TableCell>
                    )}

                    {/* Unit Price */}
                    {showCol.unitPrice && (
                      <TableCell align="right">{fmtNum(r.unitPrice)}</TableCell>
                    )}

                    {/* Qty */}
                    {showCol.quantity && (
                      <TableCell align="right">{fmtNum(r.quantity)}</TableCell>
                    )}

                    {/* Amount */}
                    <TableCell align="right">
                      {fmtCurrency(r.currency, amount)}
                    </TableCell>

                    {/* Benefits */}
                    {showCol.benefits && (
                      <TableCell>
                        {Array.isArray(r.benefits) && r.benefits.length > 0 ? (
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {r.benefits.slice(0, isSm ? 2 : 4).map((b, k) => (
                              <Chip
                                key={k}
                                size="small"
                                label={b}
                                variant="outlined"
                                sx={{ borderRadius: 1 }}
                              />
                            ))}
                            {r.benefits.length > (isSm ? 2 : 4) && (
                              <Chip
                                size="small"
                                label={`+${r.benefits.length - (isSm ? 2 : 4)}`}
                              />
                            )}
                          </Stack>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                    )}

                    {/* Actions */}
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      <Stack direction="row" spacing={0.5}>
                        <Tooltip title="Edit item" arrow enterDelay={300}>
                          <IconButton
                            aria-label="edit"
                            size="small"
                            onClick={() => (onEditRow ? onEditRow(idx) : null)}
                            color="primary"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="View details" arrow enterDelay={300}>
                          <IconButton
                            aria-label="view"
                            size="small"
                            onClick={() => onViewRow?.(r)}
                            color="info"
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete item" arrow enterDelay={300}>
                          <IconButton
                            aria-label="delete"
                            size="small"
                            onClick={() => (onDeleteRow ? onDeleteRow(idx) : null)}
                            color="error"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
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

      {/* Footer: totals + pagination */}
      <Box
        sx={{
          px: 2,
          py: 1,
          display: "flex",
          alignItems: "center",
          gap: 2,
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
        }}
      >
        <Totals itemRecords={filtered} />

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

// ——— Subcomponents

function Totals({ itemRecords }) {
  // Simple total: prefer explicit amount; else unitPrice*quantity
  const total = useMemo(() => {
    return itemRecords.reduce((acc, r) => {
      const a =
        r?.amount ?? (r?.unitPrice != null && r?.quantity != null
          ? Number(r.unitPrice) * Number(r.quantity)
          : 0);
      return acc + (Number.isFinite(a) ? Number(a) : 0);
    }, 0);
  }, [itemRecords]);

  if (!itemRecords.length) return null;

  // If multiple currencies exist, show "—"; otherwise show currency + total
  const uniqueCurrencies = new Set(itemRecords.map((r) => r.currency).filter(Boolean));
  const oneCurrency = uniqueCurrencies.size === 1 ? [...uniqueCurrencies][0] : null;

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      {/* <Typography variant="body2" sx={{ opacity: 0.7 }}>
        Totalff
      </Typography> */}
      <Divider orientation="vertical" flexItem />
      {/* <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        {oneCurrency ? fmtCurrency(oneCurrency, total) : fmtNum(total)}
      </Typography> */}
    </Stack>
  );
}

function EmptyState({ query }) {
  return (
    <Box sx={{ py: 6, textAlign: "center" }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
        {query ? "No matches found" : "No items yet"}
      </Typography>
      <Typography variant="body2" sx={{ opacity: 0.7 }}>
        {query
          ? "Try adjusting your search terms."
          : "Items you add will appear here."}
      </Typography>
    </Box>
  );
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

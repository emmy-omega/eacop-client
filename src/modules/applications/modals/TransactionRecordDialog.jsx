// TransactionRecordDialog.jsx
import React, { forwardRef, useMemo, useRef, useState } from 'react';
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  Slide,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
  Tooltip,
  Grid,
  Paper,
  Snackbar,
  Alert,
  Stack,
} from '@mui/material';
import AppBar from '@mui/material/AppBar';
import CloseIcon from '@mui/icons-material/Close';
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

// ---- helpers ---------------------------------------------------------------

const prettifyLabel = (key) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, (c) => c.toUpperCase());

const fmtNumber = (n) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n);

const fmtMoney = (n, currency) => {
  if (n == null || Number.isNaN(Number(n))) return '—';
  if (!currency) return fmtNumber(n);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(Number(n));
  } catch {
    return `${currency} ${fmtNumber(n)}`;
  }
};

// ---- key-value row ---------------------------------------------------------

function KVRow({ label, value, highlight = false }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '220px 1fr' },
        gap: 1.25,
        alignItems: 'center',
        borderBottom: (t) => `1px solid ${t.palette.divider}`,
        py: 1.1,
        px: { xs: 0.5, sm: 2 },
        borderRadius: 1.5,
        ...(highlight && {
          background: (t) =>
            t.palette.mode === 'dark' ? 'rgba(25,118,210,0.08)' : 'rgba(244,248,255,0.7)',
        }),
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{ color: 'primary.dark', fontWeight: 700, minWidth: 120 }}
      >
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Box>
  );
}

// ---- main component --------------------------------------------------------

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
  const [sb, setSb] = useState({ open: false, msg: '', sev: 'success' });
  const printRef = useRef(null);

  const sections = useMemo(() => {
    const r = record ?? {};
   const purpose =
      applicationPurpose ||
      r.applicationPurpose ||
      '';

    const isLocalSupplyPurpose =
      purpose === 'LOCAL_SUPPLY_PAYMENT_AMENDMENT' ||
      purpose === 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME';
    // CHANGED: compute a robust amount for display everywhere
    const amountFinal =
      r.amount ??
      r.amountComputed ??
      (r.unitPrice != null && r.quantity != null
        ? Number(r.unitPrice) * Number(r.quantity)
        : null);

    // CHANGED: groups keyed to your current row shape (codeDescription + hsCode + efrisCode)
    const groups = [
            {
        title: 'Codes',
        icon: <NumbersIcon />,
        extra: isLocalSupplyPurpose
          ? // 🔹 LOCAL SUPPLY: show EFRIS Code + Description, hide HS Code
            (r.efrisCode || r.codeDescription ? (
              <Box
                sx={{
                  p: { xs: 1, sm: 1.5 },
                  borderRadius: 2,
                  background:
                    theme.palette.mode === 'dark'
                      ? 'rgba(25,118,210,0.08)'
                      : 'rgba(244,248,255,0.7)',
                  border: (t) => `1px dashed ${t.palette.primary.light}`,
                }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <KVRow
                      label={FIELD_LABELS['efrisCode'] ?? 'EFRIS Code'}
                      value={<strong>{r.efrisCode ?? '—'}</strong>}
                      highlight
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <KVRow
                      label={FIELD_LABELS['codeDescription'] ?? 'EFRIS Code Description'}
                      value={<strong>{r.codeDescription ?? '—'}</strong>}
                      highlight
                    />
                  </Grid>
                </Grid>
              </Box>
            ) : undefined)
          : // 🔹 OTHER PURPOSES: show HS Code only, hide EFRIS + description
            (r.hsCode ? (
              <Box
                sx={{
                  p: { xs: 1, sm: 1.5 },
                  borderRadius: 2,
                  background:
                    theme.palette.mode === 'dark'
                      ? 'rgba(25,118,210,0.08)'
                      : 'rgba(244,248,255,0.7)',
                  border: (t) => `1px dashed ${t.palette.primary.light}`,
                }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <KVRow
                      label={FIELD_LABELS['hsCode'] ?? 'HS Code'}
                      value={<strong>{r.hsCode ?? '—'}</strong>}
                      highlight
                    />
                  </Grid>
                </Grid>
              </Box>
            ) : undefined),
        // 🔹 Keys to show in the table section
        keys: isLocalSupplyPurpose
          ? ['efrisCode', 'codeDescription', 'productType'] // no hsCode
          : ['hsCode', 'productType'],                      // no efrisCode / codeDescription
      },

      {
        title: 'Item Details',
        icon: <Inventory2OutlinedIcon />,
        // CHANGED: description is your user-entered Item Description
        keys: ['description', 'brand', 'model', 'origin', 'serial'],
      },
      {
        title: 'Amounts',
        icon: <MonetizationOnOutlinedIcon />,
        // CHANGED: include currency + measureUnit for clarity
        keys: ['currency', 'measureUnit', 'unitPrice', 'quantity', 'amount'],
      },
      {
        title: 'Benefits / Taxes',
        icon: <LocalOfferOutlinedIcon />,
        // supports both benefits and taxBenefits; will render chips
        keys: ['benefits', 'taxBenefits', 'benefitsBreakDown'],
      },
      {
        title: 'Integration / Meta',
        icon: <IntegrationInstructionsOutlinedIcon />,
        // include measureUnitCode and any common meta you might pass
        keys: ['measureUnitCode', 'instanceId', 'transactionItem', 'review', 'author', 'createdOn', 'lastUpdatedOn'],
      },
    ];

    // CHANGED: numeric formatting with currency + computed fallback for amount
    const mapValue = (k, v) => {
      if (k === 'amount')       return fmtMoney(amountFinal, r.currency);
      if (k === 'unitPrice')    return fmtMoney(v, r.currency);
      if (k === 'quantity')     return fmtNumber(Number(v || 0));
      if (k === 'currency')     return String(v || r.currency || '—').toUpperCase();
      // measureUnit is a plain label (already human-readable)
      return undefined;
    };

    const pickRows = (keys) =>
      keys
        .map((k) => {
          const exists = Object.prototype.hasOwnProperty.call(r, k);
          if (!exists) return null;
          const raw = r[k];
          const custom = mapValue(k, raw);
          const label = FIELD_LABELS[k] ?? prettifyLabel(k);
          let value;

          // Render arrays (benefits, etc.) as chips
          if (k === 'benefits' || k === 'taxBenefits') {
            const arr = Array.isArray(raw) ? raw : [];
            value = arr.length ? (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {arr.map((b, idx) => (
                  <Chip
                    key={`${b}-${idx}`}
                    icon={<LocalOfferOutlinedIcon />}
                    variant="outlined"
                    size="small"
                    label={TAX_LABELS[b] ?? b}
                  />
                ))}
              </Stack>
            ) : (
              '—'
            );
          } else if (Array.isArray(raw)) {
            value = raw.length ? (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {raw.map((v, i) => (
                  <Chip key={i} variant="outlined" size="small" label={String(v)} />
                ))}
              </Stack>
            ) : (
              '—'
            );
          } else if (typeof raw === 'number') {
            value = fmtNumber(raw);
          } else if (raw === null || raw === undefined || raw === '') {
            value = '—';
          } else {
            value = String(raw);
          }

          if (custom !== undefined) value = <strong>{custom}</strong>;
          return <KVRow key={k} label={label} value={value} />;
        })
        .filter(Boolean);

    // CHANGED: catch-all for any additional fields not covered above
    const allListedKeys = new Set(groups.flatMap(g => g.keys || []));
    const additionalKeys = Object.keys(r).filter(k => !allListedKeys.has(k));
    const AdditionalSection =
      additionalKeys.length > 0
        ? {
            title: 'Additional Data',
            icon: <InfoOutlinedIcon />,
            keys: additionalKeys,
          }
        : null;

    return { groups: AdditionalSection ? [...groups, AdditionalSection] : groups, pickRows, amountFinal };
  }, [record, FIELD_LABELS, TAX_LABELS, theme.palette.mode]);
  const purpose =
    applicationPurpose ||
    record?.applicationPurpose ||
    '';
  const isLocalSupplyPurpose =
    purpose === 'LOCAL_SUPPLY_PAYMENT_AMENDMENT' ||
    purpose === 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME';
  const doPrint = () => {
    if (!printRef.current) return;
    const toPrint = printRef.current.innerHTML;
    const original = document.body.innerHTML;
    document.body.innerHTML = toPrint;
    window.print();
    document.body.innerHTML = original;
    window.location.reload();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="md"
        fullScreen={fullScreen}
        TransitionComponent={Transition}
        PaperProps={{
          sx: {
            borderRadius: fullScreen ? 0 : 3,
            overflow: 'hidden',
            boxShadow: '0 8px 32px 0 #1976d220',
            background: (t) =>
              t.palette.mode === 'dark' ? 'rgba(20,20,24,0.98)' : 'rgba(255,255,255,0.99)',
          },
        }}
      >
        <AppBar
          elevation={0}
          position="relative"
          sx={{
            px: 1,
            background: (t) =>
              t.palette.mode === 'dark'
                ? 'linear-gradient(93deg,#1976d2 0%,#0d47a1 100%)'
                : 'linear-gradient(93deg,#1976d2 0%,#64b5f6 100%)',
          }}
        >
          <Toolbar variant="dense" sx={{ minHeight: 56 }}>
            <InfoOutlinedIcon sx={{ mr: 1, fontSize: 24 }} />
            <Typography sx={{ fontWeight: 800, letterSpacing: 0.2, mr: 'auto' }}>
              {title}
            </Typography>

            <Tooltip title="Print">
              <IconButton size="small" onClick={doPrint} edge="end">
                <PrintOutlinedIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Close">
              <IconButton size="small" onClick={onClose} edge="end" sx={{ ml: 0.5 }}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        <Box
          sx={{
            height: 3,
            width: '100%',
            background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)',
            boxShadow: '0 1px 7px #2196f33c',
          }}
        />

        <DialogContent
          dividers
          sx={{
            background: (t) =>
              t.palette.mode === 'dark' ? 'rgba(12,20,28,0.22)' : 'rgba(245,250,255,0.13)',
            p: { xs: 1.5, sm: 2.5 },
          }}
        >
          {!record ? (
            <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 3 }}>
              No record selected.
            </Typography>
          ) : (
            <Box ref={printRef}>
              {/* CHANGED: header summary uses computed amount + shows codeDescription nicely */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  mb: 2,
                  borderRadius: 2,
                  border: (t) => `1px solid ${t.palette.divider}`,
                }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <NumbersIcon />
                      <Box>
                      <Typography variant="body2" color="text.secondary">
  Code
</Typography>
<Typography variant="subtitle1" fontWeight={800}>
  {isLocalSupplyPurpose
    ? (record?.efrisCode ?? '—')   // LOCAL SUPPLY → show EFRIS code
    : (record?.hsCode ?? '—')      // OTHER → show HS code
  }
</Typography>
<Typography variant="caption" color="text.secondary">
  {isLocalSupplyPurpose
    ? (record?.codeDescription ?? ' ') // LOCAL SUPPLY → show description
    : ' '                              // OTHER → hide EFRIS description
  }
</Typography>

                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <MonetizationOnOutlinedIcon />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Amount
                        </Typography>
                        <Typography variant="subtitle1" fontWeight={800}>
                          {fmtMoney(
                            sections.amountFinal,
                            record?.currency
                          )}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>
              </Paper>

              {sections.groups.map((g, idx) => {
                const rows = g.keys ? sections.pickRows(g.keys) : null;
                const hasRows = rows && rows.length > 0;
                if (!hasRows && !g.extra) return null;

                return (
                  <Paper
                    key={idx}
                    elevation={0}
                    sx={{
                      mb: 2,
                      borderRadius: 2,
                      overflow: 'hidden',
                      border: (t) => `1px solid ${t.palette.divider}`,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        py: 1,
                        px: 2,
                        background: (t) =>
                          t.palette.mode === 'dark'
                            ? 'rgba(25,118,210,0.12)'
                            : 'rgba(25,118,210,0.06)',
                      }}
                    >
                      {g.icon}
                      <Typography variant="subtitle2" fontWeight={800}>
                        {g.title}
                      </Typography>
                    </Box>

                    <Box sx={{ p: { xs: 1, sm: 2 } }}>
                      {g.extra ? (
                        <>
                          {g.extra}
                          {hasRows && <Divider sx={{ my: 1.5 }} />}
                        </>
                      ) : null}
                      <Box>{rows}</Box>
                    </Box>
                  </Paper>
                );
              })}
            </Box>
          )}
        </DialogContent>
      </Dialog>

      <Snackbar
        open={sb.open}
        autoHideDuration={2500}
        onClose={() => setSb((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={sb.sev}
          onClose={() => setSb((s) => ({ ...s, open: false }))}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {sb.msg}
        </Alert>
      </Snackbar>
    </>
  );
}

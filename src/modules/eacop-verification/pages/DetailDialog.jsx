// DetailDialog.jsx
import React, { useMemo } from 'react';
import {
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  IconButton,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import Slide from '@mui/material/Slide';

import AssignmentIcon from '@mui/icons-material/Assignment';
import BadgeIcon from '@mui/icons-material/Badge';
import BusinessIcon from '@mui/icons-material/Business';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CommentIcon from '@mui/icons-material/Comment';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseIcon from '@mui/icons-material/Close';

// ---------- helpers ----------
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const prettify = (key) =>
  key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

const isEmpty = (val) =>
  val == null ||
  (typeof val === 'string' && val.trim() === '') ||
  (Array.isArray(val) && val.length === 0) ||
  (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0);

const numberFmt = (amount) =>
  amount != null && amount !== ''
    ? new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(amount)
    : '—';

const currencyFmt = (amount, currency = 'UGX') =>
  amount != null && amount !== ''
    ? new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 2
      }).format(amount)
    : '—';

const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');
const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString(undefined, { hour12: false }) : '—';

const Row = ({ label, value }) =>
  isEmpty(value) ? null : (
    <Box sx={{ display: 'flex', gap: 1, mb: 0.5, alignItems: 'baseline' }}>
      <Typography component="span" fontWeight={600} sx={{ minWidth: 170 }}>
        {label}:
      </Typography>
      <Typography component="span" sx={{ wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Box>
  );

const Section = ({ icon, title, children }) =>
  children ? (
    <Box sx={{ gridColumn: '1 / -1', mt: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        {icon}
        <Typography variant="subtitle1" fontWeight={700} ml={1}>
          {title}
        </Typography>
      </Box>
      <Divider sx={{ mb: 1 }} />
      {children}
    </Box>
  ) : null;

// Render object as rows (skip nested objects/arrays)
const renderRows = (obj, formatters = {}) =>
  Object.entries(obj || {}).map(([k, v]) => {
    if (typeof v === 'object' || Array.isArray(v) || isEmpty(v)) return null;
    const val = formatters[k] ? formatters[k](v) : v;
    return <Row key={k} label={prettify(k)} value={val} />;
  });

// Deduplicate attachments by type + name + description
const dedupeAttachments = (attachments = []) => {
  const seen = new Set();
  return attachments.filter((a) => {
    const key = [
      a.attachmentType || '',
      a.fileName || '',
      a.fileDescription || ''
    ].join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// ---------- main component ----------
export default function DetailDialog({ open, onClose, app, loading = false, error = '' }) {

  const theme = useTheme();
  const bgAccent = alpha(theme.palette.primary.main, 0.04);

  const isLocalSupply = useMemo(() => {
    const raw = (app?.applicationPurpose || '').toString().toUpperCase();
    if (!raw) return false;
    return raw.includes('LOCAL_SUPPLY') || raw.includes('LOCAL SUPPLY');
  }, [app?.applicationPurpose]);

  const rawAttachments = app?.attachments || [];
  const attachments = useMemo(
    () => dedupeAttachments(rawAttachments),
    [rawAttachments]
  );
  const remarks = app?.remarks || [];
  const reviews = app?.reviews || [];

  const items = app?.transactionDetails?.transactionItems || [];

  const itemsByType = useMemo(() => {
    const map = {};
    items.forEach((it) => {
      const type = it.itemType || 'Item';
      if (!map[type]) map[type] = [];
      map[type] = [...map[type], it];
    });
    return map;
  }, [items]);

  const statusChipColor = useMemo(() => {
    switch (app?.status) {
      case 'SUBMITTED':
      case 'CONFIRMED':
      case 'VERIFIED':
      case 'APPROVED':
      case 'RECOMMENDED':
        return 'success';
      case 'CONTRACTOR_REJECTED':
      case 'NOT_RECOMMENDED':
      case 'REJECTED':
        return 'error';
      case 'CLARIFICATION_REQUESTED':
      case 'RE_VERIFIED':
        return 'warning';
      default:
        return 'default';
    }
  }, [app?.status]);

  // top-level scalar fields to show
  const basicScalars = (({
    referenceNo,
    applicationPurpose,
    createdOn,
    lastUpdatedOn,
    instanceId,
    verificationLevel
  }) => ({
    ReferenceNo: referenceNo,
    Purpose: applicationPurpose?.replace(/_/g, ' '),
    InstanceId: instanceId,
    CreatedOn: formatDateTime(createdOn),
    LastUpdatedOn: formatDateTime(lastUpdatedOn),
    VerificationLevel: verificationLevel
  }))(app || {});

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      TransitionComponent={Transition}
      aria-labelledby="app-details-title"
      PaperProps={{
        sx: {
          borderRadius: 2.5,
          boxShadow: '0 18px 45px rgba(0,0,0,0.20)',
          background: 'rgba(255,255,255,0.98)'
        }
      }}
      BackdropProps={{
        sx: { backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)' }
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
        <AssignmentIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
        <DialogTitle
          id="app-details-title"
          sx={{ p: 0, fontWeight: 800, flexGrow: 1 }}
        >
          {app?.referenceNo || 'Application Details'}
        </DialogTitle>

        {app?.status && (
          <Chip
            label={app.status}
            color={statusChipColor}
            size="small"
            sx={{ mr: 1, fontWeight: 600 }}
          />
        )}

        {app?.verificationLevel && (
          <Chip
            label={`Level: ${app.verificationLevel}`}
            size="small"
            variant="outlined"
          />
        )}

        <IconButton onClick={onClose} aria-label="close" sx={{ ml: 1 }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box
        sx={{
          height: 3,
          background: 'linear-gradient(93deg,#1976d2 20%,#FFF9C4 100%)',
          mb: 2
        }}
      />

      {/* Body */}
      <DialogContent dividers sx={{ p: 0 }}>
  {error ? (
    <Box sx={{ p: 3 }}>
      <Typography color="error" fontWeight={700}>
        {error}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Close and try again.
      </Typography>
    </Box>
  ) : loading || !app ? (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
      <CircularProgress />
    </Box>
  ) : (
          <Box
      sx={{
        p: 3,
        backgroundColor: bgAccent,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        gap: 2
      }}
    >
            {/* BASIC INFORMATION */}
            <Section icon={<InfoOutlinedIcon color="primary" />} title="Basic Information">
              {renderRows(basicScalars)}
              {/* Status row as chip, but only once */}
              {app.status && (
                <Row
                  label="Status"
                  value={
                    <Chip
                      size="small"
                      color={statusChipColor}
                      label={app.status}
                      sx={{ fontWeight: 600 }}
                    />
                  }
                />
              )}
            </Section>

            {/* SUPPLIER */}
            <Section icon={<BusinessIcon color="primary" />} title="Supplier Details">
              {renderRows(app?.supplierDetails)}
            </Section>

            {/* CLIENT */}
            <Section icon={<BadgeIcon color="primary" />} title="Client Details">
              {renderRows(app?.clientDetails)}
            </Section>

            {/* CONTRACT */}
            <Section icon={<ReceiptLongIcon color="primary" />} title="Contract Details">
              {renderRows(app?.contractDetails, {
                startDate: formatDate,
                endDate: formatDate,
                value: (v) => currencyFmt(v, app?.contractDetails?.currency)
              })}
            </Section>

            {/* TRANSACTION META + ITEMS */}
           {/* TRANSACTION META + ITEMS */}
<Section icon={<Inventory2Icon color="primary" />} title="Transaction Details">
  {/* Transaction metadata (excluding items list) */}
  {renderRows(
    (() => {
      const td = app?.transactionDetails || {};
      const { transactionItems, ...meta } = td;
      return meta;
    })(),
    {
      transactionStartDate: formatDate,
      transactionEndDate: formatDate
    }
  )}

  {/* Transaction items grouped by type */}
  {Object.entries(itemsByType).map(([type, list]) => {
    if (!list || !list.length) return null;

    const isVehicleType = type.toLowerCase() === 'vehicle';

    // ───────────────────────────── VEHICLE ITEMS ─────────────────────────────
    if (isVehicleType) {
      return (
        <Box key={type} sx={{ mt: 2 }}>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, mb: 0.5 }}
          >
            Items – Vehicle
          </Typography>

          <Table
            size="small"
            sx={{
              borderRadius: 1,
              overflow: 'hidden',
              backgroundColor: 'background.paper'
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>
                  Registered&nbsp;Owner
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Vehicle&nbsp;Make</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>
                  Engine&nbsp;Number
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }}>
                  Manufacture&nbsp;Year
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }}>
                  Mode&nbsp;of&nbsp;Importation
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.map((it, idx) => (
                <TableRow key={it.instanceId || idx}>
                  <TableCell>{idx + 1}</TableCell>
                  <TableCell>{it.registeredOwnerName || '—'}</TableCell>
                  <TableCell>{it.vehicleMake || '—'}</TableCell>
                  <TableCell>{it.vehicleEngineNumber || '—'}</TableCell>
                  <TableCell>{it.manufactureYear || '—'}</TableCell>
                  <TableCell>{it.modeOfImportation || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      );
    }

    // ───────────────────── OTHER ITEM TYPES (Product, etc.) ──────────────────
    const showHs = !isLocalSupply;
    const showEfris = isLocalSupply;

    return (
      <Box key={type} sx={{ mt: 2 }}>
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 700, mb: 0.5 }}
        >
          Items – {type}
        </Typography>

        <Table
          size="small"
          sx={{
            borderRadius: 1,
            overflow: 'hidden',
            backgroundColor: 'background.paper'
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Product&nbsp;Type</TableCell>
              {showEfris && (
                <TableCell sx={{ fontWeight: 700 }}>
                  EFRIS&nbsp;Code
                </TableCell>
              )}
              {showHs && (
                <TableCell sx={{ fontWeight: 700 }}>
                  HS&nbsp;Code
                </TableCell>
              )}
              {list.some((i) => i.modeOfImportation) && (
                <TableCell sx={{ fontWeight: 700 }}>Mode</TableCell>
              )}
              {list.some((i) => i.measureUnit) && (
                <TableCell sx={{ fontWeight: 700 }}>
                  Measure&nbsp;Unit
                </TableCell>
              )}
              {list.some((i) => i.currency) && (
                <TableCell sx={{ fontWeight: 700 }}>
                  Currency
                </TableCell>
              )}
              {list.some((i) => i.unitPrice != null) && (
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Unit&nbsp;Price
                </TableCell>
              )}
              {list.some((i) => i.quantity != null) && (
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Quantity
                </TableCell>
              )}
              {list.some((i) => i.amount != null) && (
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Amount
                </TableCell>
              )}
              {list.some((i) => i.customsDuty != null) && (
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Customs&nbsp;Duty
                </TableCell>
              )}
              <TableCell sx={{ fontWeight: 700 }}>Benefits</TableCell>
              {list.some((i) => i.review) && (
                <TableCell sx={{ fontWeight: 700 }}>
                  L1&nbsp;Review
                </TableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {list.map((it, idx) => {
              const benefits = Array.isArray(it.benefits) ? it.benefits : [];
              const review = it.review;

              return (
                <TableRow key={it.instanceId || idx}>
                  <TableCell>{idx + 1}</TableCell>
                  <TableCell sx={{ maxWidth: 260 }}>
                    {it.codeDescription || it.description || '—'}
                  </TableCell>
                  <TableCell>{it.productType || '—'}</TableCell>
                  {showEfris && (
                    <TableCell>{it.efrisCode || '—'}</TableCell>
                  )}
                  {showHs && <TableCell>{it.hsCode || '—'}</TableCell>}
                  {list.some((i) => i.modeOfImportation) && (
                    <TableCell>{it.modeOfImportation || '—'}</TableCell>
                  )}
                  {list.some((i) => i.measureUnit) && (
                    <TableCell>{it.measureUnit || '—'}</TableCell>
                  )}
                  {list.some((i) => i.currency) && (
                    <TableCell>{it.currency || '—'}</TableCell>
                  )}
                  {list.some((i) => i.unitPrice != null) && (
                    <TableCell align="right">
                      {numberFmt(it.unitPrice)}
                    </TableCell>
                  )}
                  {list.some((i) => i.quantity != null) && (
                    <TableCell align="right">
                      {numberFmt(it.quantity)}
                    </TableCell>
                  )}
                  {list.some((i) => i.amount != null) && (
                    <TableCell align="right">
                      {numberFmt(it.amount)}
                    </TableCell>
                  )}
                  {list.some((i) => i.customsDuty != null) && (
                    <TableCell align="right">
                      {numberFmt(it.customsDuty)}
                    </TableCell>
                  )}

                  {/* Benefits */}
                  <TableCell>
                    {benefits.length ? (
                      <Box
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 0.5
                        }}
                      >
                        {benefits.map((b) => (
                          <Chip
                            key={b}
                            size="small"
                            label={b}
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    ) : (
                      '—'
                    )}
                  </TableCell>

                  {/* L1 Review summary */}
                  {list.some((i) => i.review) && (
                    <TableCell>
                      {!review ? (
                        '—'
                      ) : (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 0.25
                          }}
                        >
                          <Chip
                            size="small"
                            color={
                              review.approved
                                ? 'success'
                                : review.approved === false
                                ? 'error'
                                : 'default'
                            }
                            label={
                              review.approved
                                ? 'Approved'
                                : review.approved === false
                                ? 'Rejected'
                                : 'Pending'
                            }
                            sx={{ alignSelf: 'flex-start' }}
                          />
                          <Typography variant="caption">
                            Qty: {numberFmt(review.quantity)} | Amt:{' '}
                            {numberFmt(review.amount)}
                          </Typography>
                          {Array.isArray(review.benefits) &&
                            review.benefits.length > 0 && (
                              <Typography variant="caption">
                                Benefits: {review.benefits.join(', ')}
                              </Typography>
                            )}
                        </Box>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
    );
  })}
</Section>


            {/* ATTACHMENTS (deduped) */}
            {attachments.length > 0 && (
              <Section icon={<AttachFileIcon color="primary" />} title="Attachments">
                <List dense disablePadding>
                  {attachments.map((att, i) => (
                    <ListItem key={i} disableGutters sx={{ py: 0.2 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <AttachFileIcon fontSize="small" color="action" />
                      </ListItemIcon>
                      <ListItemText
                        primary={att.fileName}
                        secondary={
                          att.fileDescription ||
                          att.attachmentType ||
                          att.fileType
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Section>
            )}

            {/* REMARKS TIMELINE */}
            {remarks.length > 0 && (
              <Section icon={<CommentIcon color="primary" />} title="Remarks">
                <List dense disablePadding>
                  {remarks.map((r, i) => (
                    <ListItem key={i} disableGutters sx={{ py: 0.4 }}>
                      <ListItemText
                        primary={
                          <>
                            <Typography
                              variant="body2"
                              component="span"
                              sx={{ fontWeight: 600 }}
                            >
                              {r.author || 'Unknown'}
                            </Typography>
                            {r.applicationStatus && (
                              <Chip
                                size="small"
                                variant="outlined"
                                sx={{ ml: 1 }}
                                label={r.applicationStatus}
                              />
                            )}
                            {r.verificationLevel && (
                              <Chip
                                size="small"
                                variant="outlined"
                                sx={{ ml: 0.5 }}
                                label={r.verificationLevel}
                              />
                            )}
                          </>
                        }
                        secondary={
                          <Typography
                            variant="body2"
                            sx={{ whiteSpace: 'pre-wrap' }}
                          >
                            {r.message}
                          </Typography>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Section>
            )}

           
          </Box>
        )}
      </DialogContent>

      {/* Footer */}
      <DialogActions sx={{ py: 1, px: 2.5, bgcolor: 'grey.50' }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ flexGrow: 1 }}
        >
          Created: {formatDateTime(app?.createdOn)} • Last updated:{' '}
          {formatDateTime(app?.lastUpdatedOn)}
        </Typography>
        <Button
          onClick={onClose}
          variant="contained"
          startIcon={<CloseIcon />}
          sx={{ fontWeight: 700 }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

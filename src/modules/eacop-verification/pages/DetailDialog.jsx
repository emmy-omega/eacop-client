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

const currencyFmt = (amount, currency = 'UGX') =>
  amount != null
    ? new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
    : '—';

const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');

const Row = ({ label, value }) =>
  isEmpty(value) ? null : (
    <Box sx={{ display: 'flex', gap: 1, mb: 0.5, alignItems: 'baseline' }}>
      <Typography component="span" fontWeight={600} sx={{ minWidth: 160 }}>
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

// ---------- main component ----------
export default function DetailDialog({ open, onClose, app }) {
  const theme = useTheme();
  const bgAccent = alpha(theme.palette.primary.main, 0.07);

  const { attachments = [], remarks = [], reviews = [] } = app || {};
  const items = app?.transactionDetails?.transactionItems || [];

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

  // top‑level scalar fields to show
  const basicScalars = (({
    referenceNo,
    applicationPurpose,
    createdOn,
    
    status,
    verificationLevel
  }) => ({
    ReferenceNo: referenceNo,
    Purpose: applicationPurpose?.replace(/_/g, ' '),
    CreatedOn: formatDate(createdOn),
    
    VerificationLevel: verificationLevel
  }))(app || {});

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      TransitionComponent={Transition}
      aria-labelledby="app-details-title"
      PaperProps={{
        sx: { borderRadius: 1.5, boxShadow: '0 8px 32px 0 #1976d222', background: 'rgba(255,255,255,0.98)' }
      }}
      BackdropProps={{
        sx: { backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }
      }}
    >
     
      <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
        <AssignmentIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
        <DialogTitle id="app-details-title" sx={{ p: 0, fontWeight: 800, flexGrow: 1 }}>
          Application Details
        </DialogTitle>
        <IconButton onClick={onClose} aria-label="close">
          <CloseIcon />
        </IconButton>
      </Box>
      <Box sx={{ height: 3, background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)', mb: 2 }} />

     
      <DialogContent dividers sx={{ p: 0 }}>
        {!app ? (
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
          <Section icon={<InfoOutlinedIcon color="primary" />} title="Basic Information">
  {renderRows(basicScalars)}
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
</Section>

          
            <Section icon={<BusinessIcon color="primary" />} title="Supplier Details">
              {renderRows(app?.supplierDetails)}
            </Section>

            <Section icon={<BadgeIcon color="primary" />} title="Client Details">
              {renderRows(app?.clientDetails)}
            </Section>

          
            <Section icon={<ReceiptLongIcon color="primary" />} title="Contract Details">
              {renderRows(app?.contractDetails, {
                startDate: formatDate,
                endDate: formatDate,
                value: (v) => currencyFmt(v, app?.contractDetails?.currency)
              })}
            </Section>

         
            <Section icon={<Inventory2Icon color="primary" />} title="Transaction Details">
              {renderRows(app?.transactionDetails, {
                transactionStartDate: formatDate,
                transactionEndDate: formatDate
              })}

             
              <Table size="small" sx={{ mt: 1 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Description</TableCell>
                    <TableCell>Item&nbsp;Type</TableCell>
                    <TableCell>Entry&nbsp;No</TableCell>
                    <TableCell>Owner</TableCell>
                    <TableCell align="right">Invoice&nbsp;Value</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No items
                      </TableCell>
                    </TableRow>
                  )}
                  {items.map((it, idx) => (
                    <TableRow key={idx}>
                      <TableCell sx={{ maxWidth: 220, wordBreak: 'break-word' }}>{it.description || '—'}</TableCell>
                      <TableCell>{it.itemType}</TableCell>
                      <TableCell>{it.entryNumber}</TableCell>
                      <TableCell>{it.registeredOwnerName}</TableCell>
                      <TableCell align="right">{currencyFmt(it.dutiableInvoiceValue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>

          
            {attachments.length > 0 && (
              <Section icon={<AttachFileIcon color="primary" />} title="Attachments">
                <List dense disablePadding>
                  {attachments.map((att, i) => (
                    <ListItem key={i} disableGutters sx={{ py: 0.2 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <AttachFileIcon fontSize="small" color="action" />
                      </ListItemIcon>
                      <ListItemText primary={att.fileName} secondary={att.fileDescription} />
                    </ListItem>
                  ))}
                </List>
              </Section>
            )}

    
            {remarks.length > 0 && (
              <Section icon={<CommentIcon color="primary" />} title="Remarks">
                <List dense disablePadding>
                  {remarks.map((r, i) => (
                    <ListItem key={i} disableGutters sx={{ py: 0.4 }}>
                      <ListItemText primary={r.message} secondary={`${r.applicationStatus} • ${r.author}`} />
                    </ListItem>
                  ))}
                </List>
              </Section>
            )}

        
            {reviews.length > 0 && (
              <Section icon={<InfoOutlinedIcon color="primary" />} title="Reviews">
                <List dense disablePadding>
                  {reviews.map((rev, i) => (
                    <ListItem key={i} disableGutters sx={{ py: 0.4 }}>
                      <ListItemText primary={rev.comment || '—'} secondary={`By: ${rev.reviewer || '—'}`} />
                    </ListItem>
                  ))}
                </List>
              </Section>
            )}
          </Box>
        )}
      </DialogContent>

    
      <DialogActions sx={{ py: 1, px: 2, bgcolor: 'grey.50' }}>
        <Button onClick={onClose} variant="contained" startIcon={<CloseIcon />} sx={{ fontWeight: 700 }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

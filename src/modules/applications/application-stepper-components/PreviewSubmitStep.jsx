import React, { useRef, useState, useEffect,useMemo } from 'react';
import {
  Box, Typography, Paper, Divider, Button, Grid, Chip,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Snackbar, Alert, Tooltip, IconButton, Stack, useMediaQuery
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { LoadingButton } from '@mui/lab';

import CircularProgress from '@mui/material/CircularProgress';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import PrintIcon from '@mui/icons-material/Print';
import DownloadIcon from '@mui/icons-material/Download';
import DescriptionIcon from '@mui/icons-material/Description';
import GroupIcon from '@mui/icons-material/Group';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import BusinessIcon from '@mui/icons-material/Business';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import TransactionsTableLocalSuppliesAmmendment from '../tables/TransactionsTableLocalSuppliesAmmendment';
import TransactionsTableLocalSuppliesFirstTime from '../tables/TransactionsTableLocalSuppliesFirstTime';
import TransactionsTableImportationGoods from '../tables/TransactionsTableImportationGoods';

import jsPDF from 'jspdf';
import 'jspdf-autotable';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import ApplicationsApis from '../apis/ApplicationsApis';
import { useNavigate } from 'react-router-dom';

/* ---------------- helpers ---------------- */
const fmt = (n) => (n || n === 0 ? Number(n).toLocaleString('en-US') : '');
const fmtLabel = (str = '') =>
  str
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();

const vehiclePurposes = [
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL'
];
const isVehiclePurposeFn = (purpose) => vehiclePurposes.includes(purpose);
const GOODS_PRODUCTTYPE_PURPOSES = new Set([
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
  'IMPORTATION_OF_GOODS',
]);

const isEmptyValue = (v) => {
  if (v === null || v === undefined) return true;
  if (typeof v === 'string' && v.trim() === '') return true;
  if (Array.isArray(v) && v.length === 0) return true;
  if (typeof v === 'object') {
    const keys = Object.keys(v || {});
    return keys.length === 0;
  }
  return false;
};

// best-effort source for items regardless of where the wizard stored them
const extractItems = (formData) => {
  const a = formData?.transactionDetails?.transactionItems;
  const b = formData?.transactionItems;
  const c = formData?.finalPayload?.transactionDetails?.transactionItems;
  const d = formData?.localSupplyItems; 
  if (Array.isArray(a) && a.length) return a;
  if (Array.isArray(b) && b.length) return b;
  if (Array.isArray(c) && c.length) return c;
  if (Array.isArray(d) && d.length) return d;
  return [];
};

// basic type detector per item
const isVehicleItem = (it) =>
  !!(it?.vehicleMake || it?.vehicleChasisNumber || it?.vehicleEngineNumber || it?.manufactureYear);

const isGoodsLikeItem = (it) =>
  !!(it?.productType || it?.efrisCode || it?.hsCode || it?.measureUnit || it?.quantity);

/* ============================ Component ============================ */
export default function PreviewSubmitStep({ formData, onBack }) {
  const previewRef = useRef(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));
const [applicationRef, setApplicationRef] = useState('');
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [proceedBusy, setProceedBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: '', sev: 'info' });

  const toast = (msg, sev = 'info') => setSnack({ open: true, msg, sev });
  const closeSnack = () => setSnack((s) => ({ ...s, open: false }));

  const td = formData?.transactionDetails ?? {};
  const allItems = extractItems(formData);

  const applicationPurpose = formData?.applicationPurpose || '';
  const isVehiclePurpose = isVehiclePurposeFn(applicationPurpose);

  const vehicleItems = useMemo(
    () => allItems.filter(isVehicleItem),
    [allItems]
  );

  const goodsItems = useMemo(
    () => allItems.filter((it) => !isVehicleItem(it) && isGoodsLikeItem(it)),
    [allItems]
  );

  // Adapt transactionItems (backend shape) into the row shape
  // expected by TransactionsTableImportationGoods
  const goodsItemsForPreview = useMemo(() => {
    const source =
      goodsItems.length > 0
        ? goodsItems
        : allItems.filter((it) => isGoodsLikeItem(it) && !isVehicleItem(it));

    return source.map((it) => ({
      hsDesc: it.codeDescription || it.description || '',
      hsCode: it.efrisCode || it.hsCode || '',
      measureUnit: it.measureUnit || '',
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      total:
        it.amount != null && it.amount !== ''
          ? it.amount
          : it.unitPrice != null && it.quantity != null
          ? Number(it.unitPrice) * Number(it.quantity)
          : null,
      currency: it.currency || '',
      mode: it.modeOfImportation || it.mode || '',
      benefits: Array.isArray(it.benefits) ? it.benefits : [],
      desc: it.description || '',
    }));
  }, [goodsItems, allItems]);

  // Debug what preview is seeing
  useEffect(() => {
    console.group('[PreviewSubmitStep] preview state');
    console.log('applicationPurpose:', applicationPurpose);
    console.log('transactionDetails:', td);
    console.log('allItems (extracted):', allItems);
    console.log('vehicleItems:', vehicleItems);
    console.log('goodsItems:', goodsItems);
    console.log('goodsItemsForPreview (table rows):', goodsItemsForPreview);
    console.groupEnd();
  }, [applicationPurpose, td, allItems, vehicleItems, goodsItems, goodsItemsForPreview]);


  const showVehicleTable = isVehiclePurpose ? vehicleItems.length > 0 : vehicleItems.length > 0;
  const showGoodsTable = goodsItems.length > 0 || (!showVehicleTable && allItems.length > 0);

  const amountsPerItem = useMemo(() => {
    if (!Array.isArray(allItems)) return [];
    return allItems
      .map((it, i) => {
        const amount = isVehicleItem(it) ? it?.dutiableInvoiceValue : it?.amount;
        const currency = it?.currency || '';
        if (amount == null || amount === '' || isNaN(Number(amount))) return null;
        return { index: i + 1, currency, amount: Number(amount) };
      })
      .filter(Boolean);
  }, [allItems]);
  // Put BRN first and hide internal flags from the Supplier details grid
const supplierDisplay = useMemo(() => {
  const s = formData?.supplierDetails || {};

  // pull out known internal flags you don't want to show
  const { brnLocked, isBrnblocked, ...rest } = s;

  // normalize BRN value
  const brnValue = s?.brn ?? s?.BRN;

  // If BRN exists, return BRN first, then the rest (in insertion order)
  if (brnValue !== undefined && brnValue !== null && String(brnValue).trim() !== '') {
    return { BRN: brnValue, ...rest };
  }
  return rest;
}, [formData?.supplierDetails]);


  /* ---------------- PDF ---------------- */
  const makePdf = async () => {
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const margin = 12;
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();

      let y = margin;

      pdf.setFillColor(30, 79, 145);
      pdf.rect(0, 0, pageW, 14, 'F');
      pdf.addImage(URALogo, 'JPEG', margin, 2.5, 20, 9);

      pdf.setTextColor('#ffffff');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text('UGANDA REVENUE AUTHORITY', margin + 24, 6.8);
      pdf.setFontSize(10);
      pdf.text('APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE', margin + 24, 11.3);

      y = 22;

      const drawSectionTitle = (title) => {
        pdf.setDrawColor(25, 118, 210);
        pdf.setFillColor(25, 118, 210, 15);
        pdf.setTextColor('#000000');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.text(title, margin, y);
        y += 2;
        pdf.setLineWidth(0.5);
        pdf.line(margin, y, pageW - margin, y);
        y += 4;
      };

      // PURPOSE
      drawSectionTitle('PURPOSE OF APPLICATION');
      if (!isEmptyValue(formData?.applicationPurpose)) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.text(String(formData?.applicationPurpose), margin, y);
        y += 8;
      }

     // SUPPLIER (include BRN; exclude internal flags + empty)
const EXCLUDE_KEYS = new Set(['isbrnblocked', 'brnlocked']); // lower-cased matches

// Build entries excluding internal flags & empties
let supplierEntries = Object.entries(formData?.supplierDetails || {})
  .filter(([k, v]) => {
    const key = String(k).toLowerCase();
    return !EXCLUDE_KEYS.has(key) && !isEmptyValue(v);
  });

// Put BRN first if present
supplierEntries.sort((a, b) => {
  const ak = String(a[0]).toLowerCase();
  const bk = String(b[0]).toLowerCase();
  if (ak === 'brn') return -1;
  if (bk === 'brn') return 1;
  return 0;
});

if (supplierEntries.length) {
  drawSectionTitle('SECTION B | SUPPLIER DETAILS');
  pdf.autoTable({
    startY: y,
    margin: { left: margin, right: margin },
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [25, 118, 210], textColor: 255 },
    alternateRowStyles: { fillColor: [245, 249, 255] },
    head: [['FIELD', 'DETAIL']],
    body: supplierEntries.map(([k, v]) => [fmtLabel(k), String(v)]),
  });
  y = pdf.lastAutoTable.finalY + 8;
}


      // CLIENT (exclude empty)
      const clientEntries = Object.entries(formData?.clientDetails || {})
        .filter(([, v]) => !isEmptyValue(v));
      if (clientEntries.length) {
        drawSectionTitle('SECTION C | CLIENT / APPLICANT DETAILS');
        pdf.autoTable({
          startY: y,
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 2 },
          headStyles: { fillColor: [25, 118, 210], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 249, 255] },
          head: [['FIELD', 'DETAIL']],
          body: clientEntries.map(([k, v]) => [fmtLabel(k), String(v)]),
        });
        y = pdf.lastAutoTable.finalY + 8;
      }

      // CONTRACT (exclude empty)
      const cd = formData?.contractDetails || {};
      const contractRows = [
        ['CATEGORY', cd.contractCategory],
        ['CONTRACT NUMBER', cd.number],
        ['DESCRIPTION', cd.description],
        ['AMOUNT', (cd.value != null && cd.value !== '') ? `${cd.currency || ''}${cd.currency ? ' ' : ''}${fmt(cd.value)}` : ''],
        ['START DATE', cd.startDate],
        ['END DATE', cd.endDate],
      ].filter(([, v]) => !isEmptyValue(v));
      if (contractRows.length) {
        drawSectionTitle('SECTION D | CONTRACT DETAILS');
        pdf.autoTable({
          startY: y,
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 2 },
          headStyles: { fillColor: [25, 118, 210], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 249, 255] },
          head: [['FIELD', 'DETAIL']],
          body: contractRows,
        });
        y = pdf.lastAutoTable.finalY + 8;
      }

      // TRANSACTION SUMMARY (exclude isFirstTimeImport + empty)
      const txKeys = [
        'description', 'transactionStartDate', 'transactionEndDate',
        'originalCertificateNumber', 'countryOfUsage', 'countryOfPerformance'
      ];
      const txRows = txKeys
        .map((k) => [fmtLabel(k), td?.[k]])
        .filter(([, v]) => !isEmptyValue(v));
      if (txRows.length) {
        drawSectionTitle('SECTION E | TRANSACTION DETAILS (SUMMARY)');
        pdf.autoTable({
          startY: y,
          margin: { left: margin, right: margin },
          styles: { fontSize: 9, cellPadding: 2 },
          headStyles: { fillColor: [25, 118, 210], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 249, 255] },
          head: [['FIELD', 'DETAIL']],
          body: txRows,
        });
        y = pdf.lastAutoTable.finalY + 8;
      }

      // ITEMS (both kinds if present)
      if (vehicleItems.length || goodsItems.length) {
        drawSectionTitle('TRANSACTION ITEM LIST');

        if (vehicleItems.length) {
          pdf.autoTable({
            startY: pdf.lastAutoTable ? pdf.lastAutoTable.finalY + 4 : y,
            margin: { left: margin, right: margin },
            styles: { fontSize: 8, cellPadding: 1.5 },
            headStyles: { fillColor: [25, 118, 210], textColor: 255 },
            alternateRowStyles: { fillColor: [245, 249, 255] },
            theme: 'grid',
            head: [['#', 'OWNER', 'MAKE', 'ENGINE NO.', 'CHASSIS NO.', 'YEAR', 'CUR.', 'INVOICE VALUE', 'MODE', 'DUTIES']],
            body: vehicleItems.map((it, i) => [
              i + 1,
              it.registeredOwnerName || '—',
              it.vehicleMake || '—',
              it.vehicleEngineNumber || '—',
              it.vehicleChasisNumber || '—',
              it.manufactureYear || '—',
              it.currency || '—',
              fmt(it.dutiableInvoiceValue) || '—',
              it.modeOfImportation || '—',
              Array.isArray(it?.duties) ? it.duties.join(' | ') : '—',
            ]),
          });
        }

        if (goodsItems.length) {
          pdf.autoTable({
            startY: pdf.lastAutoTable ? pdf.lastAutoTable.finalY + 4 : y,
            margin: { left: margin, right: margin },
            styles: { fontSize: 8, cellPadding: 1.5, overflow: 'linebreak' },
            headStyles: { fillColor: [25, 118, 210], textColor: 255 },
            alternateRowStyles: { fillColor: [245, 249, 255] },
            theme: 'grid',
            head: [['#', 'DESCRIPTION', 'CODE', 'TYPE', 'QTY', 'UNIT', 'CUR.', 'AMOUNT', 'BENEFITS']],
            body: goodsItems.map((it, i) => [
              i + 1,
              it.description || '—',
              it.efrisCode || it.hsCode || '—',
              it.productType || '—',
              fmt(it.quantity) || '—',
              it.measureUnit || '—',
              it.currency || '—',
              fmt(it.amount) || '—',
              Array.isArray(it?.benefits) ? it.benefits.join(' | ') : '—',
            ]),
          });
        }
      }

      // ATTACHMENTS (exclude empty)
      const atts = Array.isArray(formData.attachments) ? formData.attachments : [];
      const haveAtts = atts.some(a => !isEmptyValue(a?.fileName) || !isEmptyValue(a?.attachmentType));
      drawSectionTitle('SECTION F | ATTACHMENTS');
      if (!haveAtts) {
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(10);
        pdf.text('No attachments provided.', margin, pdf.lastAutoTable ? pdf.lastAutoTable.finalY + 6 : y);
      } else {
        pdf.autoTable({
          startY: pdf.lastAutoTable ? pdf.lastAutoTable.finalY + 4 : y,
          margin: { left: margin, right: margin },
          styles: { fontSize: 8, cellPadding: 1.5 },
          headStyles: { fillColor: [25, 118, 210], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 249, 255] },
          head: [['TYPE', 'FILE NAME', 'DESCRIPTION', 'FORMAT']],
          body: atts
            .filter(a => !isEmptyValue(a?.attachmentType) || !isEmptyValue(a?.fileName) || !isEmptyValue(a?.fileDescription) || !isEmptyValue(a?.fileType))
            .map(a => [
              a.attachmentType || '—',
              a.fileName || '—',
              a.fileDescription || '—',
              a.fileType || '—',
            ]),
        });
      }

      // Footer
      const pageCount = pdf.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor('#666666');
        pdf.text(`© ${new Date().getFullYear()} Uganda Revenue Authority`, margin, pageH - 8);
        pdf.text(`Page ${i} of ${pageCount}`, pageW - margin - 30, pageH - 8);
      }

      pdf.save('eacop_application_preview.pdf');
    } catch (err) {
      console.error(err);
      toast('PDF generation failed', 'error');
    }
  };

  /* ---------------- Print window ---------------- */
  const openPrintWindow = () => {
    try {
      const html = previewRef.current?.innerHTML ?? '';
      const w = window.open('', '_blank', 'width=900,height=1200,scrollbars=yes');
      w.document.write(`
        <html>
          <head>
            <title>Preview</title>
            <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Inter:400,600,700&display=swap">
            <style>
              body { font-family: Inter, Roboto, Arial, sans-serif; padding: 24px; color: #111827; }
              .brand-bar { height: 8px; background: linear-gradient(90deg,#1E4F91,#2E6ACB,#7EC8F1); border-radius: 4px; margin-bottom: 16px; }
              table { border-collapse: collapse; width: 100%; }
              th, td { border: 1px solid #e5e7eb; padding: 6px 8px; font-size: 12px; vertical-align: top; }
              th { background: #1e4f91; color: #fff; }
              img { max-width: 100%; }
            </style>
          </head>
          <body>
            <div class="brand-bar"></div>
            ${html}
          </body>
        </html>
      `);
      w.document.close();
      w.focus();
    } catch {
      toast('Print preview failed', 'error');
    }
  };

  /* ---------------- Attachments ---------------- */
  const getMimeFromExt = (ext) => {
    const map = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png'
    };
    return map[String(ext || '').toLowerCase()] || 'application/octet-stream';
  };

  const handleAttachmentClick = (att) => {
    if (!att?.fileContent) { toast('No file content', 'warning'); return; }
    try {
      const mime = att.fileType ? getMimeFromExt(att.fileType) : 'application/octet-stream';
      const byteChars = atob(att.fileContent);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) byteNumbers[i] = byteChars.charCodeAt(i);
      const blob = new Blob([new Uint8Array(byteNumbers)], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = att.fileName || 'attachment'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { toast('Download failed', 'error'); }
  };

 const submit = async () => {
  setOpenConfirm(false);
  setProceedBusy(true);
  setSubmitting(true);

  try {
    const base =
      formData && formData.finalPayload && Object.keys(formData.finalPayload).length
        ? formData.finalPayload
        : formData || {};

    const itemsForSubmission = extractItems(formData);

    const normalizedItems = itemsForSubmission.map((it) => {
      if (GOODS_PRODUCTTYPE_PURPOSES.has(applicationPurpose)) {
        return {
          ...it,
          productType: 'GOODS',
        };
      }
      return it;
    });

    const payload = {
      ...base,
      transactionDetails: {
        ...(base.transactionDetails || {}),
        transactionItems: normalizedItems,
      },
    };

    console.group('[PreviewSubmitStep] Final payload to submit');
    console.log('payload object:', payload);
    try {
      const payloadJson = JSON.stringify(payload, null, 2);
      console.log('payload JSON (will be sent to API):\n', payloadJson);
    } catch (e) {
      console.warn('Stringify failed (circular/large data?):', e);
    }
    console.groupEnd();


    // 🔹 Capture API response here
    const res = await ApplicationsApis.createApplication(payload);

    // 🔹 Try to extract the EACOP reference number from the response
    const ref =
      res?.data?.referenceNo ||
      res?.data?.eacopReferenceNo ||
      res?.referenceNo ||
      '';

    if (ref) {
      setApplicationRef(ref);
      console.log('EACOP reference number:', ref);
    }

    setProceedBusy(false);
    setOpenSuccess(true);
  } catch (e) {
    console.error('[PreviewSubmitStep] Submission error:', e);
    setProceedBusy(false);
    toast('Submission failed', 'error');
  } finally {
    setSubmitting(false);
  }
};




  /* ---------------- Small UI helpers ---------------- */
  const Section = ({ icon, title, children, mb = 3 }) => (
    <Box sx={{ mb }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        {icon}
        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'primary.main', letterSpacing: 0.3 }}>
          {String(title || '').toUpperCase()}
        </Typography>
      </Stack>
      {children}
    </Box>
  );

  const KeyValueGrid = ({ data = {}, cols = 2, excludeKeys = [] }) => {
    const entries = Object.entries(data)
      .filter(([k, v]) => !excludeKeys.includes(k) && !isEmptyValue(v));
    if (!entries.length) return <Typography variant="body2" color="text.secondary">No data provided.</Typography>;
    return (
      <Grid container spacing={1}>
        {entries.map(([k, v]) => (
          <Grid item xs={12} sm={12 / cols} key={k}>
            <Box
              sx={{
                p: 1,
                borderRadius: 1.5,
                border: `1px dashed ${alpha(theme.palette.primary.main, 0.25)}`,
                bgcolor: alpha(theme.palette.primary.main, 0.02),
              }}
            >
              <Typography variant="caption" sx={{ opacity: 0.7 }}>{fmtLabel(k)}</Typography>
              <Typography variant="body2" sx={{ mt: 0.25, wordBreak: 'break-word' }}>
                {String(v)}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
    );
  };

  const SummaryCard = ({ label, value, icon, color = 'primary' }) => (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 2,
        borderColor: alpha(theme.palette[color].main, 0.25),
        background: alpha(theme.palette[color].main, 0.04),
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center">
        <Box sx={{
          p: 1,
          borderRadius: 1.5,
          bgcolor: alpha(theme.palette[color].main, 0.15),
          color: theme.palette[color].main,
          display: 'grid',
          placeItems: 'center'
        }}>
          {icon}
        </Box>
        <Box>
          <Typography variant="overline" sx={{ opacity: 0.7 }}>{label}</Typography>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>{value}</Typography>
        </Box>
      </Stack>
    </Paper>
  );

  /* ---------------- Tables ---------------- */
  const renderVehicleTable = (rows) => (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table size="small" stickyHeader aria-label="vehicle items">
        <TableHead>
          <TableRow sx={{ '& th': { bgcolor: 'primary.main', color: '#fff', py: 0.75 } }}>
            {['#', 'Owner', 'Make', 'Engine No.', 'Chassis No.', 'Year', 'Cur.', 'Invoice Value', 'Mode', 'Duties']
              .map(h => <TableCell key={h}>{h}</TableCell>)}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((it, i) => (
            <TableRow
              key={i}
              hover
              sx={{ '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}
            >
              <TableCell>{i + 1}</TableCell>
              <TableCell sx={{ wordBreak: 'break-word' }}>{it.registeredOwnerName || '—'}</TableCell>
              <TableCell>{it.vehicleMake || '—'}</TableCell>
              <TableCell sx={{ wordBreak: 'break-word' }}>{it.vehicleEngineNumber || '—'}</TableCell>
              <TableCell sx={{ wordBreak: 'break-word' }}>{it.vehicleChasisNumber || '—'}</TableCell>
              <TableCell>{it.manufactureYear || '—'}</TableCell>
              <TableCell>{it.currency || '—'}</TableCell>
              <TableCell>{fmt(it.dutiableInvoiceValue) || '—'}</TableCell>
              <TableCell>{it.modeOfImportation || '—'}</TableCell>
              <TableCell sx={{ maxWidth: 220, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                {Array.isArray(it?.duties) && it.duties.length ? it.duties.join(', ') : '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderGoodsTable = (rows) => (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table size="small" stickyHeader aria-label="transaction items">
        <TableHead>
          <TableRow sx={{ '& th': { bgcolor: 'primary.main', color: '#fff', py: 0.75 } }}>
            {['#', 'Description', 'Code', 'Type', 'Qty', 'Unit', 'Cur.', 'Amount', 'Benefits']
              .map(h => <TableCell key={h}>{h}</TableCell>)}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((it, i) => (
            <TableRow
              key={i}
              hover
              sx={{ '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}
            >
              <TableCell>{i + 1}</TableCell>
              <TableCell
                sx={{
                  maxWidth: isSm ? 220 : 360,
                  whiteSpace: 'normal',
                  wordBreak: 'break-word',
                }}
              >
                {it.description || '—'}
              </TableCell>
              <TableCell>{it.efrisCode || it.hsCode || '—'}</TableCell>
              <TableCell>{it.productType || '—'}</TableCell>
              <TableCell>{fmt(it.quantity) || '—'}</TableCell>
              <TableCell>{it.measureUnit || '—'}</TableCell>
              <TableCell>{it.currency || '—'}</TableCell>
              <TableCell>{fmt(it.amount) || '—'}</TableCell>
              <TableCell sx={{ maxWidth: 220, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                {Array.isArray(it?.benefits) && it.benefits.length ? it.benefits.join(', ') : '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  /* ---------------- UI ---------------- */
  return (
    <Box>
      {/* Top header */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
          background: `linear-gradient(135deg, ${alpha('#1E4F91', 0.07)}, ${alpha('#7EC8F1', 0.04)})`,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <img src={URALogo} alt="URA" style={{ width: 56, height: 32, objectFit: 'contain' }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main', letterSpacing: 0.3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <VisibilityOutlinedIcon sx={{ color: 'primary.main' }} />
              STEP 7 · Preview & Submit
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.75 }}>
              Review all details below before submitting your EACOP Transaction Certificate application.
            </Typography>
          </Box>

          <Stack direction="row" spacing={0.5}>
           
            <Tooltip title="Download PDF">
              <IconButton onClick={makePdf} color="primary">
                <PictureAsPdfIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Paper>

     

     

      {/* Main preview card */}
      <Paper
        variant="outlined"
        ref={previewRef}
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 2,
          borderRadius: 3,
          borderColor: alpha(theme.palette.divider, 0.7),
        }}
      >
        {/* Title row in card */}
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
          <img src={URALogo} alt="URA" style={{ width: 72, marginRight: 8 }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: 0.2 }}>
              APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Contact: services@ura.go.ug &nbsp; | &nbsp; Tel: 0800 117 000
            </Typography>
          </Box>
         
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {/* Purpose */}
        {!isEmptyValue(formData?.applicationPurpose) && (
          <Section
            icon={<DescriptionIcon sx={{ color: 'primary.main' }} />}
            title="Purpose of Application"
          >
            <Typography variant="body1" sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.primary.main, 0.04), border: `1px dashed ${alpha(theme.palette.primary.main, 0.25)}` }}>
              {formData?.applicationPurpose}
            </Typography>
          </Section>
        )}

        {/* Supplier */}
       {/* Supplier */}
<Section
  icon={<BusinessIcon sx={{ color: 'primary.main' }} />}
  title="Supplier Details"
>
  <KeyValueGrid
    data={supplierDisplay}
    cols={2}
    excludeKeys={['brnLocked', 'isBrnblocked']}
  />
</Section>


        {/* Client */}
        <Section
          icon={<GroupIcon sx={{ color: 'primary.main' }} />}
          title="Client / Applicant Details"
        >
          <KeyValueGrid data={formData?.clientDetails || {}} cols={2} />
        </Section>

        {/* Contract */}
        <Section
          icon={<DescriptionIcon sx={{ color: 'primary.main' }} />}
          title="Contract Details"
        >
          <KeyValueGrid data={formData?.contractDetails || {}} cols={2} />
        </Section>

        {/* Transaction summary */}
        <Section
          icon={<TimelineIcon sx={{ color: 'primary.main' }} />}
          title="Transaction Details"
        >
          <Grid container spacing={1}>
            {[
              'description', 'transactionStartDate', 'transactionEndDate',
              'originalCertificateNumber', 'countryOfUsage', 'countryOfPerformance'
            ]
              .filter((k) => !isEmptyValue(td?.[k]))
              .map((k) => (
                <Grid key={k} item xs={12} sm={6}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1.5,
                      border: `1px dashed ${alpha(theme.palette.info.main, 0.25)}`,
                      bgcolor: alpha(theme.palette.info.main, 0.03),
                    }}
                  >
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>{fmtLabel(k)}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.25, wordBreak: 'break-word' }}>
                      {td?.[k]}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            {!isEmptyValue(td?.transactionStartDate) && !isEmptyValue(td?.transactionEndDate) && (
              <Grid item xs={12}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 1.5,
                    border: `1px dashed ${alpha(theme.palette.info.main, 0.25)}`,
                    bgcolor: alpha(theme.palette.info.main, 0.03),
                  }}
                >
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>WINDOW</Typography>
                  <Typography variant="body2" sx={{ mt: 0.25 }}>
                    {td.transactionStartDate} to {td.transactionEndDate}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        </Section>

               
        <Section
  icon={<InfoOutlinedIcon sx={{ color: 'primary.main' }} />}
  title={`Transaction Items (${allItems.length})`}
>
  {allItems.length === 0 ? (
    <Typography variant="body2" color="text.secondary">
      No transaction items.
    </Typography>
  ) : applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_AMENDMENT' ? (
    <TransactionsTableLocalSuppliesAmmendment
      // pass both so the table can use either props shape
      items={allItems}
      itemRecords={allItems}
      formData={formData}
      transactionDetails={td}
    />
  ) : applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME' ? (
    <TransactionsTableLocalSuppliesFirstTime
      items={allItems}
      itemRecords={allItems}
      formData={formData}
      transactionDetails={td}
    />
  ) : applicationPurpose === 'IMPORTATION_OF_GOODS' ? (
    <TransactionsTableImportationGoods
      // for importation we use the transformed goodsItemsForPreview
      items={goodsItemsForPreview}
      itemRecords={goodsItemsForPreview}
      title="IMPORTATION OF GOODS ITEMS"
      stickyHeader
      maxHeight={420}
      readOnly
    />
  ) : (
    <>
      {/* 🔁 Fallback: keep the original default behaviour (vehicles + goods tables) */}
      {showVehicleTable && (
        <Box sx={{ mb: showGoodsTable ? 2 : 0 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
            Vehicle Items ({vehicleItems.length})
          </Typography>
          {renderVehicleTable(vehicleItems)}
        </Box>
      )}

      {showGoodsTable && (
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
            Goods / Services Items ({goodsItems.length || allItems.length})
          </Typography>
          {renderGoodsTable(goodsItems.length ? goodsItems : allItems)}
        </Box>
      )}
    </>
  )}
</Section>





        {/* Attachments */}
        <Section
          icon={<AttachFileIcon sx={{ color: 'primary.main' }} />}
          title={`Attachments (${(formData.attachments || []).length})`}
        >
          {!Array.isArray(formData.attachments) || formData.attachments.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No attachments.</Typography>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small" stickyHeader aria-label="attachments">
                <TableHead>
                  <TableRow sx={{ '& th': { bgcolor: 'primary.main', color: '#fff', py: 0.75 } }}>
                    {['Type', 'File Name', 'Description', 'Format', 'Download'].map((h) => (
                      <TableCell key={h}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {formData.attachments
                    .filter(a => !isEmptyValue(a?.attachmentType) || !isEmptyValue(a?.fileName) || !isEmptyValue(a?.fileDescription) || !isEmptyValue(a?.fileType))
                    .map((a, i) => (
                      <TableRow
                        key={i}
                        hover
                        sx={{ '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}
                      >
                        <TableCell>{a.attachmentType || '—'}</TableCell>
                        <TableCell sx={{ wordBreak: 'break-word' }}>{a.fileName || '—'}</TableCell>
                        <TableCell sx={{ wordBreak: 'break-word' }}>{a.fileDescription || '—'}</TableCell>
                        <TableCell>{a.fileType || '—'}</TableCell>
                        <TableCell width={90}>
                          <Tooltip title="Download">
                            <IconButton size="small" color="primary" onClick={() => handleAttachmentClick(a)}>
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Section>
      </Paper>

      {/* Actions */}
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
        <Button variant="outlined" onClick={onBack} startIcon={<CloseIcon />}>
          Back
        </Button>
        <LoadingButton
          variant="contained"
          onClick={() => setOpenConfirm(true)}
          loading={submitting}
          startIcon={<CheckCircleIcon />}
          sx={{
            minWidth: 180,
            fontWeight: 700,
            borderRadius: 2,
            boxShadow: '0 6px 20px rgba(30,79,145,0.18)',
            background: 'linear-gradient(93deg,#2E6ACB 0%,#1E4F91 100%)',
            '&:hover': { background: 'linear-gradient(93deg,#1E4F91 0%,#2E6ACB 100%)' }
          }}
        >
          Submit Application
        </LoadingButton>
      </Stack>

      {/* Confirm dialog */}
      <Dialog
  open={openConfirm}
  onClose={() => setOpenConfirm(false)}
  maxWidth="sm"
  fullWidth
  PaperProps={{
    sx: {
      borderRadius: 3,
      border: `1px solid ${alpha(theme.palette.primary.main, 0.18)}`,
      boxShadow: '0 24px 72px 0 rgba(25,118,210,0.22)'
    }
  }}
>
  <DialogTitle sx={{ pb: 1.5 }}>
    <Stack direction="row" alignItems="center" spacing={1.25}>
      <InfoOutlinedIcon color="primary" />
      <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 0.2 }}>
        Confirm Application Submission
      </Typography>
    </Stack>
    <Box
      sx={{
        mt: 1.25,
        height: 3,
        width: '100%',
        background: 'linear-gradient(93deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)',
        borderRadius: 2
      }}
    />
  </DialogTitle>

  <DialogContent dividers>
    {/* Context banner */}
    <Box
      sx={(t) => ({
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.4,
        p: 2,
        mb: 2,
        borderRadius: 3,
        bgcolor: alpha(t.palette.info.main, 0.06),
        border: `1px dashed ${alpha(t.palette.info.main, 0.35)}`
      })}
    >
      <TaskAltRoundedIcon color="primary" sx={{ fontSize: 28, mt: '2px' }} />
      <DialogContentText sx={{ fontSize: 15.5, lineHeight: 1.7 }}>
        You’re about to submit this application for processing by <b>EACOP</b> and the
        {' '}<b>Uganda Revenue Authority</b>. Please review the summary below and confirm.
      </DialogContentText>
    </Box>

    {/* Professional summary (no items/amounts) */}
    {(() => {
      const supplier = formData?.supplierDetails || {};
      const client = formData?.clientDetails || {};
      const td = formData?.transactionDetails || {};
      const attachments = Array.isArray(formData?.attachments) ? formData.attachments : [];
      const attachmentCount = attachments.filter(
        (a) =>
          a &&
          (a.attachmentType || a.fileName || a.fileDescription || a.fileType)
      ).length;

      return (
        <Grid container spacing={1.2}>
          {/* Purpose */}
          {!isEmptyValue(formData?.applicationPurpose) && (
            <Grid item xs={12}>
              <Box
                sx={{
                  p: 1,
                  borderRadius: 2,
                  border: `1px dashed ${alpha(theme.palette.primary.main, 0.25)}`,
                  bgcolor: alpha(theme.palette.primary.main, 0.03)
                }}
              >
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  PURPOSE OF APPLICATION
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.25 }}>
                  {formData.applicationPurpose}
                </Typography>
              </Box>
            </Grid>
          )}

          {/* Supplier snapshot */}
          <Grid item xs={12}>
            <Typography variant="overline" sx={{ opacity: 0.7 }}>
              SUPPLIER
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 1.5,
                    border: `1px dashed ${alpha(theme.palette.primary.main, 0.2)}`,
                    bgcolor: alpha(theme.palette.primary.main, 0.02)
                  }}
                >
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    LEGAL NAME
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.25 }}>
                    {supplier.legalName || '—'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 1.5,
                    border: `1px dashed ${alpha(theme.palette.primary.main, 0.2)}`,
                    bgcolor: alpha(theme.palette.primary.main, 0.02)
                  }}
                >
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    TIN
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.25 }}>
                    {supplier.tin || '—'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 1.5,
                    border: `1px dashed ${alpha(theme.palette.primary.main, 0.2)}`,
                    bgcolor: alpha(theme.palette.primary.main, 0.02)
                  }}
                >
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    BRN
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.25 }}>
                    {supplier.brn || '—'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Grid>

          {/* Client snapshot (optional) */}
          {(client?.clientLegalName || client?.clientTIN) && (
            <Grid item xs={12}>
              <Typography variant="overline" sx={{ opacity: 0.7 }}>
                CLIENT / APPLICANT
              </Typography>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1.5,
                      border: `1px dashed ${alpha(theme.palette.info.main, 0.2)}`,
                      bgcolor: alpha(theme.palette.info.main, 0.02)
                    }}
                  >
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      LEGAL NAME
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.25 }}>
                      {client.clientLegalName || '—'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1.5,
                      border: `1px dashed ${alpha(theme.palette.info.main, 0.2)}`,
                      bgcolor: alpha(theme.palette.info.main, 0.02)
                    }}
                  >
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      TIN
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.25 }}>
                      {client.clientTIN || '—'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1.5,
                      border: `1px dashed ${alpha(theme.palette.info.main, 0.2)}`,
                      bgcolor: alpha(theme.palette.info.main, 0.02)
                    }}
                  >
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      EMAIL
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.25, wordBreak: 'break-word' }}>
                      {client.clientEmailAddress || '—'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          )}

          {/* Transaction window & attachments */}
          <Grid item xs={12}>
            <Typography variant="overline" sx={{ opacity: 0.7 }}>
              SUBMISSION SUMMARY
            </Typography>
            <Grid container spacing={1}>
              {(td?.transactionStartDate || td?.transactionEndDate) && (
                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1.5,
                      border: `1px dashed ${alpha(theme.palette.success.main, 0.25)}`,
                      bgcolor: alpha(theme.palette.success.main, 0.04)
                    }}
                  >
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      TRANSACTION WINDOW
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.25 }}>
                      {(td.transactionStartDate || '—')} to {(td.transactionEndDate || '—')}
                    </Typography>
                  </Box>
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 1.5,
                    border: `1px dashed ${alpha(theme.palette.success.main, 0.25)}`,
                    bgcolor: alpha(theme.palette.success.main, 0.04)
                  }}
                >
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    ATTACHMENTS
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.25 }}>
                    {attachmentCount} file{attachmentCount === 1 ? '' : 's'} attached
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Grid>

          {/* Consent / declaration */}
          <Grid item xs={12}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.warning.main, 0.25)}`,
                bgcolor: alpha(theme.palette.warning.main, 0.06)
              }}
            >
              <Typography variant="body2" sx={{ lineHeight: 1.65 }}>
                By clicking <b>Submit Application</b>, I confirm that the information provided is true and
                correct to the best of my knowledge, and I consent to its use for verification and
                processing by EACOP and the Uganda Revenue Authority.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      );
    })()}
  </DialogContent>

  <DialogActions sx={{ bgcolor: 'grey.50', p: 2 }}>
    <Button variant="outlined" onClick={() => setOpenConfirm(false)} startIcon={<CloseIcon />}>
      Cancel
    </Button>
    <LoadingButton
      onClick={submit}
      loading={submitting}
      startIcon={<CheckCircleIcon />}
      variant="contained"
    >
      Submit Application
    </LoadingButton>
  </DialogActions>
</Dialog>


      {/* Busy/success dialog */}
      <Dialog
        open={proceedBusy || openSuccess}
        disableEscapeKeyDown
        PaperProps={{
          sx: {
            width: { xs: '85vw', sm: 420 },
            borderTop: '6px solid',
            borderColor: proceedBusy ? 'primary.main' : 'success.main',
            p: { xs: 2, sm: 3 },
            textAlign: 'center',
            borderRadius: 3
          }
        }}
      >
        <DialogTitle
          sx={{
            p: 0, mb: 2, fontWeight: 'bold', fontSize: { xs: 18, sm: 20 },
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1
          }}
        >
          {proceedBusy ? 'Submitting Application…' : 'Submission Successful'}
        </DialogTitle>
        <Box
          sx={{
            height: 3, width: '100%',
            background: proceedBusy
              ? 'linear-gradient(90deg,#2196F3 0%,#21CBF3 100%)'
              : 'linear-gradient(90deg,#4CAF50 0%,#81C784 100%)',
            mb: 2, borderRadius: 2
          }}
        />
       <DialogContent sx={{ p: 0 }}>
  {proceedBusy ? (
    <CircularProgress size={52} sx={{ color: 'primary.main', mb: 2 }} />
  ) : (
    <>
      <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 1 }} />
      <Typography
        variant="h6"
        gutterBottom
        sx={{ color: 'success.main', fontWeight: 700 }}
      >
        Your application has been submitted!
      </Typography>
      {applicationRef && (
        <Typography
          variant="body2"
          sx={{ mt: 0.5, fontWeight: 600 }}
        >
          EACOP Reference No:&nbsp;
          <Box
            component="span"
            sx={{
              fontFamily: 'monospace',
              px: 0.75,
              py: 0.25,
              borderRadius: 1,
              bgcolor: 'grey.100',
            }}
          >
            {applicationRef}
          </Box>
        </Typography>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        A confirmation email will be sent to your registered address shortly.
      </Typography>
    </>
  )}
</DialogContent>

        {!proceedBusy && (
          <DialogActions sx={{ justifyContent: 'center', mt: 2 }}>
            <Button
              variant="contained"
              color="success"
              onClick={() => { setOpenSuccess(false); navigate('/dashboard'); }}
            >
              Go to Dashboard
            </Button>
          </DialogActions>
        )}
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={closeSnack}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.sev} onClose={closeSnack} variant="filled">
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

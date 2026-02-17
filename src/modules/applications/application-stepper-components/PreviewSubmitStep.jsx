import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Snackbar,
  Alert,
  Tooltip,
  IconButton,
  Stack,
  useMediaQuery,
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
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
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

const chunkPairs = (arr, size = 2) => {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};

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

  const vehicleItems = useMemo(() => allItems.filter(isVehicleItem), [allItems]);

  const goodsItems = useMemo(
    () => allItems.filter((it) => !isVehicleItem(it) && isGoodsLikeItem(it)),
    [allItems]
  );

  // Adapt transactionItems (backend shape) into the row shape expected by TransactionsTableImportationGoods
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

  const totalsByCurrency = useMemo(() => {
    const map = new Map();
    for (const row of amountsPerItem) {
      const cur = (row.currency || '—').toUpperCase();
      map.set(cur, (map.get(cur) || 0) + row.amount);
    }
    return Array.from(map.entries()).map(([currency, total]) => ({
      currency,
      total,
    }));
  }, [amountsPerItem]);

  const totalsLabel = useMemo(() => {
    if (!totalsByCurrency.length) return '—';
    return totalsByCurrency.map((t) => `${t.currency} ${fmt(t.total)}`).join('  •  ');
  }, [totalsByCurrency]);

  const attachments = useMemo(
    () => (Array.isArray(formData?.attachments) ? formData.attachments : []),
    [formData?.attachments]
  );

  const attachmentCount = useMemo(() => {
    return attachments.filter(
      (a) => a && (a.attachmentType || a.fileName || a.fileDescription || a.fileType)
    ).length;
  }, [attachments]);

  // Put BRN first and hide internal flags from the Supplier details grid
  const supplierDisplay = useMemo(() => {
    const s = formData?.supplierDetails || {};
    const { brnLocked, isBrnblocked, ...rest } = s;
    const brnValue = s?.brn ?? s?.BRN;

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

      let supplierEntries = Object.entries(formData?.supplierDetails || {}).filter(([k, v]) => {
        const key = String(k).toLowerCase();
        return !EXCLUDE_KEYS.has(key) && !isEmptyValue(v);
      });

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
      const clientEntries = Object.entries(formData?.clientDetails || {}).filter(([, v]) => !isEmptyValue(v));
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
        ['AMOUNT', cd.value != null && cd.value !== '' ? `${cd.currency || ''}${cd.currency ? ' ' : ''}${fmt(cd.value)}` : ''],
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

      // TRANSACTION SUMMARY (exclude empty)
      const txKeys = [
        'description',
        'transactionStartDate',
        'transactionEndDate',
        'originalCertificateNumber',
        'countryOfUsage',
        'countryOfPerformance',
      ];
      const txRows = txKeys.map((k) => [fmtLabel(k), td?.[k]]).filter(([, v]) => !isEmptyValue(v));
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
      const haveAtts = atts.some((a) => !isEmptyValue(a?.fileName) || !isEmptyValue(a?.attachmentType));
      drawSectionTitle('SECTION F | ATTACHMENTS');
      if (!haveAtts) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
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
            .filter(
              (a) =>
                !isEmptyValue(a?.attachmentType) ||
                !isEmptyValue(a?.fileName) ||
                !isEmptyValue(a?.fileDescription) ||
                !isEmptyValue(a?.fileType)
            )
            .map((a) => [a.attachmentType || '—', a.fileName || '—', a.fileDescription || '—', a.fileType || '—']),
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
              .print-hide { display: none !important; }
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
      png: 'image/png',
    };
    return map[String(ext || '').toLowerCase()] || 'application/octet-stream';
  };

  const handleAttachmentClick = (att) => {
    if (!att?.fileContent) {
      toast('No file content', 'warning');
      return;
    }
    try {
      const mime = att.fileType ? getMimeFromExt(att.fileType) : 'application/octet-stream';
      const byteChars = atob(att.fileContent);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) byteNumbers[i] = byteChars.charCodeAt(i);
      const blob = new Blob([new Uint8Array(byteNumbers)], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = att.fileName || 'attachment';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast('Download failed', 'error');
    }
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

      const res = await ApplicationsApis.createApplication(payload);

      const ref = res?.data?.referenceNo || res?.data?.eacopReferenceNo || res?.referenceNo || '';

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

  /* ---------------- Receipt UI helpers ---------------- */
  const SectionHeader = ({ icon, title, right }) => (
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 1.25 }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        {icon}
        <Typography variant="subtitle1" sx={{ fontWeight: 900, letterSpacing: 0.3, color: 'primary.main' }}>
          {String(title || '').toUpperCase()}
        </Typography>
      </Stack>
      {right}
    </Stack>
  );

  const ReceiptBlock = ({ children, sx }) => (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2.5,
        borderColor: alpha(theme.palette.divider, 0.8),
        p: { xs: 1.5, sm: 2 },
        ...sx,
      }}
    >
      {children}
    </Paper>
  );

  const KeyValueTable = ({ data = {}, excludeKeys = [] }) => {
    const entries = Object.entries(data).filter(([k, v]) => !excludeKeys.includes(k) && !isEmptyValue(v));
    if (!entries.length) {
      return <Typography variant="body2" color="text.secondary">No data provided.</Typography>;
    }

    // Receipt-style: 4 cells per row (LABEL, VALUE, LABEL, VALUE) on desktop; stacked on mobile.
    if (isSm) {
      return (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small" aria-label="key values">
            <TableBody>
              {entries.map(([k, v]) => (
                <TableRow key={k} hover sx={{ '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}>
                  <TableCell sx={{ width: 160, fontWeight: 800, color: 'text.secondary' }}>
                    {fmtLabel(k)}
                  </TableCell>
                  <TableCell sx={{ wordBreak: 'break-word' }}>{String(v)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      );
    }

    const rows = chunkPairs(entries, 2);
    return (
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small" aria-label="key values">
          <TableBody>
            {rows.map((pair, idx) => {
              const [a, b] = pair;
              const [k1, v1] = a || [];
              const [k2, v2] = b || [];
              return (
                <TableRow
                  key={idx}
                  hover
                  sx={{ '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}
                >
                  <TableCell sx={{ width: 180, fontWeight: 800, color: 'text.secondary' }}>
                    {k1 ? fmtLabel(k1) : ''}
                  </TableCell>
                  <TableCell sx={{ width: '40%', wordBreak: 'break-word' }}>{k1 ? String(v1) : ''}</TableCell>

                  <TableCell sx={{ width: 180, fontWeight: 800, color: 'text.secondary' }}>
                    {k2 ? fmtLabel(k2) : ''}
                  </TableCell>
                  <TableCell sx={{ width: '40%', wordBreak: 'break-word' }}>{k2 ? String(v2) : ''}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  const SummaryPill = ({ label, value, color = 'primary' }) => (
    <Chip
      label={
        <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'baseline' }}>
          <Typography component="span" variant="caption" sx={{ opacity: 0.85, fontWeight: 800 }}>
            {label}:
          </Typography>
          <Typography component="span" variant="caption" sx={{ fontWeight: 900 }}>
            {value}
          </Typography>
        </Box>
      }
      sx={{
        borderRadius: 2,
        height: 30,
        bgcolor: alpha(theme.palette[color].main, 0.08),
        border: `1px solid ${alpha(theme.palette[color].main, 0.22)}`,
      }}
    />
  );

  /* ---------------- Tables fallback for non-purpose-specific ---------------- */
  const renderVehicleTable = (rows) => (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table size="small" stickyHeader aria-label="vehicle items">
        <TableHead>
          <TableRow sx={{ '& th': { bgcolor: 'primary.main', color: '#fff', py: 0.75 } }}>
            {['#', 'Owner', 'Make', 'Engine No.', 'Chassis No.', 'Year', 'Cur.', 'Invoice Value', 'Mode', 'Duties'].map(
              (h) => (
                <TableCell key={h}>{h}</TableCell>
              )
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((it, i) => (
            <TableRow key={i} hover sx={{ '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}>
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
            {['#', 'Description', 'Code', 'Type', 'Qty', 'Unit', 'Cur.', 'Amount', 'Benefits'].map((h) => (
              <TableCell key={h}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((it, i) => (
            <TableRow key={i} hover sx={{ '&:nth-of-type(odd)': { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}>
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

  /* ---------------- Receipt meta ---------------- */
  const supplier = formData?.supplierDetails || {};
  const client = formData?.clientDetails || {};
  const contract = formData?.contractDetails || {};

  const receiptMeta = useMemo(() => {
    const meta = {
      'Generated On': new Date().toLocaleString(),
      'Application Status': 'DRAFT (PRE-SUBMISSION)',
    };

    if (!isEmptyValue(applicationPurpose)) meta['Purpose'] = applicationPurpose;
    if (!isEmptyValue(supplier?.legalName)) meta['Supplier Legal Name'] = supplier.legalName;
    if (!isEmptyValue(supplier?.tin)) meta['Supplier TIN'] = supplier.tin;
    if (!isEmptyValue(supplier?.brn)) meta['Supplier BRN'] = supplier.brn;

    if (!isEmptyValue(client?.clientLegalName)) meta['Client Legal Name'] = client.clientLegalName;
    if (!isEmptyValue(client?.clientTIN)) meta['Client TIN'] = client.clientTIN;

    if (!isEmptyValue(contract?.number)) meta['Contract Number'] = contract.number;

    if (!isEmptyValue(td?.transactionStartDate) || !isEmptyValue(td?.transactionEndDate)) {
      meta['Transaction Window'] = `${td?.transactionStartDate || '—'} to ${td?.transactionEndDate || '—'}`;
    }

    meta['Items Count'] = String(allItems.length);
    meta['Attachments Count'] = String(attachmentCount);
    if (totalsLabel !== '—') meta['Total Amount (best effort)'] = totalsLabel;

    return meta;
  }, [
    applicationPurpose,
    supplier?.legalName,
    supplier?.tin,
    supplier?.brn,
    client?.clientLegalName,
    client?.clientTIN,
    contract?.number,
    td?.transactionStartDate,
    td?.transactionEndDate,
    allItems.length,
    attachmentCount,
    totalsLabel,
  ]);

  /* ---------------- UI ---------------- */
  return (
    <Box>
      {/* Top header (actions) */}
      <Paper
        elevation={0}
        className="print-hide"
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
            <Typography
              variant="h6"
              sx={{
                fontWeight: 900,
                color: 'primary.main',
                letterSpacing: 0.3,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <VisibilityOutlinedIcon sx={{ color: 'primary.main' }} />
              STEP 7 · Receipt Preview & Submit
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              Review the receipt preview below. You can print or download a PDF before submitting.
            </Typography>
          </Box>

          <Stack direction="row" spacing={0.25}>
            <Tooltip title="Print">
              <IconButton onClick={openPrintWindow} color="primary">
                <PrintIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Download PDF">
              <IconButton onClick={makePdf} color="primary">
                <PictureAsPdfIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Paper>

      {/* Receipt preview card */}
      <Paper
        variant="outlined"
        ref={previewRef}
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 2,
          borderRadius: 3,
          borderColor: alpha(theme.palette.divider, 0.8),
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Brand strip */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 10,
            background: 'linear-gradient(90deg,#1E4F91,#2E6ACB,#7EC8F1)',
          }}
        />

        {/* Receipt header */}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 1, mb: 2 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
            <img src={URALogo} alt="URA" style={{ width: 80, height: 42, objectFit: 'contain' }} />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 1000, letterSpacing: 0.2 }}>
                APPLICATION RECEIPT PREVIEW
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                EACOP Transaction Certificate Application · URA
              </Typography>
              <Typography variant="caption" color="text.secondary">
                services@ura.go.ug &nbsp; | &nbsp; 0800 117 000
              </Typography>
            </Box>
          </Stack>

          <Stack spacing={1} alignItems={{ xs: 'flex-start', sm: 'flex-end' }}>
            <Chip
              label="DRAFT · NOT YET SUBMITTED"
              sx={{
                fontWeight: 900,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.warning.main, 0.12),
                border: `1px solid ${alpha(theme.palette.warning.main, 0.35)}`,
              }}
            />
            <Typography variant="caption" color="text.secondary">
              Generated: {new Date().toLocaleString()}
            </Typography>
          </Stack>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {/* Summary strip (receipt-like pills) */}
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          flexWrap="wrap"
          sx={{ mb: 2 }}
        >
          <SummaryPill label="Purpose" value={applicationPurpose || '—'} />
          <SummaryPill label="Items" value={String(allItems.length)} color="info" />
          <SummaryPill label="Attachments" value={String(attachmentCount)} color="info" />
          <SummaryPill label="Total (best effort)" value={totalsLabel} color="success" />
        </Stack>

        {/* Meta block */}
        <ReceiptBlock sx={{ mb: 2 }}>
          <SectionHeader
            icon={<InfoOutlinedIcon sx={{ color: 'primary.main' }} />}
            title="Receipt Metadata"
          />
          <KeyValueTable data={receiptMeta} />
        </ReceiptBlock>

       

        {/* Supplier */}
        <ReceiptBlock sx={{ mb: 2 }}>
          <SectionHeader icon={<BusinessIcon sx={{ color: 'primary.main' }} />} title="Supplier Details" />
          <KeyValueTable data={supplierDisplay} excludeKeys={['brnLocked', 'isBrnblocked']} />
        </ReceiptBlock>

        {/* Client */}
        <ReceiptBlock sx={{ mb: 2 }}>
          <SectionHeader icon={<GroupIcon sx={{ color: 'primary.main' }} />} title="Client / Applicant Details" />
          <KeyValueTable data={formData?.clientDetails || {}} />
        </ReceiptBlock>

        {/* Contract */}
        <ReceiptBlock sx={{ mb: 2 }}>
          <SectionHeader icon={<DescriptionIcon sx={{ color: 'primary.main' }} />} title="Contract Details" />
          <KeyValueTable data={formData?.contractDetails || {}} />
        </ReceiptBlock>

        {/* Transaction summary */}
        <ReceiptBlock sx={{ mb: 2 }}>
          <SectionHeader icon={<TimelineIcon sx={{ color: 'primary.main' }} />} title="Transaction Details" />
          <KeyValueTable
            data={{
              description: td?.description,
              transactionStartDate: td?.transactionStartDate,
              transactionEndDate: td?.transactionEndDate,
              originalCertificateNumber: td?.originalCertificateNumber,
              countryOfUsage: td?.countryOfUsage,
              countryOfPerformance: td?.countryOfPerformance,
              window:
                !isEmptyValue(td?.transactionStartDate) || !isEmptyValue(td?.transactionEndDate)
                  ? `${td?.transactionStartDate || '—'} to ${td?.transactionEndDate || '—'}`
                  : '',
            }}
          />
        </ReceiptBlock>

        {/* Transaction items */}
        <ReceiptBlock sx={{ mb: 2 }}>
          <SectionHeader
            icon={<InfoOutlinedIcon sx={{ color: 'primary.main' }} />}
            title={`Transaction Items (${allItems.length})`}
            right={
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip
                  size="small"
                  label={`Vehicles: ${vehicleItems.length}`}
                  sx={{
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.06),
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.18)}`,
                  }}
                />
                <Chip
                  size="small"
                  label={`Goods/Other: ${Math.max(goodsItems.length, allItems.length - vehicleItems.length)}`}
                  sx={{
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.info.main, 0.06),
                    border: `1px solid ${alpha(theme.palette.info.main, 0.18)}`,
                  }}
                />
              </Stack>
            }
          />

          {allItems.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No transaction items.
            </Typography>
          ) : applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_AMENDMENT' ? (
            <TransactionsTableLocalSuppliesAmmendment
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
              items={goodsItemsForPreview}
              itemRecords={goodsItemsForPreview}
              title="IMPORTATION OF GOODS ITEMS"
              stickyHeader
              maxHeight={420}
              readOnly
            />
          ) : (
            <>
              {showVehicleTable && (
                <Box sx={{ mb: showGoodsTable ? 2 : 0 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 1 }}>
                    Vehicle Items ({vehicleItems.length})
                  </Typography>
                  {renderVehicleTable(vehicleItems)}
                </Box>
              )}

              {showGoodsTable && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 1 }}>
                    Goods / Services Items ({goodsItems.length ? goodsItems.length : allItems.length})
                  </Typography>
                  {renderGoodsTable(goodsItems.length ? goodsItems : allItems)}
                </Box>
              )}
            </>
          )}
        </ReceiptBlock>

        {/* Attachments */}
        <ReceiptBlock>
          <SectionHeader
            icon={<AttachFileIcon sx={{ color: 'primary.main' }} />}
            title={`Attachments (${attachmentCount})`}
          />

          {!attachments.length || attachmentCount === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No attachments.
            </Typography>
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
                  {attachments
                    .filter(
                      (a) =>
                        !isEmptyValue(a?.attachmentType) ||
                        !isEmptyValue(a?.fileName) ||
                        !isEmptyValue(a?.fileDescription) ||
                        !isEmptyValue(a?.fileType)
                    )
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
        </ReceiptBlock>

        {/* Receipt footer */}
        <Divider sx={{ mt: 2.5, mb: 1.5 }} />
        <Typography variant="caption" color="text.secondary">
          This is a preview of your submission receipt. A system reference number is generated after submission.
        </Typography>
      </Paper>

      {/* Actions */}
      <Stack direction="row" justifyContent="space-between" className="print-hide" sx={{ mb: 2 }}>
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
            fontWeight: 900,
            borderRadius: 2,
            boxShadow: '0 6px 20px rgba(30,79,145,0.18)',
            background: 'linear-gradient(93deg,#2E6ACB 0%,#1E4F91 100%)',
            '&:hover': { background: 'linear-gradient(93deg,#1E4F91 0%,#2E6ACB 100%)' },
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
            boxShadow: '0 24px 72px 0 rgba(25,118,210,0.22)',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1.5 }}>
          <Stack direction="row" alignItems="center" spacing={1.25}>
            <InfoOutlinedIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: 0.2 }}>
              Confirm Application Submission
            </Typography>
          </Stack>
          <Box
            sx={{
              mt: 1.25,
              height: 3,
              width: '100%',
              background: 'linear-gradient(93deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)',
              borderRadius: 2,
            }}
          />
        </DialogTitle>

        <DialogContent dividers>
          <Box
            sx={(t) => ({
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1.4,
              p: 2,
              mb: 2,
              borderRadius: 3,
              bgcolor: alpha(t.palette.info.main, 0.06),
              border: `1px dashed ${alpha(t.palette.info.main, 0.35)}`,
            })}
          >
            <TaskAltRoundedIcon color="primary" sx={{ fontSize: 28, mt: '2px' }} />
            <DialogContentText sx={{ fontSize: 15.5, lineHeight: 1.7 }}>
              You’re about to submit this application for processing by <b>EACOP</b> and the{' '}
              <b>Uganda Revenue Authority</b>. Please review the summary below and confirm.
            </DialogContentText>
          </Box>

          {/* Professional summary */}
          {(() => {
            const supplier = formData?.supplierDetails || {};
            const client = formData?.clientDetails || {};
            const td = formData?.transactionDetails || {};

            return (
              <Grid container spacing={1.2}>
                {!isEmptyValue(formData?.applicationPurpose) && (
                  <Grid item xs={12}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        border: `1px dashed ${alpha(theme.palette.primary.main, 0.25)}`,
                        bgcolor: alpha(theme.palette.primary.main, 0.03),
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
                          bgcolor: alpha(theme.palette.primary.main, 0.02),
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
                          bgcolor: alpha(theme.palette.primary.main, 0.02),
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
                          bgcolor: alpha(theme.palette.primary.main, 0.02),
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
                            bgcolor: alpha(theme.palette.info.main, 0.02),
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
                            bgcolor: alpha(theme.palette.info.main, 0.02),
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
                            bgcolor: alpha(theme.palette.info.main, 0.02),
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
                            bgcolor: alpha(theme.palette.success.main, 0.04),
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
                          bgcolor: alpha(theme.palette.success.main, 0.04),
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

                <Grid item xs={12}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      border: `1px solid ${alpha(theme.palette.warning.main, 0.25)}`,
                      bgcolor: alpha(theme.palette.warning.main, 0.06),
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
          <LoadingButton onClick={submit} loading={submitting} startIcon={<CheckCircleIcon />} variant="contained">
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
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle
          sx={{
            p: 0,
            mb: 2,
            fontWeight: 'bold',
            fontSize: { xs: 18, sm: 20 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
          }}
        >
          {proceedBusy ? 'Submitting Application…' : 'Submission Successful'}
        </DialogTitle>
        <Box
          sx={{
            height: 3,
            width: '100%',
            background: proceedBusy
              ? 'linear-gradient(90deg,#2196F3 0%,#21CBF3 100%)'
              : 'linear-gradient(90deg,#4CAF50 0%,#81C784 100%)',
            mb: 2,
            borderRadius: 2,
          }}
        />
        <DialogContent sx={{ p: 0 }}>
          {proceedBusy ? (
            <CircularProgress size={52} sx={{ color: 'primary.main', mb: 2 }} />
          ) : (
            <>
              <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 1 }} />
              <Typography variant="h6" gutterBottom sx={{ color: 'success.main', fontWeight: 800 }}>
                Your application has been submitted!
              </Typography>
              {applicationRef && (
                <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 700 }}>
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
            <Button variant="contained" color="success" onClick={() => { setOpenSuccess(false); navigate('/dashboard'); }}>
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
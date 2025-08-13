
import React, { useRef, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Link,
  Button,
  IconButton,
  Stack,
  Tooltip,
  Chip,
  Divider,
  ListItemButton,
  Fab
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import DownloadIcon from '@mui/icons-material/Download';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhoneIcon from '@mui/icons-material/Phone';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import RuleIcon from '@mui/icons-material/Rule';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

import { useNavigate } from 'react-router-dom';

import pipelineMap from 'assets/images/eacop_client_background_image.png';

const guidelines = [
  'Always validate the Supplier TIN before submission.',
  'Attach signed contracts for transactions that involve amounts.',
  'For foreign currency, use the latest currency rates as published by the Bank of Uganda.',
  'One application → one contract; do not mix multiple contracts in one request.'
];

const navigationSteps = [
  'Login with your eTax account credentials.',
  'Choose the application purpose (Import / Local Supply / Export).',
  'Complete Applicant Details – most fields auto-populate from your profile.',
  'Provide Client/Customer information (auto for L1, manual for L2).',
  'Fill in Contract Details and attach supporting documents.',
  'Review and submit. Track status on the Dashboard → My Applications.'
];

const faqs = [
  {
    q: 'Who is eligible to apply for an EACOP Transaction Certificate?',
    a: 'Any Level 1 or Level 2 contractor registered under the EACOP Act 2021 and holding a valid TIN.'
  },
  {
    q: 'How long does certificate approval take?',
    a: 'Standard processing time is 2 working days. Incomplete applications or missing attachments may extend this period.'
  },
  {
    q: 'Can I edit an application after submission?',
    a: 'No. However, you may save a draft and edit it later before submission.'
  },
  {
    q: 'What file formats are accepted for attachments?',
    a: 'PDF (≤ 10 MB) for contracts and supporting letters; CSV for bulk transaction uploads.'
  }
];

const csvTemplate = `referenceNo,supplierTIN,supplierName,contractNo,currency,amount,startDate,endDate
REF-0001,1234567890,Acme Oil Services Ltd,CON-2025/05,USD,150000,2025-05-01,2025-11-30
`;
const csvDataUri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvTemplate);

const pdfDataUri =
  'data:application/pdf;base64,' +
  'JVBERi0xLjMKJeLjz9MKMSAwIG9iago8PC9UeXBlIC9DYXRhbG9nL1BhZ2VzIDIgMCBS' +
  'Pj4KZW5kb2JqCjIgMCBvYmoKPDwvVHlwZSAvUGFnZXMvS2lkcyBbMyAwIFJdIC9Db3Vu' +
  'dCAxPj4KZW5kb2JqCjMgMCBvYmoKPDwvVHlwZSAvUGFnZS9QYXJlbnQgMiAwIFIvUmVz' +
  'b3VyY2VzIDw8L0ZvbnQgPDwvRjEgNCAwIFI+PiAvUHJvY1NldCBbL1BERiAvVGV4dF0+' +
  'PiAvTWVkaWFCb3ggWzAgMCA2MTIgNzkyXT4+CmVuZG9iago0IDAgb2JqCjw8L1R5cGUg' +
  'L0ZvbnQvU3VidHlwZSAvVHlwZTEvTmFtZSAvRjEvQmFzZUZvbnQgL0hlbHZldGljYT4+' +
  'CmVuZG9iagp4cmVmCjAgNQowMDAwMDAwMDAwIDY1NTM1IGYNCjAwMDAwMDAwMTEgMDAw' +
  'MDAgbgowMDAwMDAwMDc3IDAwMDAwIG4KMDAwMDAwMDE1NSAwMDAwMCBuCjAwMDAwMDAy' +
  'MjQgMDAwMDAgbgo=';

const SECTIONS = [
  { id: 'quick', label: 'Quick Start', Icon: RocketLaunchIcon, color: 'primary.main' },
  { id: 'guidelines', label: 'Guidelines', Icon: RuleIcon, color: 'success.main' },
  { id: 'faq', label: 'FAQ', Icon: HelpOutlineIcon, color: 'warning.main' },
  { id: 'templates', label: 'Templates', Icon: InsertDriveFileIcon, color: 'info.main' },
  { id: 'contact', label: 'Contact', Icon: ContactMailIcon, color: 'secondary.main' }
];

export default function EacopGuide() {
  const theme = useTheme();
  const navigate = useNavigate();

  
  const refs = {
    quick: useRef(null),
    guidelines: useRef(null),
    faq: useRef(null),
    templates: useRef(null),
    contact: useRef(null)
  };

  const [active, setActive] = useState('quick');
  const [showToTop, setShowToTop] = useState(false);

  const scrollTo = (id) => {
    const el = refs[id]?.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const y = window.scrollY + rect.top - 80; 
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

 
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const id = e.target.getAttribute('data-section-id');
            if (id) setActive(id);
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: [0, 0.2, 0.5, 1] }
    );

    Object.values(refs).forEach((r, idx) => {
      const node = r.current;
      if (node) {
        node.setAttribute('data-section-id', Object.keys(refs)[idx]);
        obs.observe(node);
      }
    });

    const onScroll = () => setShowToTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const panelSx = useMemo(
    () => ({
      p: 2.25,
      mb: 3,
      borderRadius: 3,
      border: `1px solid ${alpha('#fff', 0.22)}`,
      backgroundColor: alpha(theme.palette.background.paper, 0.9),
      backdropFilter: 'blur(6px)',
      backgroundImage:
        'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
    }),
    [theme]
  );

 
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      
    }
  };

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', pb: 6 }}>
     
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: -2,
          opacity: 0.85,
          backgroundImage: `
            linear-gradient(
              180deg,
              rgba(0,0,0,0.44) 0%,
              rgba(0,0,0,0.16) 45%,
              rgba(0,0,0,0.16) 90%,
              rgba(0,0,0,0.44) 100%
            ),
            url(${pipelineMap})
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: 'saturate(1.05) contrast(0.98)'
        }}
      />

      

     
      <Box
        sx={{
          display: 'flex',
          mt: { xs: 0, md: 1.5 }
        }}
      >
       
        <Paper
          elevation={3}
          sx={{
            width: { xs: 0, md: 260 },
            flexShrink: 0,
            position: { md: 'sticky' },
            top: { md: 88 },
            height: { md: 'calc(100vh - 100px)' },
            bgcolor: alpha(theme.palette.background.paper, 0.92),
            backdropFilter: 'blur(6px)',
            borderRadius: 2,
            p: 2,
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            gap: 1.25,
            boxShadow: '0 6px 24px rgba(0,0,0,0.10)'
          }}
        >
          <Typography variant="subtitle1" fontWeight={800} letterSpacing={0.4}>
            On this page
          </Typography>
          <List dense disablePadding sx={{ overflowY: 'auto' }}>
            {SECTIONS.map(({ id, label, Icon, color }) => {
              const isActive = active === id;
              return (
                <ListItem key={id} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => scrollTo(id)}
                    sx={{
                      borderRadius: 1.25,
                      py: 0.75,
                      px: 1,
                      '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.06) },
                      ...(isActive && {
                        backgroundColor: alpha(theme.palette.primary.main, 0.08),
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.25)}`
                      })
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <Icon sx={{ color }} fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" fontWeight={isActive ? 800 : 600}>
                          {label}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>

          <Divider sx={{ my: 1 }} />
          <Button
            variant="outlined"
            startIcon={<ArrowBackIosNewIcon fontSize="small" />}
            onClick={() => navigate('/dashboard')}
            sx={{ borderRadius: 2 }}
          >
            Back to Dashboard
          </Button>
        </Paper>

      
        <Box sx={{ flexGrow: 1 }}>
          
          <Box
            sx={{
              background: 'linear-gradient(93deg, #1976d2 0%, #42a5f5 100%)',
              color: 'primary.contrastText',
              px: 3,
              py: 1.5,
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}
          >
            <IconButton sx={{ color: 'inherit' }} onClick={() => navigate('/dashboard')}>
              <ArrowBackIosNewIcon fontSize="small" />
            </IconButton>
            <Typography variant="h6" fontWeight={900} letterSpacing={0.3}>
              EACOP Transaction Certificate — User Guide & FAQ
            </Typography>
            <Box sx={{ ml: 2, height: 3, flex: 1, borderRadius: 2, background: 'linear-gradient(90deg,#FFF59D, #BBDEFB)' }} />
          </Box>

          {/* Mobile “On this page” chips */}
          <Box sx={{ display: { xs: 'block', md: 'none' }, px: 2, pt: 1.5 }}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {SECTIONS.map((s) => (
                <Chip
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  label={s.label}
                  size="small"
                  color={active === s.id ? 'primary' : 'default'}
                  variant={active === s.id ? 'filled' : 'outlined'}
                />
              ))}
            </Stack>
          </Box>

         
          <Box sx={{ maxWidth: 1040, mx: 'auto', p: { xs: 2, md: 3 } }}>
            <Typography variant="body1" mb={2} sx={{ color: alpha(theme.palette.text.primary, 0.95) }}>
              The <strong>East African Crude Oil Pipeline (EACOP) Act 2021</strong> mandates that all local supplies,
              imports and exports related to the pipeline project are covered by a <strong>Transaction Certificate</strong>
              issued by the Uganda Revenue Authority. This guide consolidates rules, templates, and answers to common
              questions so you can submit accurate, compliant applications in minutes.
            </Typography>

          
            <Box ref={refs.quick}>
              <Paper elevation={1} sx={panelSx}>
                <Typography variant="h6" fontWeight={800} mb={1}>
                  🔍 Quick Start: Navigating the System
                </Typography>
                <List dense>
                  {navigationSteps.map((step, idx) => (
                    <ListItem key={idx} disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={<Typography variant="body2">{step}</Typography>} />
                    </ListItem>
                  ))}
                </List>

               
                <Paper
                  variant="outlined"
                  sx={{
                    mt: 1.5,
                    p: 1.25,
                    borderRadius: 2,
                    borderColor: alpha(theme.palette.info.main, 0.35),
                    background: alpha(theme.palette.info.main, 0.06)
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'info.main' }}>
                    Tip:
                  </Typography>{' '}
                  Drafts auto-save every 20 minutes and **expire after 30minutes of inactivity** for security. 
                </Paper>
              </Paper>
            </Box>

           
            <Box ref={refs.guidelines}>
              <Paper elevation={1} sx={panelSx}>
                <Typography variant="h6" fontWeight={800} mb={1}>
                  📑 Submission Guidelines
                </Typography>
                <List dense>
                  {guidelines.map((item, idx) => (
                    <ListItem key={idx} disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={<Typography variant="body2">{item}</Typography>} />
                    </ListItem>
                  ))}
                </List>
                <Divider sx={{ my: 1.5 }} />
                <Typography variant="caption" color="text.secondary">
                  Last updated: {new Date().toLocaleDateString()}
                </Typography>
              </Paper>
            </Box>

            {/* FAQ */}
            <Box ref={refs.faq}>
              <Paper elevation={1} sx={panelSx}>
                <Typography variant="h6" fontWeight={800} mb={1}>
                  ❓ Frequently Asked Questions
                </Typography>
                {faqs.map(({ q, a }, idx) => (
                  <Accordion key={idx} elevation={0} sx={{ mb: 1, border: `1px solid ${alpha('#000', 0.08)}`, borderRadius: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <HelpOutlineIcon sx={{ mr: 1, color: 'warning.main' }} />
                      <Typography fontWeight={600}>{q}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2">{a}</Typography>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Paper>
            </Box>

           
            <Box ref={refs.templates}>
              <Paper elevation={1} sx={panelSx}>
                <Typography variant="h6" fontWeight={800} mb={1}>
                  📂 Templates & Samples
                </Typography>
                <Typography variant="body2" mb={1}>
                  Download the standard <em>Transaction Details</em> CSV template and populate it offline. Upload the
                  completed file at Step 5 of the application wizard.
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    component={Link}
                    href={csvDataUri}
                    download="transaction_details_template.csv"
                    sx={{ borderRadius: 2 }}
                  >
                    CSV Template
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    component={Link}
                    href={pdfDataUri}
                    download="eacop_user_guide.pdf"
                    sx={{ borderRadius: 2 }}
                  >
                    Full PDF Guide
                  </Button>
                </Stack>
              </Paper>
            </Box>

           
            <Box ref={refs.contact}>
              <Paper elevation={1} sx={{ ...panelSx, mb: 0 }}>
                <Typography variant="h6" fontWeight={800} mb={1}>
                  📞 Need further assistance?
                </Typography>
                <List dense>
                  <ListItem
                    secondaryAction={
                      <Stack direction="row" spacing={0.5}>
                        <Tooltip title="Copy email">
                          <IconButton size="small" onClick={() => copy('eacop.support@ura.go.ug')}>
                            <ContentCopyIcon fontSize="inherit" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    }
                  >
                    <ListItemIcon>
                      <MailOutlineIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="mailto:eacop.support@ura.go.ug" underline="hover">
                          eacop.support@ura.go.ug
                        </Link>
                      }
                      secondary="Response within 2 business days"
                    />
                  </ListItem>

                  <ListItem
                    secondaryAction={
                      <Stack direction="row" spacing={0.5}>
                        <Tooltip title="Copy phone">
                          <IconButton size="small" onClick={() => copy('+256312000123')}>
                            <ContentCopyIcon fontSize="inherit" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    }
                  >
                    <ListItemIcon>
                      <PhoneIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href="tel:+256312000123" underline="hover">
                          +256 312 000 123
                        </Link>
                      }
                      secondary="Mon–Fri, 08:00–17:00 (EAT)"
                    />
                  </ListItem>
                </List>
              </Paper>
            </Box>

            <Box height={40} />
          </Box>
        </Box>
      </Box>

     
      {showToTop && (
        <Fab
          color="primary"
          size="small"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{
            position: 'fixed',
            right: 20,
            bottom: 24,
            boxShadow: '0 10px 30px rgba(25,118,210,0.35)'
          }}
          aria-label="Back to top"
        >
          <KeyboardArrowUpIcon />
        </Fab>
      )}
    </Box>
  );
}

// src/modules/applications/pages/EacopGuide.jsx

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Fab,
  IconButton,
  InputAdornment,
  Link,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery
} from '@mui/material';

import { alpha, useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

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
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';

import pipelineMap from 'assets/images/eacop_client_background_image.png';

const COLORS = {
  navy: '#061B3A',
  blue: '#0F559F',
  blueDark: '#083D7A',
  gold: '#FFD400',
  ink: '#142238',
  muted: '#5D6B7C',
  line: '#D8E2F0',
  surface: '#FFFFFF',
  softBlue: '#F4F8FD',
  softGold: '#FFF9DA',
  success: '#118A4B',
  warning: '#B7791F'
};

const SUPPORT_EMAIL = 'services@ura.go.ug';
const SUPPORT_PHONE = '+256800117000';
const SUPPORT_PHONE_LABEL = '+256 800 117 000';

const GUIDELINES = [
  {
    title: 'Validate supplier identity',
    text: 'Always validate the Supplier TIN before submission.',
    category: 'Identity',
    example: 'Supplier TIN and BRN should match the applicant record.'
  },
  {
    title: 'Attach signed contracts',
    text: 'Attach signed contracts for transactions that involve amounts.',
    category: 'Documents',
    example: 'Signed contract, purchase order, or service agreement.'
  },
  {
    title: 'Use official foreign exchange rates',
    text: 'For foreign currency, use the latest currency rates as published by the Bank of Uganda.',
    category: 'Currency',
    example: 'Use the contract currency consistently in transaction lines.'
  },
  {
    title: 'Keep one contract per application',
    text: 'One application must map to one contract. Do not mix multiple contracts in one request.',
    category: 'Application Scope',
    example: 'If there are two contracts, create two separate applications.'
  }
];

const NAVIGATION_STEPS = [
  {
    title: 'Sign in',
    text: 'Login with your eTax account credentials.',
    category: 'Access'
  },
  {
    title: 'Choose purpose',
    text: 'Choose the application purpose: Import, Local Supply, Renewal, or Amendment.',
    category: 'Classification'
  },
  {
    title: 'Confirm applicant details',
    text: 'Complete applicant details. Most fields auto-populate from your profile.',
    category: 'Identity'
  },
  {
    title: 'Provide client details',
    text: 'Provide client or customer information. L1 is auto-filled; L2 requires client validation.',
    category: 'Client'
  },
  {
    title: 'Capture contract and attachments',
    text: 'Fill in contract details and attach supporting documents.',
    category: 'Documents'
  },
  {
    title: 'Review and submit',
    text: 'Review, submit, and track status from Dashboard → My Applications.',
    category: 'Submission'
  }
];

const FAQS = [
  {
    q: 'Who is eligible to apply for an EACOP Transaction Certificate?',
    a: 'Any Level 1 or Level 2 contractor registered under the EACOP Act 2021 and holding a valid TIN and BRN.',
    tags: ['Eligibility', 'TIN', 'BRN']
  },
  {
    q: 'How long does certificate approval take?',
    a: 'Standard processing time is 3 working days. Incomplete applications or missing attachments may extend this period.',
    tags: ['Processing', 'SLA']
  },
  {
    q: 'Can I edit an application after submission?',
    a: 'No. After submission, the record is under review. You may amend a rejected application or provide additional information when requested by URA verifier teams.',
    tags: ['Amendment', 'Rejected']
  },
  {
    q: 'What file formats are accepted for attachments?',
    a: 'Accepted formats include PDF, JPEG, PNG, DOCX, XLSX, and CSV for bulk transaction uploads. File size limits may vary by upload screen.',
    tags: ['Attachments', 'Templates']
  }
];

const TEMPLATE_ROWS = [
  {
    title: 'Transaction Details CSV Template',
    description: 'Use this template for offline preparation and bulk upload of transaction lines.',
    filename: 'transaction_details_template.csv',
    type: 'CSV'
  },
  {
    title: 'EACOP User Guide PDF',
    description: 'Download the guide for offline reference and user onboarding.',
    filename: 'eacop_user_guide.pdf',
    type: 'PDF'
  }
];

const SECTIONS = [
  {
    id: 'overview',
    label: 'Overview',
    Icon: RouteOutlinedIcon,
    classification: 'Front Door'
  },
  {
    id: 'quick',
    label: 'Quick Start',
    Icon: RocketLaunchIcon,
    classification: 'Process'
  },
  {
    id: 'guidelines',
    label: 'Guidelines',
    Icon: RuleIcon,
    classification: 'Rules'
  },
  {
    id: 'faq',
    label: 'FAQ',
    Icon: HelpOutlineIcon,
    classification: 'Support'
  },
  {
    id: 'templates',
    label: 'Templates',
    Icon: InsertDriveFileIcon,
    classification: 'Downloads'
  },
  {
    id: 'contact',
    label: 'Contact',
    Icon: ContactMailIcon,
    classification: 'Support'
  }
];

const CSV_TEMPLATE = `referenceNo,supplierTIN,supplierName,contractNo,currency,amount,startDate,endDate
REF-0001,1234567890,Acme Oil Services Ltd,CON-2025/05,USD,150000,2025-05-01,2025-11-30
`;

const CSV_DATA_URI = `data:text/csv;charset=utf-8,${encodeURIComponent(CSV_TEMPLATE)}`;

const PDF_DATA_URI =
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

function buildSearchIndex() {
  const rows = [];

  rows.push({
    section: 'overview',
    text: 'EACOP Transaction Certificate Uganda Revenue Authority imports local supplies payments compliant applications'
  });

  NAVIGATION_STEPS.forEach((item) => {
    rows.push({
      section: 'quick',
      text: `${item.title} ${item.text} ${item.category}`
    });
  });

  GUIDELINES.forEach((item) => {
    rows.push({
      section: 'guidelines',
      text: `${item.title} ${item.text} ${item.category} ${item.example}`
    });
  });

  FAQS.forEach((item) => {
    rows.push({
      section: 'faq',
      text: `${item.q} ${item.a} ${item.tags.join(' ')}`
    });
  });

  TEMPLATE_ROWS.forEach((item) => {
    rows.push({
      section: 'templates',
      text: `${item.title} ${item.description} ${item.filename} ${item.type}`
    });
  });

  rows.push({
    section: 'contact',
    text: `${SUPPORT_EMAIL} ${SUPPORT_PHONE} help support assistance contact`
  });

  return rows;
}

async function copyText(value) {
  if (!value) return false;

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(value));
      return true;
    }
  } catch {
    // fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = String(value);
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';

    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);

    return copied;
  } catch {
    return false;
  }
}

function EacopGuide() {
  const theme = useTheme();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const overviewRef = useRef(null);
  const quickRef = useRef(null);
  const guidelinesRef = useRef(null);
  const faqRef = useRef(null);
  const templatesRef = useRef(null);
  const contactRef = useRef(null);

  const sectionRefs = useMemo(
    () => ({
      overview: overviewRef,
      quick: quickRef,
      guidelines: guidelinesRef,
      faq: faqRef,
      templates: templatesRef,
      contact: contactRef
    }),
    []
  );

  const searchIndex = useMemo(() => buildSearchIndex(), []);

  const [active, setActive] = useState('overview');
  const [showToTop, setShowToTop] = useState(false);
  const [query, setQuery] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const matchedSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return new Set(SECTIONS.map((section) => section.id));

    return new Set(
      searchIndex
        .filter((item) => item.text.toLowerCase().includes(q))
        .map((item) => item.section)
    );
  }, [query, searchIndex]);

  const filteredSections = useMemo(
    () => SECTIONS.filter((section) => matchedSections.has(section.id)),
    [matchedSections]
  );

  const showSection = useCallback(
    (id) => !query.trim() || matchedSections.has(id),
    [matchedSections, query]
  );

  const openSnackbar = useCallback((message, severity = 'info') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  }, []);

  const closeSnackbar = useCallback((_event, reason) => {
    if (reason === 'clickaway') return;

    setSnackbar((current) => ({
      ...current,
      open: false
    }));
  }, []);

  const scrollTo = useCallback(
    (id) => {
      const element = sectionRefs[id]?.current;
      if (!element) return;

      const offset = isDesktop ? 88 : 72;
      const y = window.scrollY + element.getBoundingClientRect().top - offset;

      window.scrollTo({
        top: y,
        behavior: 'smooth'
      });
    },
    [isDesktop, sectionRefs]
  );

  const handleCopy = useCallback(
    async (value, label) => {
      const copied = await copyText(value);
      openSnackbar(
        copied ? `${label} copied.` : `Could not copy ${label.toLowerCase()}.`,
        copied ? 'success' : 'error'
      );
    },
    [openSnackbar]
  );

  const handleBackToDashboard = useCallback(() => {
    navigate('/dashboard');
  }, [navigate]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const next = visible[0]?.target?.getAttribute('data-section-id');
        if (next) setActive(next);
      },
      {
        root: null,
        rootMargin: '-35% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.65]
      }
    );

    Object.entries(sectionRefs).forEach(([id, ref]) => {
      if (ref.current) {
        ref.current.setAttribute('data-section-id', id);
        observer.observe(ref.current);
      }
    });

    const onScroll = () => setShowToTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [sectionRefs]);

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        pb: 6,
        backgroundColor: COLORS.softBlue
      }}
    >
      <BackgroundLayer />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: {
            xs: 0,
            md: 2
          },
          px: {
            xs: 0,
            md: 2
          },
          pt: {
            xs: 0,
            md: 2
          }
        }}
      >
        <SideNavigation
          active={active}
          sections={filteredSections}
          totalSections={SECTIONS.length}
          onNavigate={scrollTo}
          onBack={handleBackToDashboard}
        />

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <TopBar
            query={query}
            setQuery={setQuery}
            active={active}
            filteredCount={filteredSections.length}
            onBack={handleBackToDashboard}
            onClearSearch={() => setQuery('')}
          />

          <MobileSectionChips
            sections={filteredSections}
            active={active}
            onNavigate={scrollTo}
          />

          <Box
            sx={{
              maxWidth: 1120,
              mx: 'auto',
              p: {
                xs: 2,
                md: 3
              }
            }}
          >
            {filteredSections.length === 0 && (
              <NoGuideMatches onClear={() => setQuery('')} />
            )}

            {showSection('overview') && (
              <SectionFrame
                ref={overviewRef}
                id="overview"
                title="EACOP Transaction Certificate Guide"
                eyebrow="Official guide"
                Icon={RouteOutlinedIcon}
              >
                <OverviewSection />
              </SectionFrame>
            )}

            {showSection('quick') && (
              <SectionFrame
                ref={quickRef}
                id="quick"
                title="Quick Start"
                eyebrow="Process navigation"
                Icon={RocketLaunchIcon}
              >
                <QuickStartSection />
              </SectionFrame>
            )}

            {showSection('guidelines') && (
              <SectionFrame
                ref={guidelinesRef}
                id="guidelines"
                title="Submission Guidelines"
                eyebrow="Rules and examples"
                Icon={RuleIcon}
              >
                <GuidelinesSection />
              </SectionFrame>
            )}

            {showSection('faq') && (
              <SectionFrame
                ref={faqRef}
                id="faq"
                title="Frequently Asked Questions"
                eyebrow="Support knowledge base"
                Icon={HelpOutlineIcon}
              >
                <FaqSection />
              </SectionFrame>
            )}

            {showSection('templates') && (
              <SectionFrame
                ref={templatesRef}
                id="templates"
                title="Templates & Samples"
                eyebrow="Downloads"
                Icon={InsertDriveFileIcon}
              >
                <TemplatesSection />
              </SectionFrame>
            )}

            {showSection('contact') && (
              <SectionFrame
                ref={contactRef}
                id="contact"
                title="Need Further Assistance?"
                eyebrow="Contact support"
                Icon={ContactMailIcon}
                last
              >
                <ContactSection onCopy={handleCopy} />
              </SectionFrame>
            )}

            <Box height={40} />
          </Box>
        </Box>
      </Box>

      {showToTop && (
        <Fab
          color="primary"
          size="small"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: 'smooth'
            })
          }
          sx={{
            position: 'fixed',
            right: 20,
            bottom: 24,
            boxShadow: `0 12px 28px ${alpha(COLORS.blue, 0.28)}`
          }}
          aria-label="Back to top"
        >
          <KeyboardArrowUpIcon />
        </Fab>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={closeSnackbar}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            borderRadius: 2,
            fontWeight: 700
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function BackgroundLayer() {
  return (
    <>
      <Box
        aria-hidden="true"
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: -3,
          backgroundImage: `url(${pipelineMap})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />

      <Box
        aria-hidden="true"
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: -2,
          backgroundColor: alpha(COLORS.navy, 0.78)
        }}
      />

      <Box
        aria-hidden="true"
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          backgroundImage: `
            linear-gradient(${alpha('#FFFFFF', 0.04)} 1px, transparent 1px),
            linear-gradient(90deg, ${alpha('#FFFFFF', 0.04)} 1px, transparent 1px)
          `,
          backgroundSize: '32px 32px',
          pointerEvents: 'none'
        }}
      />
    </>
  );
}

function SideNavigation({ active, sections, totalSections, onNavigate, onBack }) {
  return (
    <Paper
      elevation={0}
      component="aside"
      sx={{
        width: 280,
        flexShrink: 0,
        position: 'sticky',
        top: 88,
        height: 'calc(100vh - 104px)',
        borderRadius: 3,
        p: 2,
        display: {
          xs: 'none',
          md: 'flex'
        },
        flexDirection: 'column',
        gap: 1.25,
        border: `1px solid ${alpha('#FFFFFF', 0.32)}`,
        backgroundColor: alpha(COLORS.surface, 0.94),
        backdropFilter: 'blur(8px)'
      }}
    >
      <Box>
        <Typography
          sx={{
            color: COLORS.navy,
            fontWeight: 900,
            letterSpacing: -0.1
          }}
        >
          On this page
        </Typography>

        <Typography
          sx={{
            mt: 0.35,
            color: COLORS.muted,
            fontSize: 12.4,
            lineHeight: 1.45
          }}
        >
          {sections.length === totalSections
            ? 'Use focused navigation to move through the guide.'
            : `${sections.length} section${sections.length === 1 ? '' : 's'} match your search.`}
        </Typography>
      </Box>

      <List dense disablePadding sx={{ overflowY: 'auto', pr: 0.5 }}>
        {sections.map(({ id, label, Icon, classification }) => {
          const isActive = active === id;

          return (
            <ListItem key={id} disablePadding sx={{ mb: 0.6 }}>
              <ListItemButton
                onClick={() => onNavigate(id)}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  py: 0.9,
                  px: 1,
                  border: `1px solid ${isActive ? alpha(COLORS.blue, 0.28) : 'transparent'}`,
                  '&.Mui-selected': {
                    backgroundColor: alpha(COLORS.blue, 0.08)
                  },
                  '&.Mui-selected:hover': {
                    backgroundColor: alpha(COLORS.blue, 0.11)
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 38 }}>
                  <Box
                    sx={{
                      width: 30,
                      height: 30,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: 1.5,
                      color: isActive ? COLORS.blue : COLORS.muted,
                      backgroundColor: isActive ? alpha(COLORS.blue, 0.1) : COLORS.softBlue
                    }}
                  >
                    <Icon fontSize="small" />
                  </Box>
                </ListItemIcon>

                <ListItemText
                  primary={
                    <Typography
                      sx={{
                        color: COLORS.ink,
                        fontSize: 13.5,
                        fontWeight: isActive ? 900 : 750,
                        lineHeight: 1.25
                      }}
                    >
                      {label}
                    </Typography>
                  }
                  secondary={
                    <Typography
                      sx={{
                        color: COLORS.muted,
                        fontSize: 11.5,
                        mt: 0.15
                      }}
                    >
                      {classification}
                    </Typography>
                  }
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ my: 0.5 }} />

      <Button
        variant="outlined"
        startIcon={<ArrowBackIosNewIcon fontSize="small" />}
        onClick={onBack}
        sx={{
          borderRadius: 2,
          textTransform: 'none',
          fontWeight: 850
        }}
      >
        Back to Dashboard
      </Button>
    </Paper>
  );
}

function TopBar({ query, setQuery, filteredCount, onBack, onClearSearch }) {
  return (
    <Paper
      elevation={0}
      square
      sx={{
        position: {
          xs: 'sticky',
          md: 'static'
        },
        top: 0,
        zIndex: 5,
        px: {
          xs: 1.5,
          md: 2.5
        },
        py: 1.5,
        borderBottom: `1px solid ${alpha('#FFFFFF', 0.22)}`,
        backgroundColor: COLORS.navy,
        color: '#FFFFFF'
      }}
    >
      <Stack
        direction={{
          xs: 'column',
          md: 'row'
        }}
        spacing={1.5}
        alignItems={{
          xs: 'stretch',
          md: 'center'
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <IconButton
            sx={{ color: '#FFFFFF' }}
            onClick={onBack}
            aria-label="Back to dashboard"
          >
            <ArrowBackIosNewIcon fontSize="small" />
          </IconButton>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 900,
                letterSpacing: -0.2,
                lineHeight: 1.2
              }}
            >
              EACOP Transaction Certificate — User Guide & FAQ
            </Typography>

            <Typography
              sx={{
                mt: 0.25,
                color: alpha('#FFFFFF', 0.78),
                fontSize: 12.5
              }}
            >
              Rules, examples, templates, and support contacts in one place.
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ flex: 1 }} />

        <TextField
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          size="small"
          placeholder="Search guide, FAQ, templates…"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: query ? (
              <InputAdornment position="end">
                <Tooltip title="Clear search">
                  <IconButton
                    size="small"
                    onClick={onClearSearch}
                    edge="end"
                    aria-label="Clear guide search"
                  >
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

        {query && (
          <Chip
            label={`${filteredCount} section${filteredCount === 1 ? '' : 's'}`}
            color="primary"
            sx={{
              borderRadius: 2,
              fontWeight: 850,
              backgroundColor: COLORS.gold,
              color: COLORS.navy
            }}
          />
        )}
      </Stack>
    </Paper>
  );
}

function MobileSectionChips({ sections, active, onNavigate }) {
  return (
    <Box
      sx={{
        display: {
          xs: 'block',
          md: 'none'
        },
        px: 2,
        pt: 1.5
      }}
    >
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {sections.map((section) => (
          <Chip
            key={section.id}
            onClick={() => onNavigate(section.id)}
            label={section.label}
            size="small"
            color={active === section.id ? 'primary' : 'default'}
            variant={active === section.id ? 'filled' : 'outlined'}
            sx={{
              borderRadius: 2,
              fontWeight: 800,
              backgroundColor: active === section.id ? COLORS.blue : COLORS.surface
            }}
          />
        ))}
      </Stack>
    </Box>
  );
}

const SectionFrame = memo(
  React.forwardRef(function SectionFrame(
    { id, eyebrow, title, Icon, children, last = false },
    ref
  ) {
    return (
      <Box ref={ref} id={id} sx={{ scrollMarginTop: 96 }}>
        <Paper
          elevation={0}
          sx={{
            p: {
              xs: 1.75,
              sm: 2.25
            },
            mb: last ? 0 : 2.5,
            borderRadius: 3,
            border: `1px solid ${COLORS.line}`,
            backgroundColor: alpha(COLORS.surface, 0.96),
            backdropFilter: 'blur(6px)'
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2,
                color: COLORS.blue,
                backgroundColor: alpha(COLORS.blue, 0.09)
              }}
            >
              <Icon />
            </Box>

            <Box>
              <Typography
                sx={{
                  color: COLORS.muted,
                  fontSize: 11.5,
                  fontWeight: 900,
                  textTransform: 'uppercase',
                  letterSpacing: 0.55
                }}
              >
                {eyebrow}
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  color: COLORS.navy,
                  fontWeight: 900,
                  letterSpacing: -0.2,
                  lineHeight: 1.25
                }}
              >
                {title}
              </Typography>
            </Box>
          </Stack>

          {children}
        </Paper>
      </Box>
    );
  })
);

function OverviewSection() {
  return (
    <Stack spacing={2}>
      <Typography
        sx={{
          color: COLORS.ink,
          lineHeight: 1.75,
          fontSize: 15
        }}
      >
        The <strong>East African Crude Oil Pipeline Transaction Certificate</strong> guide helps
        applicants understand the application journey, required classifications, supporting
        documents, templates, and common questions before submission to the Uganda Revenue
        Authority.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(3, 1fr)'
          },
          gap: 1.25
        }}
      >
        <OverviewTile
          icon={<VerifiedUserOutlinedIcon />}
          label="Who"
          value="Level 1 and Level 2 contractors"
        />
        <OverviewTile
          icon={<CategoryOutlinedIcon />}
          label="What"
          value="Imports, local supplies, renewals, amendments"
        />
        <OverviewTile
          icon={<PublicOutlinedIcon />}
          label="Where"
          value="Dashboard → Applications → Transaction Certificate"
        />
      </Box>

      <Alert
        severity="info"
        sx={{
          borderRadius: 2.5,
          backgroundColor: alpha(COLORS.blue, 0.06),
          border: `1px solid ${alpha(COLORS.blue, 0.16)}`
        }}
      >
        Each section is designed as a front door: you can land anywhere, understand your current
        context, and continue to the next useful action.
      </Alert>
    </Stack>
  );
}

function OverviewTile({ icon, label, value }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface,
        display: 'flex',
        gap: 1.25,
        alignItems: 'flex-start'
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 2,
          color: COLORS.blue,
          backgroundColor: alpha(COLORS.blue, 0.08)
        }}
      >
        {icon}
      </Box>

      <Box>
        <Typography
          sx={{
            color: COLORS.muted,
            fontSize: 11.5,
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: 0.45
          }}
        >
          {label}
        </Typography>

        <Typography
          sx={{
            mt: 0.25,
            color: COLORS.ink,
            fontSize: 13.5,
            fontWeight: 800,
            lineHeight: 1.4
          }}
        >
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

function QuickStartSection() {
  return (
    <List disablePadding>
      {NAVIGATION_STEPS.map((step, index) => (
        <ListItem
          key={step.title}
          disableGutters
          sx={{
            py: 0.75,
            alignItems: 'flex-start'
          }}
        >
          <ListItemIcon sx={{ minWidth: 42 }}>
            <Box
              sx={{
                width: 30,
                height: 30,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '50%',
                color: COLORS.navy,
                backgroundColor: COLORS.gold,
                fontWeight: 900,
                fontSize: 13
              }}
            >
              {index + 1}
            </Box>
          </ListItemIcon>

          <ListItemText
            primary={
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography
                  sx={{
                    color: COLORS.ink,
                    fontWeight: 900,
                    fontSize: 14.5
                  }}
                >
                  {step.title}
                </Typography>

                <Chip
                  size="small"
                  label={step.category}
                  variant="outlined"
                  sx={chipSx}
                />
              </Stack>
            }
            secondary={
              <Typography
                sx={{
                  mt: 0.35,
                  color: COLORS.muted,
                  fontSize: 13.4,
                  lineHeight: 1.55
                }}
              >
                {step.text}
              </Typography>
            }
          />
        </ListItem>
      ))}
    </List>
  );
}

function GuidelinesSection() {
  return (
    <Stack spacing={1.25}>
      {GUIDELINES.map((item) => (
        <Box
          key={item.title}
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            border: `1px solid ${COLORS.line}`,
            backgroundColor: COLORS.surface
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="flex-start">
            <CheckCircleIcon sx={{ mt: 0.2, color: COLORS.success }} />

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                <Typography
                  sx={{
                    color: COLORS.navy,
                    fontWeight: 900
                  }}
                >
                  {item.title}
                </Typography>

                <Chip
                  size="small"
                  label={item.category}
                  variant="outlined"
                  sx={chipSx}
                />
              </Stack>

              <Typography
                sx={{
                  mt: 0.5,
                  color: COLORS.ink,
                  fontSize: 13.8,
                  lineHeight: 1.6
                }}
              >
                {item.text}
              </Typography>

              <Typography
                sx={{
                  mt: 0.5,
                  color: COLORS.muted,
                  fontSize: 12.6,
                  lineHeight: 1.5
                }}
              >
                Example: {item.example}
              </Typography>
            </Box>
          </Stack>
        </Box>
      ))}

      <Divider />

      <Typography
        sx={{
          color: COLORS.muted,
          fontSize: 12.5,
          fontWeight: 650
        }}
      >
        Last updated: {new Date().toLocaleDateString()}
      </Typography>
    </Stack>
  );
}

function FaqSection() {
  return (
    <Stack spacing={1}>
      {FAQS.map(({ q, a, tags }, index) => (
        <Accordion
          key={q}
          elevation={0}
          defaultExpanded={index === 0}
          sx={{
            border: `1px solid ${COLORS.line}`,
            borderRadius: '16px !important',
            overflow: 'hidden',
            backgroundColor: COLORS.surface,
            '&:before': {
              display: 'none'
            }
          }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <HelpOutlineIcon sx={{ mr: 1, color: COLORS.warning }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  color: COLORS.ink,
                  fontWeight: 850,
                  lineHeight: 1.35
                }}
              >
                {q}
              </Typography>

              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.75 }}>
                {tags.map((tag) => (
                  <Chip
                    key={tag}
                    size="small"
                    label={tag}
                    variant="outlined"
                    sx={chipSx}
                  />
                ))}
              </Stack>
            </Box>
          </AccordionSummary>

          <AccordionDetails>
            <Typography
              sx={{
                color: COLORS.muted,
                fontSize: 14,
                lineHeight: 1.7
              }}
            >
              {a}
            </Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </Stack>
  );
}

function TemplatesSection() {
  return (
    <Stack spacing={1.5}>
      <Typography
        sx={{
          color: COLORS.ink,
          fontSize: 14,
          lineHeight: 1.7
        }}
      >
        Download the standard transaction template, populate it offline, and upload it through
        the bulk-upload step of the application wizard.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr'
          },
          gap: 1.25
        }}
      >
        <TemplateCard
          title={TEMPLATE_ROWS[0].title}
          description={TEMPLATE_ROWS[0].description}
          type="CSV"
          href={CSV_DATA_URI}
          download={TEMPLATE_ROWS[0].filename}
        />

        <TemplateCard
          title={TEMPLATE_ROWS[1].title}
          description={TEMPLATE_ROWS[1].description}
          type="PDF"
          href={PDF_DATA_URI}
          download={TEMPLATE_ROWS[1].filename}
        />
      </Box>
    </Stack>
  );
}

function TemplateCard({ title, description, type, href, download }) {
  return (
    <Box
      sx={{
        p: 1.75,
        borderRadius: 2.5,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="flex-start">
        <Box
          sx={{
            width: 38,
            height: 38,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 2,
            color: COLORS.blue,
            backgroundColor: alpha(COLORS.blue, 0.08)
          }}
        >
          <ArticleOutlinedIcon />
        </Box>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography
              sx={{
                color: COLORS.navy,
                fontWeight: 900
              }}
            >
              {title}
            </Typography>

            <Chip
              size="small"
              label={type}
              color="primary"
              variant="outlined"
              sx={chipSx}
            />
          </Stack>

          <Typography
            sx={{
              mt: 0.6,
              color: COLORS.muted,
              fontSize: 13.4,
              lineHeight: 1.55
            }}
          >
            {description}
          </Typography>

          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            component="a"
            href={href}
            download={download}
            sx={{
              mt: 1.25,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 850
            }}
          >
            Download
          </Button>
        </Box>
      </Stack>
    </Box>
  );
}

function ContactSection({ onCopy }) {
  return (
    <Stack spacing={1.25}>
      <Alert
        severity="info"
        icon={<SupportAgentOutlinedIcon />}
        sx={{
          borderRadius: 2.5,
          backgroundColor: alpha(COLORS.blue, 0.06),
          border: `1px solid ${alpha(COLORS.blue, 0.16)}`
        }}
      >
        Contact URA support for application guidance, technical issues, and clarification requests.
      </Alert>

      <ContactRow
        icon={<MailOutlineIcon />}
        primary={
          <Link href={`mailto:${SUPPORT_EMAIL}`} underline="hover">
            {SUPPORT_EMAIL}
          </Link>
        }
        secondary="Response within 2 business days"
        copyLabel="Email"
        copyValue={SUPPORT_EMAIL}
        onCopy={onCopy}
      />

      <ContactRow
        icon={<PhoneIcon />}
        primary={
          <Link href={`tel:${SUPPORT_PHONE}`} underline="hover">
            {SUPPORT_PHONE_LABEL}
          </Link>
        }
        secondary="Monday to Friday, 08:00–17:00 EAT"
        copyLabel="Phone"
        copyValue={SUPPORT_PHONE}
        onCopy={onCopy}
      />
    </Stack>
  );
}

function ContactRow({ icon, primary, secondary, copyValue, copyLabel, onCopy }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface,
        display: 'flex',
        alignItems: 'center',
        gap: 1.25
      }}
    >
      <Box
        sx={{
          width: 38,
          height: 38,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 2,
          color: COLORS.blue,
          backgroundColor: alpha(COLORS.blue, 0.08)
        }}
      >
        {icon}
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            color: COLORS.ink,
            fontWeight: 850
          }}
        >
          {primary}
        </Typography>

        <Typography
          sx={{
            color: COLORS.muted,
            fontSize: 12.8,
            mt: 0.2
          }}
        >
          {secondary}
        </Typography>
      </Box>

      <Tooltip title={`Copy ${copyLabel.toLowerCase()}`}>
        <IconButton size="small" onClick={() => onCopy(copyValue, copyLabel)}>
          <ContentCopyIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

function NoGuideMatches({ onClear }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 4,
        borderRadius: 3,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: alpha(COLORS.surface, 0.96),
        textAlign: 'center'
      }}
    >
      <SearchIcon sx={{ fontSize: 44, color: COLORS.blue, mb: 1 }} />

      <Typography
        sx={{
          color: COLORS.navy,
          fontWeight: 900,
          fontSize: 18
        }}
      >
        No guide content found
      </Typography>

      <Typography
        sx={{
          mt: 0.5,
          color: COLORS.muted,
          fontSize: 14,
          lineHeight: 1.6
        }}
      >
        Try searching for TIN, attachments, amendment, CSV, eligibility, or processing time.
      </Typography>

      <Button
        variant="outlined"
        startIcon={<RestartAltIcon />}
        onClick={onClear}
        sx={{
          mt: 2,
          borderRadius: 2,
          textTransform: 'none',
          fontWeight: 850
        }}
      >
        Clear search
      </Button>
    </Paper>
  );
}

const chipSx = {
  borderRadius: 2,
  fontWeight: 800
};

export default memo(EacopGuide);
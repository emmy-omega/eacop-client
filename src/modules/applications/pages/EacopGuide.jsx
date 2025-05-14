
import React, { useRef } from 'react';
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
    useTheme,
    alpha
} from '@mui/material';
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

import { useNavigate } from 'react-router-dom';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import pipelineMap from 'assets/images/eacop_client_background_image.png';


const guidelines = [
    'Always validate the Supplier TIN before submission.',
    'Attach signed contracts for values above USD 50 000.',
    'Use the latest currency rates as published by the Bank of Uganda.',
    'One application → one contract; do not mix multiple contracts in one request.'
];

const navigationSteps = [
    'Login with your corporate Keycloak account.',
    'Choose the application purpose (Import / Local Supply / Export).',
    'Complete Applicant Details – most fields auto‑populate from your profile.',
    'Provide Client/Customer information (auto for L1, manual for L2).',
    'Fill in Contract Details and attach supporting documents.',
    'Review and submit. Track status on the Dashboard → My Applications.'
];

const faqs = [
    {
        q: 'Who is eligible to apply for an EACOP Transaction Certificate?',
        a: 'Any Level 1 or Level 2 contractor registered under the EACOP Act 2021 and holding a valid TIN.'
    },
    {
        q: 'How long does certificate approval take?',
        a: 'Standard processing time is 2 working days. Incomplete applications or missing attachments may extend this period.'
    },
    {
        q: 'Can I edit an application after submission?',
        a: 'No. However, you may withdraw a pending request and re‑submit a corrected version.'
    },
    {
        q: 'What file formats are accepted for attachments?',
        a: 'PDF (≤ 10 MB) for contracts and supporting letters; CSV for bulk transaction uploads.'
    }
];

const csvTemplate = `referenceNo,supplierTIN,supplierName,contractNo,currency,amount,startDate,endDate
   REF‑0001,1234567890,Acme Oil Services Ltd,CON‑2025/05,USD,150000,2025‑05‑01,2025‑11‑30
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
    const scrollTo = id => refs[id]?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const panelSx = {
        p: 2,
        mb: 3,
        borderRadius: 3,
        backgroundColor: alpha('#fff', 0.9),
        backgroundImage:
            'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
    };

    return (
        <Box sx={{ position: 'relative', minHeight: '100vh', pb: 6 }}>

            <Box
                sx={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: -2,
                    opacity: 0.8,
                    backgroundImage: `
               linear-gradient(
                 180deg,
                 rgba(0,0,0,0.45) 0%,
                 rgba(0,0,0,0.15) 45%,
                 rgba(0,0,0,0.15) 90%,
                 rgba(0,0,0,0.45) 100%
               ),
               url(${pipelineMap})
             `,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                }}
            />


            <WelcomeBanner />


            <Box sx={{ display: 'flex', mt: { xs: 0, md: 2 } }}>

                <Paper
                    elevation={3}
                    sx={{
                        width: { xs: '100%', md: 240 },
                        flexShrink: 0,
                        position: { md: 'sticky' },
                        top: { md: 88 },
                        bgcolor: theme.palette.mode === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(40,40,40,0.9)',
                        backdropFilter: 'blur(6px)',
                        borderRadius: 2,
                        p: 2,
                        display: { xs: 'none', md: 'block' }
                    }}
                >
                    <Typography variant="subtitle1" fontWeight={700} mb={1} letterSpacing={0.4}>
                        Sections
                    </Typography>
                    <List dense disablePadding>
                        {SECTIONS.map(({ id, label, Icon, color }) => (
                            <ListItem
                                key={id}
                                button
                                onClick={() => scrollTo(id)}
                                sx={{
                                    borderRadius: 1,
                                    mb: 0.5,
                                    px: 1,
                                    transition: 'background 0.2s',
                                    '&:hover': {
                                        backgroundColor:
                                            theme.palette.mode === 'light' ? 'grey.100' : 'grey.800'
                                    }
                                }}
                            >
                                <ListItemIcon sx={{ minWidth: 36 }}>
                                    <Icon sx={{ color }} fontSize="small" />
                                </ListItemIcon>
                                <ListItemText
                                    primary={
                                        <Typography variant="body2" fontWeight={500} letterSpacing={0.3}>
                                            {label}
                                        </Typography>
                                    }
                                />
                            </ListItem>
                        ))}
                    </List>
                </Paper>


                <Box sx={{ flexGrow: 1 }}>

                    <Box
                        sx={{
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                            px: 3,
                            py: 1.5,
                            display: 'flex',
                            alignItems: 'center'
                        }}
                    >
                        <IconButton sx={{ mr: 2, color: 'inherit' }} onClick={() => navigate('/dashboard')}>
                            <ArrowBackIosNewIcon fontSize="small" />
                        </IconButton>
                        <Typography variant="h6" fontWeight="bold">
                            EACOP Transaction Certificate – User Guide & FAQ
                        </Typography>
                    </Box>


                    <Box sx={{ maxWidth: 1000, mx: 'auto', p: 3 }}>

                        <Typography variant="body1" mb={3}>
                            The <strong>East African Crude Oil Pipeline (EACOP) Act&nbsp;2021</strong> mandates
                            that all local supplies, imports and exports related to the pipeline project are
                            covered by a <strong>Transaction Certificate</strong> issued by the Uganda Revenue
                            Authority. This guide consolidates rules, templates, and answers to common questions
                            so you can submit accurate, compliant applications in minutes.
                        </Typography>


                        <Box ref={refs.quick}>
                            <Paper elevation={1} sx={panelSx}>
                                <Typography variant="h6" fontWeight={600} mb={1}>
                                    🔍 Quick‑start: Navigating the System
                                </Typography>
                                <List dense>
                                    {navigationSteps.map((step, idx) => (
                                        <ListItem key={idx}>
                                            <ListItemIcon>
                                                <CheckCircleIcon color="primary" />
                                            </ListItemIcon>
                                            <ListItemText primary={step} />
                                        </ListItem>
                                    ))}
                                </List>
                            </Paper>
                        </Box>


                        <Box ref={refs.guidelines}>
                            <Paper elevation={1} sx={panelSx}>
                                <Typography variant="h6" fontWeight={600} mb={1}>
                                    📑 Submission Guidelines
                                </Typography>
                                <List dense>
                                    {guidelines.map((item, idx) => (
                                        <ListItem key={idx}>
                                            <ListItemIcon>
                                                <CheckCircleIcon color="primary" />
                                            </ListItemIcon>
                                            <ListItemText primary={item} />
                                        </ListItem>
                                    ))}
                                </List>
                            </Paper>
                        </Box>


                        <Box ref={refs.faq}>
                            <Paper elevation={1} sx={panelSx}>
                                <Typography variant="h6" fontWeight={600} mb={1}>
                                    ❓ Frequently Asked Questions
                                </Typography>
                                {faqs.map(({ q, a }, idx) => (
                                    <Accordion key={idx} sx={{ mb: 1 }}>
                                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                            <HelpOutlineIcon sx={{ mr: 1 }} />
                                            <Typography fontWeight={500}>{q}</Typography>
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
                                <Typography variant="h6" fontWeight={600} mb={1}>
                                    📂 Templates & Samples
                                </Typography>
                                <Typography variant="body2" mb={1}>
                                    Download the standard <em>Transaction Details</em> CSV template and populate it
                                    offline. Upload the completed file at Step 5 of the application wizard.
                                </Typography>
                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <Button
                                        variant="outlined"
                                        startIcon={<DownloadIcon />}
                                        component={Link}
                                        href={csvDataUri}
                                        download="transaction_details_template.csv"
                                    >
                                        CSV Template
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        startIcon={<DownloadIcon />}
                                        component={Link}
                                        href={pdfDataUri}
                                        download="eacop_user_guide.pdf"
                                    >
                                        Full PDF Guide
                                    </Button>
                                </Stack>
                            </Paper>
                        </Box>


                        <Box ref={refs.contact}>
                            <Paper elevation={1} sx={{ ...panelSx, mb: 0 }}>
                                <Typography variant="h6" fontWeight={600} mb={1}>
                                    📞 Need further assistance?
                                </Typography>
                                <List dense>
                                    <ListItem>
                                        <ListItemIcon>
                                            <MailOutlineIcon color="primary" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary="eacop.support@ura.go.ug"
                                            secondary="Response within 1 business day"
                                        />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <PhoneIcon color="primary" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary="+256 312 000 123"
                                            secondary="Mon–Fri, 08:00–17:00 (EAT)"
                                        />
                                    </ListItem>
                                </List>
                            </Paper>
                        </Box>

                        <Box height={40} />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

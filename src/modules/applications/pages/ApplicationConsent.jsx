import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControlLabel,
    Checkbox,
    Button,
    Typography,
    Box,
    useMediaQuery,
    useTheme,
    Divider,
    Fade,
    Slide,
} from '@mui/material';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

// Stylish gradient divider
const GradientDivider = () => (
    <Box
        sx={{
            height: 4,
            width: '100%',
            borderRadius: 3,
            background: 'linear-gradient(93deg,#1976d2 30%,#FFF9C4 100%)',
            mb: 2,
            boxShadow: '0 1px 6px 0 #2196f336',
        }}
    />
);

// Modern list bullet
const bullet = (txt) => (
    <Box
        component="li"
        sx={{
            mb: 1.5,
            display: 'flex',
            alignItems: 'start',
            gap: 1.2,
        }}
    >
        <Box
            sx={{
                width: 12,
                height: 12,
                mt: '6px',
                borderRadius: '50%',
                bgcolor: 'primary.main',
                boxShadow: '0 1px 6px #2196f333',
                flexShrink: 0,
            }}
        />
        <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
            {txt}
        </Typography>
    </Box>
);

const ApplicationConsent = ({ open, onAgree }) => {
    const [checked, setChecked] = useState(false);
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
    const guardClose = (_e, reason) =>
        ['backdropClick', 'escapeKeyDown'].includes(reason) && false;

    return (
        <Dialog
            open={open}
            onClose={guardClose}
            disableEscapeKeyDown
            aria-labelledby="consent-title"
            fullScreen={fullScreen}
            TransitionComponent={Slide}
            TransitionProps={{ direction: 'up' }}
            PaperProps={{
                sx: {
                    width: { xs: '98vw', sm: 540 },
                    borderRadius: 5,
                    boxShadow: '0 12px 48px 0 rgba(33,44,135,0.13)',
                    background: 'rgba(255,255,255,0.95)',
                    backdropFilter: 'blur(8px) saturate(1.1)',
                    p: 0,
                },
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    px: { xs: 3, sm: 5 },
                    pt: 4,
                    pb: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    bgcolor: 'transparent',
                }}
            >
                <Fade in>
                    <Box
                        sx={{
                            mb: 1,
                            bgcolor: 'primary.light',
                            borderRadius: '50%',
                            boxShadow: '0 2px 12px 0 #2196f32a',
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <ShieldOutlinedIcon sx={{ fontSize: 20, color: '#1976d2' }} />
                    </Box>
                </Fade>
                <DialogTitle
                    id="consent-title"
                    sx={{
                        p: 0,
                        mb: 0,
                        fontWeight: 800,
                        fontSize: { xs: 19, sm: 22 },
                        textAlign: 'center',
                        color: 'primary.main',
                        letterSpacing: 0.4,
                        width: '100%',
                        bgcolor: 'transparent',
                    }}
                >
                    Applicant Consent&nbsp;&amp;&nbsp;Declaration
                </DialogTitle>
            </Box>

            {/* Divider */}
            <GradientDivider />

            <DialogContent
                sx={{
                    px: { xs: 2, sm: 5 },
                    py: { xs: 2, sm: 3 },
                    bgcolor: 'transparent',
                }}
            >
                <Typography variant="body2" sx={{ mb: 2, color: 'text.primary' }}>
                    Before you begin the electronic application for an&nbsp;
                    <strong>EACOP Transaction Certificate</strong>, please read and accept
                    the following declaration:
                </Typography>
                <Box component="ul" sx={{ pl: 0, listStyle: 'none', mb: 2 }}>
                    {bullet(
                        'I have read and understood the official EACOP Transaction Certificate Application Guidelines issued by the Uganda Revenue Authority (URA).'
                    )}
                    {bullet(
                        'I understand the eligibility criteria, mandatory supporting documents, and the file-size / file-type restrictions that apply.'
                    )}
                    {bullet(
                        'I certify that every piece of information and every document I will provide is accurate, complete, and authentic.'
                    )}
                    {bullet(
                        'I acknowledge that submitting false or misleading information may lead to rejection, penalties under the East African Crude Oil Pipeline (Special Provisions) Act 2021, or prosecution.'
                    )}
                    {bullet(
                        'I consent to URA processing the data I submit for the purpose of vetting, issuing, and auditing EACOP Transaction Certificates.'
                    )}
                </Box>
                <FormControlLabel
                    sx={{
                        mt: 2,
                        alignItems: 'flex-start',
                        '.MuiTypography-root': { fontSize: 15, color: 'primary.dark' },
                    }}
                    control={
                        <Checkbox
                            color="primary"
                            checked={checked}
                            onChange={(e) => setChecked(e.target.checked)}
                            icon={<ShieldOutlinedIcon fontSize="small" />}
                            checkedIcon={<CheckCircleIcon fontSize="small" />}
                            sx={{
                                mt: 0.3,
                                '& .MuiSvgIcon-root': { fontSize: 25 },
                            }}
                        />
                    }
                    label={
                        <Typography variant="body2" sx={{ fontWeight: 500, userSelect: 'none' }}>
                            I have read, understood, and agree to the declaration above.
                        </Typography>
                    }
                />
            </DialogContent>

            <DialogActions
                sx={{
                    px: { xs: 2, sm: 5 },
                    pb: 3,
                    bgcolor: 'transparent',
                    mt: 1,
                }}
            >
                <Button
                    variant="contained"

                    fullWidth
                    disabled={!checked}
                    onClick={onAgree}
                    sx={{
                        borderRadius: 1,
                        fontWeight: 500,
                        py: 1,
                        fontSize: 15,
                        boxShadow: '0 2px 10px 0 #1976d23a',

                    }}
                >
                    Continue
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ApplicationConsent;

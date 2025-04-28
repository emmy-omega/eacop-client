import React, { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText,
    FormControlLabel, Checkbox, Button, Typography, Box, useMediaQuery,
    useTheme, Divider
} from '@mui/material';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
const bullet = (txt) => (
    <Box component="li" sx={{ mb: 1 }}>
        <Typography variant="body2">{txt}</Typography>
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
            PaperProps={{
                sx: {
                    width: { xs: '90vw', sm: 540 },
                    borderTop: '8px solid',
                    borderColor: 'primary.main',
                    px: { xs: 2, sm: 3 },
                    py: 2
                }
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ShieldOutlinedIcon color="primary" sx={{ mr: 1 }} />
                <DialogTitle
                    id="consent-title"
                    sx={{ p: 0, fontWeight: 700, flexGrow: 1, fontSize: { xs: 18, sm: 20 } }}
                >
                    Applicant Consent&nbsp;&amp;&nbsp;Declaration
                </DialogTitle>
            </Box>
            <Box sx={{
                height: 2, width: '100%',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2
            }} />

            <DialogContentText component="div">
                <Typography variant="body2" paragraph>
                    Before you begin the electronic application for an&nbsp;
                    <strong>EACOP Transaction Certificate</strong>, please read and accept
                    the following declaration:
                </Typography>

                <Box component="ul" sx={{ pl: 3, listStyle: 'disc' }}>
                    {bullet('I have read and understood the official EACOP Transaction Certificate Application Guidelines issued by the Uganda Revenue Authority (URA).')}
                    {bullet('I understand the eligibility criteria, mandatory supporting documents, and the file-size / file-type restrictions that apply.')}
                    {bullet('I certify that every piece of information and every document I will provide is accurate, complete, and authentic.')}
                    {bullet('I acknowledge that submitting false or misleading information may lead to rejection, penalties under the East African Crude Oil Pipeline (Special Provisions) Act 2021, or prosecution.')}
                    {bullet('I consent to URA processing the data I submit for the purpose of vetting, issuing, and auditing EACOP Transaction Certificates.')}
                </Box>

                <FormControlLabel
                    sx={{ mt: 1 }}
                    control={
                        <Checkbox
                            color="primary"
                            checked={checked}
                            onChange={e => setChecked(e.target.checked)}
                            icon={<ShieldOutlinedIcon fontSize="small" />}
                            checkedIcon={<CheckCircleIcon fontSize="small" />}
                        />
                    }
                    label={
                        <Typography variant="body2">
                            I have read, understood, and agree to the declaration above.
                        </Typography>
                    }
                />
            </DialogContentText>


            <DialogActions sx={{ py: 1.5 }}>
                <Button
                    variant="contained"
                    disabled={!checked}
                    onClick={onAgree}
                    fullWidth={fullScreen}
                >
                    Continue
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ApplicationConsent;

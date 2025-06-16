import React from 'react';
import { Grid, Card, CardContent, Typography, Button, Box } from '@mui/material';
import { LockOutlined, ArrowBackIosNewOutlined, EmailOutlined, PhoneInTalkOutlined, LanguageOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
    const navigate = useNavigate();

    const goToDashboard = () => {
        navigate('/dashboard');
    };

    return (
        <Grid
            container
            justifyContent="center"
            alignItems="center"
            sx={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%)'
            }}
        >
            <Grid item xs={11} sm={8} md={6} lg={4}>
                <Card
                    sx={{
                        borderRadius: 3,
                        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)',
                        p: { xs: 2, md: 3 },
                        textAlign: 'center'
                    }}
                >
                    <CardContent>

                        <LockOutlined
                            sx={{
                                fontSize: 72,
                                color: 'error.main',
                                mb: 2
                            }}
                        />


                        <Typography variant="h4" color="error" gutterBottom>
                            403 - Unauthorized
                        </Typography>


                        <Typography variant="body1" color="text.primary" sx={{ mb: 3 }}>
                            Oops!!! You don’t have permission to view this page.
                            <br />
                            If you believe this is an error, please contact <b>URA-IT End User Support</b> or check your credentials.
                        </Typography>


                        <Box
                            sx={{
                                textAlign: 'left',
                                mb: 3
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <EmailOutlined sx={{ color: 'primary.main', mr: 1 }} />
                                <Typography variant="body5" component="span">
                                    itservices@ura.go.ug
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <PhoneInTalkOutlined sx={{ color: 'primary.main', mr: 1 }} />
                                <Box>
                                    <Typography variant="body2">
                                        Contact no: ext: <b>2200</b>
                                    </Typography>
                                    <Typography variant="body2">
                                        On Mobile: <b>0323442200 / 0417442200</b>
                                    </Typography>
                                </Box>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'start', mb: 1 }}>
                                <LanguageOutlined sx={{ color: 'primary.main', mr: 1, mt: '4px' }} />
                                <Box>
                                    <Typography variant="body5">
                                        <b>IT Systems Tool (for logging tickets)</b>
                                    </Typography>
                                    <Typography variant="body5">Go to the Bridge and click on the IT portal</Typography>
                                    <Typography variant="body5">
                                         or visit:{' '}
                                        <a href="https://itservices.ura.go.ug/HEAT/" target="_blank" rel="noopener noreferrer">
                                            https://itservices.ura.go.ug/HEAT/
                                        </a>
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>

                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<ArrowBackIosNewOutlined />}
                            onClick={goToDashboard}
                            sx={{
                                textTransform: 'none',
                                fontWeight: 'bold',
                                borderRadius: 2
                            }}
                        >
                            Back to Dashboard
                        </Button>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
    );
};

export default Unauthorized;

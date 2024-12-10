import React from 'react';
import { TextField, Button, Grid, Typography, MenuItem, Box } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';

const AuctionLotForm = () => {
    const auctionCategories = ['Electronics', 'Automobiles', 'Art', 'Real Estate', 'Others'];

    const validationSchema = Yup.object({
        auctionName: Yup.string().required('Auction name is required'),
        description: Yup.string().required('Description is required'),
        category: Yup.string().required('Category is required'),
        startDate: Yup.date().required('Start date is required'),
        endDate: Yup.date()
            .required('End date is required')
            .min(Yup.ref('startDate'), 'End date cannot be earlier than start date'),
        startingBid: Yup.number().required('Starting bid is required').min(1, 'Must be greater than 0'),
        bidIncrement: Yup.number().required('Bid increment is required').min(1, 'Must be greater than 0'),
    });

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Formik
                initialValues={{
                    auctionName: '',
                    description: '',
                    category: '',
                    startDate: null,
                    endDate: null,
                    startingBid: '',
                    bidIncrement: '',
                }}
                validationSchema={validationSchema}
                onSubmit={(values, { resetForm }) => {
                    console.log('Auction Plan:', values);
                    alert('Auction Loat Submitted Successfully!');
                    resetForm();
                }}
            >
                {({ values, errors, touched, handleChange, setFieldValue, handleSubmit }) => (
                    <Form onSubmit={handleSubmit}>
                        <Box sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                            <Typography variant="h4" gutterBottom>
                                Create Auction Lot
                            </Typography>
                            <Grid container spacing={3}>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Auction Name"
                                        name="auctionName"
                                        value={values.auctionName}
                                        onChange={handleChange}
                                        error={touched.auctionName && Boolean(errors.auctionName)}
                                        helperText={touched.auctionName && errors.auctionName}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Description"
                                        name="description"
                                        value={values.description}
                                        onChange={handleChange}
                                        error={touched.description && Boolean(errors.description)}
                                        helperText={touched.description && errors.description}
                                        multiline
                                        rows={4}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Category"
                                        name="category"
                                        value={values.category}
                                        onChange={handleChange}
                                        error={touched.category && Boolean(errors.category)}
                                        helperText={touched.category && errors.category}
                                    >
                                        {auctionCategories.map((category) => (
                                            <MenuItem key={category} value={category}>
                                                {category}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <DatePicker
                                        label="Start Date"
                                        value={values.startDate}
                                        onChange={(value) => setFieldValue('startDate', value)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                fullWidth
                                                error={touched.startDate && Boolean(errors.startDate)}
                                                helperText={touched.startDate && errors.startDate}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <DatePicker
                                        label="End Date"
                                        value={values.endDate}
                                        onChange={(value) => setFieldValue('endDate', value)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                fullWidth
                                                error={touched.endDate && Boolean(errors.endDate)}
                                                helperText={touched.endDate && errors.endDate}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Starting Bid (Shs.)"
                                        name="startingBid"
                                        type="number"
                                        value={values.startingBid}
                                        onChange={handleChange}
                                        error={touched.startingBid && Boolean(errors.startingBid)}
                                        helperText={touched.startingBid && errors.startingBid}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Bid Increment (Shs.)"
                                        name="bidIncrement"
                                        type="number"
                                        value={values.bidIncrement}
                                        onChange={handleChange}
                                        error={touched.bidIncrement && Boolean(errors.bidIncrement)}
                                        helperText={touched.bidIncrement && errors.bidIncrement}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <Button type="submit" variant="contained" color="primary" fullWidth>
                                        Submit Auction Plan
                                    </Button>
                                </Grid>
                            </Grid>
                        </Box>
                    </Form>
                )}
            </Formik>
        </LocalizationProvider>
    );
};

export default AuctionLotForm;

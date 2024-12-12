import React, { useState, useEffect } from "react";
import {
    TextField,
    Button,
    Grid,
    Typography,
    MenuItem,
    Box,
    Autocomplete,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Formik } from "formik";
import * as Yup from "yup";

const AuctionLotForm = () => {
    const [auctionPlans, setAuctionPlans] = useState([]);
    const [assets, setAssets] = useState([]);
    const [selectedAssets, setSelectedAssets] = useState([]);

    useEffect(() => {
        // Load published auction plans
        const storedPlans = JSON.parse(localStorage.getItem("auctionPlans")) || [];
        const publishedPlans = storedPlans.filter((plan) => plan.published);
        setAuctionPlans(publishedPlans);

        // Load ready for lotting assets
        const readyAssets = JSON.parse(localStorage.getItem("readyForLotting")) || [];
        setAssets(readyAssets);
    }, []);

    const validationSchema = Yup.object({
        auctionPlan: Yup.string().required("Auction plan is required"),
        auctionLotName: Yup.string().required("Auction lot name is required"),
        description: Yup.string().required("Description is required"),
        startDate: Yup.date().required("Start date is required"),
        endDate: Yup.date()
            .required("End date is required")
            .min(Yup.ref("startDate"), "End date cannot be earlier than start date"),
        startingBid: Yup.number().required("Starting bid is required").min(1, "Must be greater than 0"),
        bidIncrement: Yup.number().required("Bid increment is required").min(1, "Must be greater than 0"),
    });

    const handleSubmit = (values, { resetForm }) => {
        const auctionLots = JSON.parse(localStorage.getItem("auctionLots")) || [];
        const newLot = { ...values, selectedAssets };
        localStorage.setItem("auctionLots", JSON.stringify([...auctionLots, newLot]));
        alert("Auction Lot Created Successfully!");
        resetForm();
        setSelectedAssets([]);
    };

    return (

        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Formik
                initialValues={{
                    auctionPlan: "",
                    auctionLotName: "",
                    description: "",
                    startDate: null,
                    endDate: null,
                    startingBid: "",
                    bidIncrement: "",
                }}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
            >
                {({ values, errors, touched, handleChange, setFieldValue, handleSubmit }) => (
                    <form onSubmit={handleSubmit}>
                        <Box
                            sx={{
                                p: 3,
                                border: "1px solid #e0e0e0",
                                borderRadius: 2,

                            }}
                        >
                            <Typography variant="h4" gutterBottom align="center">
                                Create Auction Lot
                            </Typography>
                            <Grid container spacing={3}>
                                <Grid item xs={12}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Select Auction Plan"
                                        name="auctionPlan"
                                        value={values.auctionPlan}
                                        onChange={handleChange}
                                        error={touched.auctionPlan && Boolean(errors.auctionPlan)}
                                        helperText={touched.auctionPlan && errors.auctionPlan}
                                    >
                                        {auctionPlans.map((plan) => (
                                            <MenuItem key={plan.auctionName} value={plan.auctionName}>
                                                {plan.auctionName}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Auction Lot Name (e.g., Lot1)"
                                        name="auctionLotName"
                                        value={values.auctionLotName}
                                        onChange={handleChange}
                                        error={touched.auctionLotName && Boolean(errors.auctionLotName)}
                                        helperText={touched.auctionLotName && errors.auctionLotName}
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
                                <Grid item xs={12}>
                                    <Autocomplete
                                        multiple
                                        options={assets}
                                        getOptionLabel={(option) =>
                                            `${option["Subject of Disposal"]} (${option["Serial Number"]})`
                                        }
                                        onChange={(event, newValue) => setSelectedAssets(newValue)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Select Assets"
                                                placeholder="Search or select assets"
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <DatePicker
                                        label="Start Date"
                                        value={values.startDate}
                                        onChange={(value) => setFieldValue("startDate", value)}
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
                                        onChange={(value) => setFieldValue("endDate", value)}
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
                                        Submit Auction Lot
                                    </Button>
                                </Grid>
                            </Grid>
                        </Box>
                    </form>
                )}
            </Formik>
        </LocalizationProvider>
    );
};

export default AuctionLotForm;

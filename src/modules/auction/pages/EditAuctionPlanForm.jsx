import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Formik } from "formik";
import * as Yup from "yup";
import {
    TextField,
    Button,
    Grid,
    Typography,
    Box,
    Snackbar,
    Alert,
} from "@mui/material";

const EditAuctionPlanForm = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [snackbarOpen, setSnackbarOpen] = React.useState(false);

    const initialValues = location.state?.plan || {
        auctionName: "",
        description: "",
        financialYear: "",
        startDate: "",
        viewDate: "",
        bidDate: "",
        endDate: "",
    };

    const validationSchema = Yup.object({
        auctionName: Yup.string().required("Auction name is required"),
        description: Yup.string().required("Description is required"),
        financialYear: Yup.string().required("Financial year is required"),
        startDate: Yup.date().required("Start date is required"),
        viewDate: Yup.date()
            .required("View date is required")
            .min(Yup.ref("startDate"), "View date cannot be earlier than start date"),
        bidDate: Yup.date()
            .required("Bid date is required")
            .min(Yup.ref("viewDate"), "Bid date cannot be earlier than view date"),
        endDate: Yup.date()
            .required("End date is required")
            .min(Yup.ref("bidDate"), "End date cannot be earlier than bid date"),
    });

    const handleFormSubmit = (values) => {
        const auctionPlans = JSON.parse(localStorage.getItem("auctionPlans")) || [];
        const updatedPlans = auctionPlans.map((plan) =>
            plan.auctionName === initialValues.auctionName ? values : plan
        );
        localStorage.setItem("auctionPlans", JSON.stringify(updatedPlans));
        setSnackbarOpen(true);
        setTimeout(() => navigate("/auction/auction-plans"), 2000);
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Edit Auction Plan
            </Typography>
            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleFormSubmit}
            >
                {({ values, errors, touched, handleChange, handleSubmit }) => (
                    <form onSubmit={handleSubmit}>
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
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Financial Year"
                                    name="financialYear"
                                    value={values.financialYear}
                                    onChange={handleChange}
                                    error={touched.financialYear && Boolean(errors.financialYear)}
                                    helperText={touched.financialYear && errors.financialYear}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Start Date"
                                    name="startDate"
                                    type="date"
                                    value={values.startDate}
                                    onChange={handleChange}
                                    InputLabelProps={{ shrink: true }}
                                    error={touched.startDate && Boolean(errors.startDate)}
                                    helperText={touched.startDate && errors.startDate}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="View Date"
                                    name="viewDate"
                                    type="date"
                                    value={values.viewDate}
                                    onChange={handleChange}
                                    InputLabelProps={{ shrink: true }}
                                    error={touched.viewDate && Boolean(errors.viewDate)}
                                    helperText={touched.viewDate && errors.viewDate}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Bid Date"
                                    name="bidDate"
                                    type="date"
                                    value={values.bidDate}
                                    onChange={handleChange}
                                    InputLabelProps={{ shrink: true }}
                                    error={touched.bidDate && Boolean(errors.bidDate)}
                                    helperText={touched.bidDate && errors.bidDate}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="End Date"
                                    name="endDate"
                                    type="date"
                                    value={values.endDate}
                                    onChange={handleChange}
                                    InputLabelProps={{ shrink: true }}
                                    error={touched.endDate && Boolean(errors.endDate)}
                                    helperText={touched.endDate && errors.endDate}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Button type="submit" variant="contained" color="primary">
                                    Save
                                </Button>
                            </Grid>
                        </Grid>
                    </form>
                )}
            </Formik>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={() => setSnackbarOpen(false)}
            >
                <Alert
                    onClose={() => setSnackbarOpen(false)}
                    severity="success"
                    sx={{ width: "100%" }}
                >
                    Auction plan updated successfully!
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default EditAuctionPlanForm;

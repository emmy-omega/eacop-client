import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  TextField,
  Button,
  Grid,
  Typography,
  MenuItem,
  Box,
  Tooltip,
  Snackbar,
  Alert,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Formik } from "formik";
import * as Yup from "yup";

const AuctionPlanForm = () => {
  const navigate = useNavigate();
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const auctionCategories = ["Electronics", "Automobiles", "Art", "Real Estate", "Others"];
  const financialYears = ["2023-2024", "2024-2025", "2025-2026"];

  const validationSchema = Yup.object({
    auctionName: Yup.string().required("Auction name is required"),
    description: Yup.string().required("Description is required"),
    category: Yup.string().required("Category is required"),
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
    startingBid: Yup.number().required("Starting bid is required").min(1, "Must be greater than 0"),
    bidIncrement: Yup.number().required("Bid increment is required").min(1, "Must be greater than 0"),
  });

  const handleFormSubmit = (values) => {
    const existingPlans = JSON.parse(localStorage.getItem("auctionPlans")) || [];
    const updatedPlans = [...existingPlans, values];
    localStorage.setItem("auctionPlans", JSON.stringify(updatedPlans));

    setSnackbarOpen(true);
    setTimeout(() => {
      navigate("/auction/auction-plans");
    }, 2000);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Formik
        initialValues={{
          auctionName: "",
          description: "",
          category: "",
          financialYear: "",
          startDate: null,
          viewDate: null,
          bidDate: null,
          endDate: null,
          startingBid: "",
          bidIncrement: "",
        }}
        validationSchema={validationSchema}
        onSubmit={handleFormSubmit}
      >
        {({ values, errors, touched, handleChange, setFieldValue, handleSubmit }) => (
          <form onSubmit={handleSubmit}>
            <Box sx={{ p: 3, border: "1px solid #e0e0e0", borderRadius: 2 }}>
              <Typography variant="h4" gutterBottom>
                Create Auction Plan
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Tooltip title="Enter the name of the auction">
                    <TextField
                      fullWidth
                      label="Auction Name"
                      name="auctionName"
                      value={values.auctionName}
                      onChange={handleChange}
                      error={touched.auctionName && Boolean(errors.auctionName)}
                      helperText={touched.auctionName && errors.auctionName}
                    />
                  </Tooltip>
                </Grid>
                <Grid item xs={12}>
                  <Tooltip title="Provide a description for the auction">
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
                  </Tooltip>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Tooltip title="Select the category for the auction">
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
                  </Tooltip>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Tooltip title="Select the financial year for the auction">
                    <TextField
                      select
                      fullWidth
                      label="Financial Year"
                      name="financialYear"
                      value={values.financialYear}
                      onChange={handleChange}
                      error={touched.financialYear && Boolean(errors.financialYear)}
                      helperText={touched.financialYear && errors.financialYear}
                    >
                      {financialYears.map((year) => (
                        <MenuItem key={year} value={year}>
                          {year}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Tooltip>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Tooltip title="Choose the start date of the auction">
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
                  </Tooltip>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Tooltip title="Choose the date bidders can view the auction details">
                    <DatePicker
                      label="View Date"
                      value={values.viewDate}
                      onChange={(value) => setFieldValue("viewDate", value)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          fullWidth
                          error={touched.viewDate && Boolean(errors.viewDate)}
                          helperText={touched.viewDate && errors.viewDate}
                        />
                      )}
                    />
                  </Tooltip>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Tooltip title="Choose the date when bidding starts">
                    <DatePicker
                      label="Bid Date"
                      value={values.bidDate}
                      onChange={(value) => setFieldValue("bidDate", value)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          fullWidth
                          error={touched.bidDate && Boolean(errors.bidDate)}
                          helperText={touched.bidDate && errors.bidDate}
                        />
                      )}
                    />
                  </Tooltip>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Tooltip title="Choose the end date of the auction">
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
                  </Tooltip>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Tooltip title="Enter the starting bid amount">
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
                  </Tooltip>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Tooltip title="Enter the minimum bid increment">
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
                  </Tooltip>
                </Grid>
                <Grid item xs={12}>
                  <Button type="submit" variant="contained" color="primary" fullWidth>
                    Submit Auction Plan
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </form>
        )}
      </Formik>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={() => setSnackbarOpen(false)}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity="success" sx={{ width: '100%' }}>
          Auction plan created successfully!
        </Alert>
      </Snackbar>
    </LocalizationProvider>
  );
};

export default AuctionPlanForm;

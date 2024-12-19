import React, { useState } from 'react';
import { TextField, Button, Grid, MenuItem, Stack, InputLabel, Select } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { openSnackbar } from 'api/snackbar';
import MainCard from 'components/MainCard';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AnimateButton from 'components/@extended/AnimateButton';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import SuccessMessageModal from 'modules/usermgt/modals/SuccessMessageModal';
import FailMessageModal from 'modules/usermgt/modals/FailMessageModal';
const AuctionPlanForm = () => {
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);

  const handleShowSuccess = () => {
    setShowSuccessModal(true);
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    onClose();
  };

  const handleCloseFailModal = () => {
    setShowFailModal(false);
  };
  const financialYears = ['2023-2024', '2024-2025', '2025-2026'];

  const validationSchema = Yup.object({
    description: Yup.string().required('Description is required'),
    financialYear: Yup.string().required('Financial year is required'),
    startDate: Yup.date().required('Start date is required'),
    viewDate: Yup.date().required('View date is required'),
    bidDate: Yup.date().required('Bid date is required'),
    closeDate: Yup.date().required('Close date is required'),
    year: Yup.date().required('Year is required')
  });

  const createAuctionPlanFormData = {
    description: '',
    financialYear: '',
    startDate: '',
    viewDate: '',
    bidDate: '',
    closeDate: '',
    year: ''
  };
  const formik = useFormik({
    initialValues: createAuctionPlanFormData,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (data, { setSubmitting }) => {
      setSubmitting(true);
      try {
        const formattedData = {
          ...data,
          startDate: new Date(data.startDate).toISOString(),
          viewDate: new Date(data.viewDate).toISOString(),
          bidDate: new Date(data.bidDate).toISOString(),
          closeDate: new Date(data.closeDate).toISOString(),
          year: new Date(data.year).toISOString()
        };
        let response = await AuctionPlanApis.createAuctionPlan(formattedData);
        if (response.response_code === 200) {
          openSnackbar({
            open: true,
            message: 'Auction Plan Created Successfully',
            variant: 'alert',
            alert: {
              severity: 'success',
              color: 'success',
              sx: { padding: '30px' }
            }
          });
          handleShowSuccess();
        } else {
          throw new Error('Error occurred creating Auction Plan');
        }
      } catch (error) {
        let message = '';

        if (error?.response?.data?.message) {
          message = error.response.data.message;
        } else if (error?.response?.data) {
          message = JSON.stringify(error.response.data);
        } else if (typeof error === 'string') {
          message = error;
        } else {
          message = 'An error occurred';
        }
        openSnackbar({
          open: true,
          message: message,
          variant: 'alert',
          alert: { color: 'error' }
        });

        console.error('API Error:', error);
      }
    }
  });

  return (
    <MainCard>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={6}>
            <Stack spacing={2}>
              <InputLabel htmlFor="financialYear">
                <b>Select Financial Year:</b>
              </InputLabel>
              <Select
                fullWidth
                name="financialYear"
                value={formik.values.financialYear}
                onChange={formik.handleChange}
                error={formik.touched.financialYear && Boolean(formik.errors.financialYear)}
                helperText={formik.touched.financialYear && formik.errors.financialYear}
              >
                <MenuItem value="">
                  <em>Select Financial Year</em>
                </MenuItem>
                {financialYears.map((year) => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </Stack>
          </Grid>
          <Grid item xs={6}>
            <Stack spacing={2}>
              <InputLabel htmlFor="startDate">
                <b>Start Date:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Start Date"
                  inputFormat="dd/MM/yyyy"
                  value={formik.values.startDate ? new Date(formik.values.startDate) : null}
                  onChange={(date) => formik.setFieldValue('startDate', date)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      error={formik.touched.startDate && Boolean(formik.errors.startDate)}
                      helperText={formik.touched.startDate && formik.errors.startDate}
                    />
                  )}
                />
              </LocalizationProvider>
            </Stack>
          </Grid>
          <Grid item xs={6}>
            <Stack spacing={1}>
              <InputLabel htmlFor="viewDate">
                <b>View Date:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="View Date"
                  inputFormat="dd/MM/yyyy" // Custom format
                  value={formik.values.viewDate ? new Date(formik.values.viewDate) : null}
                  name="viewDate"
                  minDate={new Date()}
                  onChange={(date) => formik.setFieldValue('viewDate', date)}
                  error={formik.touched.viewDate && Boolean(formik.errors.viewDate)}
                  helperText={formik.touched.viewDate && formik.errors.viewDate}
                />
              </LocalizationProvider>
            </Stack>
          </Grid>

          <Grid item xs={6}>
            <Stack spacing={1}>
              <InputLabel htmlFor="bidDate">
                <b>Bid Date:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="View Date"
                  inputFormat="dd/MM/yyyy" // Custom format
                  value={formik.values.bidDate ? new Date(formik.values.bidDate) : null}
                  name="bidDate"
                  minDate={new Date()}
                  onChange={(date) => formik.setFieldValue('bidDate', date)}
                  error={formik.touched.bidDate && Boolean(formik.errors.bidDate)}
                  helperText={formik.touched.bidDate && formik.errors.bidDate}
                />
              </LocalizationProvider>
            </Stack>
          </Grid>
          <Grid item xs={6}>
            <Stack spacing={1}>
              <InputLabel htmlFor="CloseDate">
                <b>Close Date:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Close Date"
                  inputFormat="dd/MM/yyyy" // Custom format
                  value={formik.values.closeDate ? new Date(formik.values.closeDate) : null}
                  name="closeDate"
                  minDate={new Date()}
                  onChange={(date) => formik.setFieldValue('closeDate', date)}
                  error={formik.touched.closeDate && Boolean(formik.errors.closeDate)}
                  helperText={formik.touched.closeDate && formik.errors.closeDate}
                />
              </LocalizationProvider>
            </Stack>
          </Grid>
          <Grid item xs={6}>
            <Stack spacing={1}>
              <InputLabel htmlFor="Year">
                <b>Year:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Year"
                  inputFormat="dd/MM/yyyy"
                  value={formik.values.year ? new Date(formik.values.year) : null}
                  name="year"
                  minDate={new Date()}
                  onChange={(date) => formik.setFieldValue('year', date)}
                  error={formik.touched.year && Boolean(formik.errors.year)}
                  helperText={formik.touched.year && formik.errors.year}
                />
              </LocalizationProvider>
            </Stack>
          </Grid>
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="coiActivityDescription">
                <b>Auction Description:</b>
              </InputLabel>
              <TextField
                fullWidth
                id="description"
                name="description"
                placeholder="Enter Auction Description"
                type="text"
                multiline
                rows={4}
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={formik.touched.description && formik.errors.description}
              />
            </Stack>
          </Grid>
          <Grid item xs={12}>
            <Stack direction="row" justifyContent="flex-end">
              <AnimateButton>
                <Button variant="contained" type="submit">
                  Submit
                </Button>
              </AnimateButton>
            </Stack>
          </Grid>
        </Grid>
      </form>
      {showSuccessModal && (
        <SuccessMessageModal
          open={showSuccessModal}
          handleClose={handleCloseModal}
          message={`Auction Plan Created Successfully`}
          btnLabel="Ok"
        />
      )}
      {showFailModal && (
        <FailMessageModal open={showFailModal} handleClose={handleCloseFailModal} message="Auction Plan Creation Failed" btnLabel="Close" />
      )}
    </MainCard>
  );
};

export default AuctionPlanForm;

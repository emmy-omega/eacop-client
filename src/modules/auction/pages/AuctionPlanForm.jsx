import React from 'react';
import { TextField, Button, Grid, MenuItem, Stack, InputLabel, Select } from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { openSnackbar } from 'api/snackbar';
import MainCard from 'components/MainCard';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AnimateButton from 'components/@extended/AnimateButton';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { useNavigate } from 'react-router';
function AuctionPlanForm() {
  const navigate = useNavigate();
  //commented validations for startdate but to facilitate testing
  // const validationSchema = Yup.object().shape({
  //   startDate: Yup.date()
  //     .nullable()
  //     .required('Start date is required')
  //     .min(new Date(), 'Start date cannot be before today'),
  //   viewDate: Yup.date()
  //     .nullable()
  //     .required('View date is required')
  //     .when('startDate', (startDate, schema) =>
  //       startDate
  //         ? schema.min(startDate, 'View date cannot be before the start date')
  //         : schema
  //     ),
  //   bidDate: Yup.date()
  //     .nullable()
  //     .required('Bid date is required')
  //     .when(['startDate', 'viewDate'], (startDate, viewDate, schema) =>
  //       schema.test(
  //         'bidDate-validation',
  //         'Bid date cannot be before the start date and must be the same as view date',
  //         (bidDate) => {
  //           if (!bidDate) return false;
  //           const isAfterStart = startDate ? bidDate >= startDate : true;
  //           const isSameAsView = viewDate ? bidDate === viewDate : true;
  //           return isAfterStart && isSameAsView;
  //         }
  //       )
  //     ),
  //   closeDate: Yup.date()
  //     .nullable()
  //     .required('Close date is required')
  //     .when('bidDate', (bidDate, schema) =>
  //       bidDate
  //         ? schema.min(bidDate, 'Close date must be after the bid date')
  //         : schema
  //     ),
  // });

  //--------------------------------------------------------
  //commented validations for startdate but to facilitate testing 
  const validationSchema = yup.object({
    description: yup.string().required('Description is required'),
    financialYear: yup.string().required('Financial year is required'),
    startDate: yup.date().nullable().required('Start date is required'),
    viewDate: yup.date().nullable().required('View date is required'),
    bidDate: yup.date().nullable().required('Bid date is required'),
    closeDate: yup.date().nullable().required('Close date is required'),
  });

  const createAuctionPlanFormData = {
    description: '2025/1',
    financialYear: '',
    startDate: '',
    viewDate: '',
    bidDate: '',
    closeDate: '',
    status: 'OPEN',
    year: ''
  };

  function formatDateToLocal(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  }

  const formik = useFormik({
    initialValues: createAuctionPlanFormData,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (data, { setSubmitting }) => {
      console.log('submitting');
      setSubmitting(true);
      try {
        const formattedData = {
          data: {
            description: data.description,
            financialYear: data.financialYear,
            status: data.status,
            startDate: formatDateToLocal(data.startDate),
            viewDate: formatDateToLocal(data.viewDate),
            bidDate: formatDateToLocal(data.bidDate),
            closeDate: formatDateToLocal(data.closeDate),
          }
        };

        let response = await AuctionPlanApis.createAuctionPlan(formattedData);
        if (response.header.response_code === 200) {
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
          navigate(`/auction-management/auction-plans`);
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
              <TextField
                fullWidth
                placeholder="Enter financial year"
                name="financialYear"
                value={formik.values.financialYear}
                onChange={formik.handleChange}
                error={formik.touched.financialYear && Boolean(formik.errors.financialYear)}
                helperText={formik.touched.financialYear && formik.errors.financialYear}
              />
              {/*<Select*/}
              {/*  fullWidth*/}
              {/*  name="financialYear"*/}
              {/*  value={formik.values.financialYear}*/}
              {/*  onChange={formik.handleChange}*/}
              {/*  error={formik.touched.financialYear && Boolean(formik.errors.financialYear)}*/}
              {/*  helperText={formik.touched.financialYear && formik.errors.financialYear}*/}
              {/*>*/}
              {/*  <MenuItem value="">*/}
              {/*    <em>Select Financial Year</em>*/}
              {/*  </MenuItem>*/}
              {/*  {financialYears.map((year) => (*/}
              {/*    <MenuItem key={year} value={year}>*/}
              {/*      {year}*/}
              {/*    </MenuItem>*/}
              {/*  ))}*/}
              {/*</Select>*/}
            </Stack>
          </Grid>
          <Grid item xs={6}></Grid>
          <Grid item xs={2}>
            <Stack spacing={1}>
              <InputLabel htmlFor="startDate">
                <b>Start Date:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Start Date"
                  inputFormat="dd/MM/yyyy"
                  value={formik.values.startDate ? new Date(formik.values.startDate) : null}
                  onChange={(date) => {
                    formik.setFieldValue('startDate', date);
                    formik.setFieldTouched('startDate', true, false);
                  }}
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
          <Grid item xs={2}>
            <Stack spacing={1}>
              <InputLabel htmlFor="viewDate">
                <b>View Date:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="View Date"
                  inputFormat="dd/MM/yyyy"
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

          <Grid item xs={2}>
            <Stack spacing={1}>
              <InputLabel htmlFor="bidDate">
                <b>Bid Date:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Bid Date"
                  inputFormat="dd/MM/yyyy"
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
          <Grid item xs={2}>
            <Stack spacing={1}>
              <InputLabel htmlFor="CloseDate">
                <b>Close Date:</b>
              </InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Close Date"
                  inputFormat="dd/MM/yyyy"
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
          {/*<Grid item xs={2}>*/}
          {/*  <Stack spacing={1}>*/}
          {/*    <InputLabel htmlFor="Year">*/}
          {/*      <b>Year:</b>*/}
          {/*    </InputLabel>*/}
          {/*    <LocalizationProvider dateAdapter={AdapterDateFns}>*/}
          {/*      <DatePicker*/}
          {/*        label="Year"*/}
          {/*        inputFormat="dd/MM/yyyy"*/}
          {/*        value={formik.values.year ? new Date(formik.values.year) : null}*/}
          {/*        name="year"*/}
          {/*        minDate={new Date()}*/}
          {/*        onChange={(date) => formik.setFieldValue('year', date)}*/}
          {/*        error={formik.touched.year && Boolean(formik.errors.year)}*/}
          {/*        helperText={formik.touched.year && formik.errors.year}*/}
          {/*      />*/}
          {/*    </LocalizationProvider>*/}
          {/*  </Stack>*/}
          {/*</Grid>*/}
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
                rows={2}
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={formik.touched.description && formik.errors.description}
              />
            </Stack>
          </Grid>
          <Grid item xs={12}>
            {/*<Stack direction="row" justifyContent="flex-end">*/}
            {/*  <AnimateButton>*/}
            <Button
              variant="contained"
              type="submit"
              disabled={formik.isSubmitting}
              fullWidth>
              {formik.isSubmitting ? 'Submitting...' : 'Create'}
            </Button>
            {/*</AnimateButton>*/}
            {/*</Stack>*/}
          </Grid>
        </Grid>
      </form>
    </MainCard>
  );
}

export default AuctionPlanForm;

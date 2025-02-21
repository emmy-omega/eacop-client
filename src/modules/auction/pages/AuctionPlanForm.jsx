import React from 'react';
import {
  TextField,
  Button,
  Grid,
  Stack,
  InputLabel,
  FormControl,
  MenuItem,
  Select,
  Tooltip,
  FormHelperText,
  Typography
} from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useFormik } from 'formik';
import * as yup from 'yup';
import MainCard from 'components/MainCard';
import { openSnackbar } from 'api/snackbar';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { useNavigate } from 'react-router';

import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import BusinessIcon from '@mui/icons-material/Business';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

// Create a zeroed "today" date object to compare in Yup
const today = new Date();
today.setHours(0, 0, 0, 0);

// Department list: label is for display, code is what we send in the request
const departments = [
  { label: 'Information Technology & Innovation', code: 'ITID' },
  { label: 'Customs', code: 'CUS' },
  { label: 'Corporate Services', code: 'CSD' },
  { label: 'Tax Academy', code: 'TA' },
  { label: 'Domestic Taxes', code: 'DT' },
  { label: 'Strategic & Risk Management', code: 'SRM' },
  { label: 'Internal Audit', code: 'IA' },
  { label: 'Tax Investigations', code: 'TID' },
  { label: 'Legal Services & Board Affairs', code: 'LSBA' },
  { label: 'Commissioner Generals Office', code: 'CGO' }
];

// Yup validation schema
const validationSchema = yup.object({
  description: yup.string().required('Description is required'),
  financialYear: yup.string().required('Financial year is required'),
  startDate: yup
    .date()
    .nullable()
    .required('Start date is required')
    .min(today, 'Start date cannot be in the past'),
  viewDate: yup
    .date()
    .nullable()
    .required('Inspection date is required')
    .min(yup.ref('startDate'), 'Inspection date must be same or after start date'),
  bidDate: yup
    .date()
    .nullable()
    .required('Auction date is required')
    .min(yup.ref('viewDate'), 'Auction date must be same or after inspection date'),
  closeDate: yup
    .date()
    .nullable()
    .required('Close date is required')
    .min(yup.ref('bidDate'), 'Close date must be same or after auction date'),
  departmentCode: yup.string().required('Department is required'),
  tenderFees: yup
    .number()
    .typeError('Please enter a valid number')
    .required('Tender fee is required')
    .positive('Amount must be positive')
});

function AuctionPlanForm() {
  const navigate = useNavigate();

  // Helper to format date to local string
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
    initialValues: {
      description: '',
      financialYear: '',
      startDate: '',
      viewDate: '',
      bidDate: '',
      closeDate: '',
      status: 'OPEN',
      departmentCode: '',
      tenderFees: ''
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (data, { setSubmitting }) => {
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
            // Use departmentCode in the request
            departmentCode: data.departmentCode,
            tenderFees: data.tenderFees
          }
        };

        console.log('Submitting Auction Plan:', JSON.stringify(formattedData, null, 2));
        let response = await AuctionPlanApis.createAuctionPlan(formattedData);

        if (response?.header?.response_code === 200) {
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
          navigate(`/auction-management/running-auction-plan`);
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
      } finally {
        setSubmitting(false);
      }
    }
  });

  return (
    <MainCard sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Create Auction Plan
      </Typography>

      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={2}>
          {/* Left column */}
          <Grid item xs={12} md={4}>
            <Stack spacing={2}>
              {/* Department */}
              <FormControl fullWidth>
                <InputLabel id="department-label">
                  <BusinessIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Department
                </InputLabel>
                <Select
                  labelId="department-label"
                  name="departmentCode"
                  label="Department"
                  value={formik.values.departmentCode}
                  onChange={formik.handleChange}
                  error={formik.touched.departmentCode && Boolean(formik.errors.departmentCode)}
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept.code} value={dept.code}>
                      {dept.label}
                    </MenuItem>
                  ))}
                </Select>
                {formik.touched.departmentCode && formik.errors.departmentCode && (
                  <FormHelperText error>{formik.errors.departmentCode}</FormHelperText>
                )}
              </FormControl>

              {/* Tender Fees */}
              <Stack spacing={1}>
                <InputLabel htmlFor="tenderFees">
                  <AttachMoneyIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Tender Fee
                </InputLabel>
                <Tooltip title="This is the participation fee for this auction">
                  <TextField
                    fullWidth
                    placeholder="Enter tender fee"
                    name="tenderFees"
                    value={formik.values.tenderFees}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.tenderFees && Boolean(formik.errors.tenderFees)}
                    helperText={formik.touched.tenderFees && formik.errors.tenderFees}
                    inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                  />
                </Tooltip>
              </Stack>

              {/* Financial Year */}
              <Stack spacing={1}>
                <InputLabel htmlFor="financialYear">Financial Year</InputLabel>
                <TextField
                  fullWidth
                  placeholder="Enter financial year"
                  name="financialYear"
                  value={formik.values.financialYear}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.financialYear && Boolean(formik.errors.financialYear)}
                  helperText={formik.touched.financialYear && formik.errors.financialYear}
                />
              </Stack>
            </Stack>
          </Grid>

          {/* Right column */}
          <Grid item xs={12} md={8}>
            <Stack spacing={2} sx={{ height: '100%' }}>
              {/* Description */}
              <InputLabel htmlFor="description">Subject of Disposal</InputLabel>
              <TextField
                fullWidth
                id="description"
                name="description"
                placeholder="Enter subject of disposal or Description of the auction"
                type="text"
                multiline
                rows={4}
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={formik.touched.description && formik.errors.description}
                sx={{ flexGrow: 1 }}
              />
            </Stack>
          </Grid>

          {/* Dates Row */}
          <Grid item xs={12}>
            <Grid container spacing={2}>
              {/* Start Date */}
              <Grid item xs={12} sm={6} md={3}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="startDate">
                    <CalendarMonthIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Start Date
                  </InputLabel>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Select"
                      inputFormat="dd/MM/yyyy"
                      minDate={today}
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

              {/* Inspection Date (viewDate) */}
              <Grid item xs={12} sm={6} md={3}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="viewDate">
                    <CalendarMonthIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Inspection Date
                  </InputLabel>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Select"
                      inputFormat="dd/MM/yyyy"
                      // minDate depends on startDate if it's valid, otherwise default to 'today'
                      minDate={
                        formik.values.startDate
                          ? new Date(formik.values.startDate)
                          : today
                      }
                      value={formik.values.viewDate ? new Date(formik.values.viewDate) : null}
                      onChange={(date) => formik.setFieldValue('viewDate', date)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          fullWidth
                          error={formik.touched.viewDate && Boolean(formik.errors.viewDate)}
                          helperText={formik.touched.viewDate && formik.errors.viewDate}
                        />
                      )}
                    />
                  </LocalizationProvider>
                </Stack>
              </Grid>

              {/* Auction Date (bidDate) */}
              <Grid item xs={12} sm={6} md={3}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="bidDate">
                    <CalendarMonthIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Auction Date
                  </InputLabel>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Select"
                      inputFormat="dd/MM/yyyy"
                      // minDate depends on viewDate if it's valid, otherwise default to 'today'
                      minDate={
                        formik.values.viewDate
                          ? new Date(formik.values.viewDate)
                          : today
                      }
                      value={formik.values.bidDate ? new Date(formik.values.bidDate) : null}
                      onChange={(date) => formik.setFieldValue('bidDate', date)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          fullWidth
                          error={formik.touched.bidDate && Boolean(formik.errors.bidDate)}
                          helperText={formik.touched.bidDate && formik.errors.bidDate}
                        />
                      )}
                    />
                  </LocalizationProvider>
                </Stack>
              </Grid>

              {/* Close Date */}
              <Grid item xs={12} sm={6} md={3}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="closeDate">
                    <CalendarMonthIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Close Date
                  </InputLabel>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Select"
                      inputFormat="dd/MM/yyyy"
                      // minDate depends on bidDate if it's valid, otherwise default to 'today'
                      minDate={
                        formik.values.bidDate
                          ? new Date(formik.values.bidDate)
                          : today
                      }
                      value={formik.values.closeDate ? new Date(formik.values.closeDate) : null}
                      onChange={(date) => formik.setFieldValue('closeDate', date)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          fullWidth
                          error={formik.touched.closeDate && Boolean(formik.errors.closeDate)}
                          helperText={formik.touched.closeDate && formik.errors.closeDate}
                        />
                      )}
                    />
                  </LocalizationProvider>
                </Stack>
              </Grid>
            </Grid>
          </Grid>

          {/* Submit Button */}
          <Grid item xs={12}>
            <Button variant="contained" type="submit" disabled={formik.isSubmitting} fullWidth sx={{ mt: 2 }}>
              {formik.isSubmitting ? 'Submitting...' : 'Create'}
            </Button>
          </Grid>
        </Grid>
      </form>
    </MainCard>
  );
}

export default AuctionPlanForm;

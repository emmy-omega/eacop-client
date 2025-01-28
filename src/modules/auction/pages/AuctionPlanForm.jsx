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
  Typography,
  IconButton
} from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useFormik } from 'formik';
import * as yup from 'yup';
import MainCard from 'components/MainCard';
import { openSnackbar } from 'api/snackbar';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { useNavigate } from 'react-router';

// ICONS (optional)
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import BusinessIcon from '@mui/icons-material/Business';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

function AuctionPlanForm() {
  const navigate = useNavigate();

  // --- Validation schema ---
  const validationSchema = yup.object({
    description: yup.string().required('Description is required'),
    financialYear: yup.string().required('Financial year is required'),
    startDate: yup.date().nullable().required('Start date is required'),
    viewDate: yup.date().nullable().required('View date is required'),
    bidDate: yup.date().nullable().required('Bid date is required'),
    closeDate: yup.date().nullable().required('Close date is required'),
    department: yup.string().required('Department is required'),
    tenderFees: yup
      .number()
      .typeError('Please enter a valid number')
      .required('Tender fee is required')
      .positive('Amount must be positive')
  });

  // --- Initial form values ---
  const createAuctionPlanFormData = {
    description: '',
    financialYear: '',
    startDate: '',
    viewDate: '',
    bidDate: '',
    closeDate: '',
    status: 'OPEN',
    year: '',
    department: '',
    tenderFees: ''
  };

  // --- Function to format date to local date/time string for the API ---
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

  // --- Formik setup ---
  const formik = useFormik({
    initialValues: createAuctionPlanFormData,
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
            department: data.department,
            tenderFees: data.tenderFees
          }
        };
        const jsonString = JSON.stringify(formattedData, null, 2);
        console.log(jsonString);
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

          {/* Left Column: Department, Tender Fee, Financial Year */}
          <Grid item xs={12} md={4}>
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel id="department-label">
                  <BusinessIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Department
                </InputLabel>
                <Select
                  labelId="department-label"
                  name="department"
                  label="Department"
                  value={formik.values.department}
                  onChange={formik.handleChange}
                  error={formik.touched.department && Boolean(formik.errors.department)}
                >
                  <MenuItem value="IT">IT</MenuItem>
                  <MenuItem value="CCS">CCS</MenuItem>
                  <MenuItem value="CGO">CGO</MenuItem>
                  <MenuItem value="DT">DT</MenuItem>
                  <MenuItem value="EOO">EOO</MenuItem>
                  <MenuItem value="CD">CD</MenuItem>
                </Select>
                {formik.touched.department && formik.errors.department && (
                  <FormHelperText error>{formik.errors.department}</FormHelperText>
                )}
              </FormControl>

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

              <Stack spacing={1}>
                <InputLabel htmlFor="financialYear">
                  Financial Year
                </InputLabel>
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

          {/* Right Column: Description */}
          <Grid item xs={12} md={8}>
            <Stack spacing={2} sx={{ height: '100%' }}>
              <InputLabel htmlFor="description">
                Auction Description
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
                sx={{ flexGrow: 1 }}
              />
            </Stack>
          </Grid>

          {/* Row for date pickers */}
          <Grid item xs={12}>
            <Grid container spacing={2}>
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
                      value={formik.values.viewDate ? new Date(formik.values.viewDate) : null}
                      name="viewDate"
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
                      value={formik.values.bidDate ? new Date(formik.values.bidDate) : null}
                      name="bidDate"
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
                      value={formik.values.closeDate ? new Date(formik.values.closeDate) : null}
                      name="closeDate"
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
            <Button
              variant="contained"
              type="submit"
              disabled={formik.isSubmitting}
              fullWidth
              sx={{ mt: 2 }}
            >
              {formik.isSubmitting ? 'Submitting...' : 'Create'}
            </Button>
          </Grid>
        </Grid>
      </form>
    </MainCard>
  );
}

export default AuctionPlanForm;

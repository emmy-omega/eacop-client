import React from 'react';
import {
  TextField,
  Button,
  Grid,
  Stack,
  InputLabel,
  FormControl,
  MenuItem,
  Tooltip,
  Select,
  FormHelperText,
  Typography,
  Paper,
  Box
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

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

const today = new Date();
today.setHours(0, 0, 0, 0);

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

const validationSchema = yup.object({
  description: yup.string().required('Description is required'),
  financialYear: yup
    .string()
    .required('Financial year is required')
    .matches(
      /^(0[1-9]|1[0-2])\/\d{4}-(0[1-9]|1[0-2])\/\d{4}$/,
      'Financial year must be in the format MM/YYYY-MM/YYYY (e.g. 05/2023-06/2024)'
    )
    .test(
      'first-year',
      'The first year must be the current year, a future year, or at most one year in the past',
      function (value) {
        if (!value) return true;
        const [startMonthYear] = value.split('-');
        const parts = startMonthYear.split('/');
        if (parts.length !== 2) return false;
        const startYear = parts[1];
        const currentYear = new Date().getFullYear();
        return parseInt(startYear, 10) >= currentYear - 1;
      }
    )
    .test(
      'second-year',
      'The second year must not be less than the first year',
      function (value) {
        if (!value) return true;
        const [startMonthYear, endMonthYear] = value.split('-');
        const startParts = startMonthYear.split('/');
        const endParts = endMonthYear.split('/');
        if (startParts.length !== 2 || endParts.length !== 2) return false;
        const startYear = startParts[1];
        const endYear = endParts[1];
        return parseInt(endYear, 10) >= parseInt(startYear, 10);
      }
    ),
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
    .string()
    .required('Tender fees/ Participation Fees for an auction plan are required to be configured')
});

function AuctionPlanForm() {
  const navigate = useNavigate();

  // Function to format date to ISO-like string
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
      tenderFees: '',
      departmentCode: ''
    },
    validationSchema,
    validateOnBlur: true,
    validateOnChange: true,
    enableReinitialize: true,
    onSubmit: async (data, { setSubmitting }) => {
      setSubmitting(true);

      // Get department label from selected code
      const selectedDepartment = departments.find((dept) => dept.code === data.departmentCode);

      // Derive year from startDate (as string)
      const year = data.startDate ? new Date(data.startDate).getFullYear().toString() : '';

      const submitBody = {
        data: {
          year: year,
          startDate: formatDateToLocal(data.startDate),
          viewDate: formatDateToLocal(data.viewDate),
          bidDate: formatDateToLocal(data.bidDate),
          closeDate: formatDateToLocal(data.closeDate),
          description: data.description,
          departmentCode: data.departmentCode,
          department: selectedDepartment ? selectedDepartment.label : '',
          tenderFees: data.tenderFees,
          financialYear: data.financialYear
        }
      };

      console.log('Submitting Auction Plan:', JSON.stringify(submitBody, null, 2));
      try {
        let response = await AuctionPlanApis.createAuctionPlan(submitBody);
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
          // Redirect to the running auction plan page and pass plan details
          navigate('/auction-management/running-auction-plan', { state: { plan: response.data } });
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

  // Custom onChange for description field to enforce character limit
  const handleDescriptionChange = (event) => {
    const newValue = event.target.value;
    if (newValue.length > 200) {
      // When trying to input beyond 200 characters, show snackbar and do not update the value.
      openSnackbar({
        open: true,
        message: 'u have put maximum characters',
        variant: 'alert',
        alert: { severity: 'warning' }
      });
      return;
    }
    formik.handleChange(event);
  };

  return (
    <>
      <br />
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },
          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            <CalendarMonthIcon sx={{ mr: 1, color: 'primary.main' }} />
            Create Auction Plan
          </Typography>
          <Typography variant="subtitle1" sx={{ mt: 1 }}>
            Fill in the details below to create a new auction plan. Fields include tooltips for additional guidance.
          </Typography>
        </Box>
        <Box
          sx={{
            width: '5%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="70" />
        </Box>
      </Paper>
      <Box
        sx={{
          p: { xs: 2, md: 3 },
          backgroundColor: '#f5f5f5',
          borderRadius: 0,
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: '5px',
            backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)'
          }
        }}
      >
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Stack spacing={2}>
                <Tooltip title="Select the department responsible for the auction plan">
                  <FormControl fullWidth>
                    <InputLabel id="department-label" sx={{ fontWeight: 'bold' }}>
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
                </Tooltip>

                <Tooltip title="Enter the participation fee for the auction. This will be the amount Bidders will be required to pay in order to participate in the auction (must be a positive number)">
                  <Stack spacing={1}>
                    <InputLabel htmlFor="tenderFees" sx={{ fontWeight: 'bold' }}>
                      Tender Fee
                    </InputLabel>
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
                  </Stack>
                </Tooltip>

                <Tooltip title="Enter the financial year in the format MM/YYYY-MM/YYYY. For example: 05/2023-06/2024">
                  <Stack spacing={1}>
                    <InputLabel htmlFor="financialYear" sx={{ fontWeight: 'bold' }}>
                      Financial Year
                    </InputLabel>
                    <TextField
                      fullWidth
                      placeholder="MM/YYYY-MM/YYYY"
                      name="financialYear"
                      value={formik.values.financialYear}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      onFocus={() => formik.setFieldTouched('financialYear', true)}
                      error={formik.touched.financialYear && Boolean(formik.errors.financialYear)}
                      helperText={formik.touched.financialYear && formik.errors.financialYear}
                    />
                  </Stack>
                </Tooltip>
              </Stack>
            </Grid>

            <Grid item xs={12} md={8}>
              <Tooltip title="Enter a detailed description of the auction's subject or assets being disposed">
                <Stack spacing={2} sx={{ height: '100%' }}>
                  <InputLabel htmlFor="description" sx={{ fontWeight: 'bold' }}>
                    Subject of Disposal
                  </InputLabel>
                  <TextField
                    fullWidth
                    id="description"
                    name="description"
                    placeholder="Enter subject of disposal or Description of the auction"
                    type="text"
                    multiline
                    rows={4}
                    value={formik.values.description}
                    onChange={handleDescriptionChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.description && Boolean(formik.errors.description)}
                    helperText={
                      <>
                        {formik.touched.description && formik.errors.description ? formik.errors.description : ''}
                        <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'rgba(0, 0, 0, 0.6)' }}>
                          {formik.values.description ? formik.values.description.length : 0}/200
                        </div>
                      </>
                    }
                    sx={{ flexGrow: 1 }}
                  />
                </Stack>
              </Tooltip>
            </Grid>

            <Grid item xs={12}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Tooltip title="Select the start date for the auction plan (must be today or a future date)">
                    <Stack spacing={1}>
                      <InputLabel htmlFor="startDate" sx={{ fontWeight: 'bold' }}>
                        <CalendarMonthIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'primary.main' }} />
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
                            formik.setFieldValue('viewDate', null);
                            formik.setFieldValue('bidDate', null);
                            formik.setFieldValue('closeDate', null);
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
                  </Tooltip>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Tooltip title="Select the inspection date. It should be the same or after the start date">
                    <Stack spacing={1}>
                      <InputLabel htmlFor="viewDate" sx={{ fontWeight: 'bold' }}>
                        <CalendarMonthIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'secondary.main' }} />
                        Inspection Date
                      </InputLabel>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DatePicker
                          label="Select"
                          inputFormat="dd/MM/yyyy"
                          minDate={formik.values.startDate ? new Date(formik.values.startDate) : today}
                          value={formik.values.viewDate ? new Date(formik.values.viewDate) : null}
                          onChange={(date) => {
                            formik.setFieldValue('viewDate', date);
                            formik.setFieldValue('bidDate', null);
                            formik.setFieldValue('closeDate', null);
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              error={formik.touched.viewDate && Boolean(formik.errors.viewDate)}
                              helperText={formik.touched.viewDate && formik.errors.viewDate}
                            />
                          )}
                          disabled={!formik.values.startDate}
                        />
                      </LocalizationProvider>
                    </Stack>
                  </Tooltip>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Tooltip title="Select the auction date. It should be the same or after the inspection date">
                    <Stack spacing={1}>
                      <InputLabel htmlFor="bidDate" sx={{ fontWeight: 'bold' }}>
                        <CalendarMonthIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'success.main' }} />
                        Auction Date
                      </InputLabel>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DatePicker
                          label="Select"
                          inputFormat="dd/MM/yyyy"
                          minDate={formik.values.viewDate ? new Date(formik.values.viewDate) : today}
                          value={formik.values.bidDate ? new Date(formik.values.bidDate) : null}
                          onChange={(date) => {
                            formik.setFieldValue('bidDate', date);
                            formik.setFieldValue('closeDate', null);
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              error={formik.touched.bidDate && Boolean(formik.errors.bidDate)}
                              helperText={formik.touched.bidDate && formik.errors.bidDate}
                            />
                          )}
                          disabled={!formik.values.viewDate}
                        />
                      </LocalizationProvider>
                    </Stack>
                  </Tooltip>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Tooltip title="Select the close date. It should be the same or after the auction date">
                    <Stack spacing={1}>
                      <InputLabel htmlFor="closeDate" sx={{ fontWeight: 'bold' }}>
                        <CalendarMonthIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'error.main' }} />
                        Close Date
                      </InputLabel>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DatePicker
                          label="Select"
                          inputFormat="dd/MM/yyyy"
                          minDate={formik.values.bidDate ? new Date(formik.values.bidDate) : today}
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
                          disabled={!formik.values.bidDate}
                        />
                      </LocalizationProvider>
                    </Stack>
                  </Tooltip>
                </Grid>
              </Grid>
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="contained"
                type="submit"
                disabled={formik.isSubmitting}
                fullWidth
                sx={{ mt: 2 }}
                onClick={() =>
                  formik.setTouched({
                    description: true,
                    financialYear: true,
                    startDate: true,
                    tenderFees: true,
                    viewDate: true,
                    bidDate: true,
                    closeDate: true,
                    departmentCode: true
                  })
                }
              >
                {formik.isSubmitting ? 'Submitting...' : 'Create'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Box>
    </>
  );
}

export default AuctionPlanForm;

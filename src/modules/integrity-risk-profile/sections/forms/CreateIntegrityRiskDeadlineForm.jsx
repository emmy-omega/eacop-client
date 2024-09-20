import React, { useState, useEffect } from 'react';
// material-ui
import TextField from '@mui/material/TextField';
import {
  Grid,
  Stack,
  Typography,
  FormControl,
  InputLabel,
  Select,
  OutlinedInput,
  MenuItem,
  ListItemText,
  Button,
  FormHelperText
} from '@mui/material';
import AnimateButton from 'components/@extended/AnimateButton';
import { openSnackbar } from 'api/snackbar';
// formik and yup for form handling and validation
import { useFormik } from 'formik';
import * as yup from 'yup';

import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import SuccessMessageModal from '../modals/SuccessMessageModal';
import FailMessageModal from '../modals/FailMessageModal';
import MainCard from 'components/MainCard';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

const validationSchema = yup.object({
  submissionYear: yup.string().required('Submission year is required'),
  deadLineDate: yup.date().required('Deadline date is required'),
  startDate: yup.date().required('Start date is required'),
  staffRankId: yup.string().required('Rank is required')
});

export default function CreateIntegrityRiskDeadlineForm() {
  const [staffRanks, setStaffRanks] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [rank, setRank] = useState('');

  const parseDateWithTimezone = (dateStr) => {
    // Convert the date string into a Date object
    const date = new Date(dateStr);

    // Adjust the time so it stays in the local timezone
    const offset = date.getTimezoneOffset() * 60000; // Convert minutes to milliseconds
    const localDate = new Date(date.getTime() - offset); // Adjust time to stay in local timezone

    // Return the ISO format (with local time)
    return localDate.toISOString().slice(0, 19); // Slice to remove milliseconds and "Z"
  };

  const handleShowSuccessModal = () => {
    setShowSuccessModal(true);
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
  };

  const handleShowFailModal = () => {
    setShowFailModal(true);
  };

  const handleCloseFailModal = () => {
    setShowFailModal(false);
  };

  //fetch Staff Ranks
  useEffect(() => {
    let data = { isDeleted: false, fieldName: 'StaffRank', pageSize: 100 };
    IntegrityRiskProfileApis.fetchMenuItems(data).then((result) => {
      setStaffRanks(result);
    });
  }, []);

  const formik = useFormik({
    initialValues: {
      submissionYear: '2024',
      startDate: '',
      deadLineDate: '',
      staffRankId: ''
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setIsSubmitting(true);
        let formData = { ...values };
        formData.deadLineDate = parseDateWithTimezone(values.deadLineDate);
        formData.startDate = parseDateWithTimezone(values.startDate);
        IntegrityRiskProfileApis.createIntegrityRiskDeadLine(formData)
          .then((result) => {
            handleShowSuccessModal();
            setIsSubmitting(false);
            setRank(result.staffRank);
            window.location.reload();
          })
          .catch((error) => {
            console.log(error);
            setIsSubmitting(false);
            handleShowFailModal();
            setErrorMessage(error);
          });
      } catch (error) {
        setIsSubmitting(false);
      }
    }
  });

  const { errors, touched, getFieldProps, setFieldValue } = formik;

  return (
    <>
      <MainCard title="Integrity Risk Submission Deadline Form">
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            {/* Submission Year */}
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="submissionYear">Submission Year</InputLabel>
                <Select
                  fullWidth
                  id="submissionYear"
                  name="submissionYear"
                  value={formik.values.submissionYear}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.submissionYear && Boolean(formik.errors.submissionYear)}
                >
                  <MenuItem value="2024">2024</MenuItem>
                </Select>
                {touched.submissionYear && errors.submissionYear && <FormHelperText error>{errors.submissionYear}</FormHelperText>}
              </Stack>
            </Grid>

            {/* Start Date with Time Picker */}
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="startDate">Start Date & Time</InputLabel>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DateTimePicker
                    ampm={false}
                    renderInput={(props) => <TextField {...props} fullWidth />}
                    value={formik.values.startDate}
                    format="yyyy/MM/dd HH:mm" // Custom format
                    mask="____/__/__ __:__" // Input mask
                    onChange={(newValue) => setFieldValue('startDate', newValue)}
                    error={formik.touched.startDate && Boolean(formik.errors.startDate)}
                  />
                </LocalizationProvider>
              </Stack>
              {touched.startDate && errors.startDate && <FormHelperText error>{errors.startDate}</FormHelperText>}
            </Grid>

            {/* Deadline Date with Time Picker */}
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="deadLineDate">End Date & Time</InputLabel>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DateTimePicker
                    ampm={false}
                    renderInput={(props) => <TextField {...props} fullWidth />}
                    value={formik.values.deadLineDate}
                    format="yyyy/MM/dd HH:mm" // Custom format
                    mask="____/__/__ __:__" // Input mask
                    onChange={(newValue) => setFieldValue('deadLineDate', newValue)}
                    error={formik.touched.deadLineDate && Boolean(formik.errors.deadLineDate)}
                  />
                </LocalizationProvider>
              </Stack>
              {touched.deadLineDate && errors.deadLineDate && <FormHelperText error>{errors.deadLineDate}</FormHelperText>}
            </Grid>

            {/* Rank */}
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel sx={{ textAlign: 'left' }}>Select Your Rank:</InputLabel>
                <FormControl fullWidth>
                  <Select
                    id="staffRankId-select"
                    displayEmpty
                    size="small"
                    {...getFieldProps('staffRankId')}
                    onChange={(event) => setFieldValue('staffRankId', event.target.value)}
                    input={<OutlinedInput id="select-staffRankId" placeholder="Select Rank" />}
                    renderValue={(selected) => {
                      if (!selected) return <Typography variant="subtitle1">Select Rank</Typography>;
                      const selectedRank = staffRanks.find((item) => item.id === selected);
                      return <Typography variant="subtitle2">{selectedRank ? selectedRank.fieldValue : ''}</Typography>;
                    }}
                  >
                    {staffRanks?.map((column) => (
                      <MenuItem key={column.id} value={column.id}>
                        <ListItemText primary={column.fieldValue} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {touched.staffRankId && errors.staffRankId && <FormHelperText error>{errors.staffRankId}</FormHelperText>}
              </Stack>
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12}>
              <Stack direction="row" justifyContent="flex-end">
                <AnimateButton>
                  <Button variant="contained" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit'}
                  </Button>
                </AnimateButton>
              </Stack>
            </Grid>
          </Grid>
        </form>
      </MainCard>

      {showSuccessModal && (
        <SuccessMessageModal
          open={showSuccessModal}
          handleClose={handleCloseModal}
          message={`${rank}'s submission deadline has been set successfully`}
          btnLabel="Ok"
        />
      )}
      {showFailModal && (
        <FailMessageModal open={showFailModal} handleClose={handleCloseFailModal} message={errorMessage} btnLabel="Close" />
      )}
    </>
  );
}

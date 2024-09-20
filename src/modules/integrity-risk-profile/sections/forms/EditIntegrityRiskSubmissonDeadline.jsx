// material-ui
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';

// project imports
import MainCard from 'components/MainCard';
import { FormHelperText, Typography } from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// ==============================|| Edit Integrity Submission deadline form - INSTANT FEEDBACK FORMIK ||============================== //

export default function EditIntegrityRiskSubmissionDeadlineForm({ formik, deadlineDetails }) {
  return (
    <MainCard title="Integrity Risk Submission Deadline Edit Form">
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          {/* Functional Area */}
          {/* Start Date with Time Picker */}
          {/* Start Date with Time Picker */}

          <Grid item xs={12}>
            <Stack spacing={2} direction="row" alignItems="center">
              {/* StaffRank Label */}
              <Typography variant="h6" color="primary" fontWeight="bold">
                Staff Rank:
              </Typography>

              {/* StaffRank Value */}
              <Typography variant="h5" color="secondary" fontWeight="medium">
                {deadlineDetails.staffRank}
              </Typography>
            </Stack>
          </Grid>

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
                  onChange={(newValue) => formik.setFieldValue('startDate', newValue)}
                  error={formik.touched.startDate && Boolean(formik.errors.startDate)}
                />
              </LocalizationProvider>
            </Stack>
            {formik.touched.startDate && formik.errors.startDate && <FormHelperText error>{formik.errors.startDate}</FormHelperText>}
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
                  onChange={(newValue) => formik.setFieldValue('deadLineDate', newValue)}
                  error={formik.touched.deadLineDate && Boolean(formik.errors.deadLineDate)}
                />
              </LocalizationProvider>
            </Stack>
            {formik.touched.deadLineDate && formik.errors.deadLineDate && (
              <FormHelperText error>{formik.errors.deadLineDate}</FormHelperText>
            )}
          </Grid>
        </Grid>
      </form>
    </MainCard>
  );
}

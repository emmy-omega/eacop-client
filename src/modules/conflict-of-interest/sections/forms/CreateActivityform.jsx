// material-ui
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import { openSnackbar } from 'api/snackbar';

// third-party
import { useFormik } from 'formik';
import * as yup from 'yup';

/**
 * 'Enter your email'
 * yup.string Expected 0 arguments, but got 1 */
const validationSchema = yup.object({
  //CoiReferenceNo: yup.string().required('COI Reference Number is required'),
  CoiActivityName: yup.string().required('Activity Name is required'),
  CoiActivityReferenceNo: yup.string().required('Activity Reference Number is required'),
  personInvolved: yup.string().required('Person/Company involved is required'),
  CoiActivityDescription: yup.string().required('Activity Description is required'),
  CoiActivityDate: yup.date().required('Activity Date is required')
});

// ==============================|| CREATE COI ACTIVITY FORM - INSTANT FEEDBACK FORMIK ||============================== //

export default function CreateActivityForm() {
  const formik = useFormik({
    initialValues: {
      CoiReferenceNo: '',
      CoiActivityName: '',
      CoiActivityReferenceNo: '',
      personInvolved: '',
      CoiActivityDescription: '',
      CoiActivityDate: ''
    },
    validationSchema,
    onSubmit: () => {
      openSnackbar({
        open: true,
        message: 'COI Activity - Creation Success',
        variant: 'alert',

        alert: {
          color: 'success'
        }
      });
    }
  });

  return (
    <MainCard title="Create COI Activity Form">
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          {/* COI Reference No. */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="CoiReferenceNo">COI Reference No.</InputLabel>
              <TextField
                fullWidth
                id="CoiReferenceNo"
                name="CoiReferenceNo"
                placeholder="COI/0009/24/01"
                disabled
                type="text"
                value={formik.values.CoiReferenceNo}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.CoiReferenceNo && Boolean(formik.errors.CoiReferenceNo)}
                helperText={formik.touched.CoiReferenceNo && formik.errors.CoiReferenceNo}
              />
            </Stack>
          </Grid>
          {/* COI Activity name */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="CoiActivityName">Activity Name</InputLabel>
              <TextField
                fullWidth
                id="CoiActivityName"
                name="CoiActivityName"
                placeholder="Enter Activity Name"
                type="text"
                value={formik.values.CoiActivityName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.CoiActivityName && Boolean(formik.errors.CoiActivityName)}
                helperText={formik.touched.CoiActivityName && formik.errors.CoiActivityName}
              />
            </Stack>
          </Grid>
          {/* Activity Reference No. */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="CoiActivityReferenceNo">Activity Reference No.</InputLabel>
              <TextField
                fullWidth
                id="CoiActivityReferenceNo"
                name="CoiActivityReferenceNo"
                placeholder="Enter Activity Reference Number"
                type="text"
                value={formik.values.CoiActivityReferenceNo}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.CoiActivityReferenceNo && Boolean(formik.errors.CoiActivityReferenceNo)}
                helperText={formik.touched.CoiActivityReferenceNo && formik.errors.CoiActivityReferenceNo}
              />
            </Stack>
          </Grid>
          {/* Person / Company Involved */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="personInvolved">Person / Company Involved</InputLabel>
              <TextField
                fullWidth
                id="personInvolved"
                name="personInvolved"
                placeholder="Enter Person/Company Involved"
                type="text"
                value={formik.values.personInvolved}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.personInvolved && Boolean(formik.errors.personInvolved)}
                helperText={formik.touched.personInvolved && formik.errors.personInvolved}
              />
            </Stack>
          </Grid>
          {/* COI Activity Description */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="CoiActivityDescription">Brief Description</InputLabel>
              <TextField
                fullWidth
                id="CoiActivityDescription"
                name="CoiActivityDescription"
                placeholder="Enter Activity Description"
                type="text"
                multiline
                rows={4}
                value={formik.values.CoiActivityDescription}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.CoiActivityDescription && Boolean(formik.errors.CoiActivityDescription)}
                helperText={formik.touched.CoiActivityDescription && formik.errors.CoiActivityDescription}
              />
            </Stack>
          </Grid>
          {/* COI Activity Description */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="CoiActivityDate">Activity Date</InputLabel>
              <TextField
                id="CoiActivityDate"
                name="CoiActivityDate"
                placeholder="COI Activity Date"
                type="date"
                defaultValue="2024-01-01"
                // sx={{ width: 220 }}
                InputLabelProps={{
                  shrink: true
                }}
                value={formik.values.CoiActivityDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.CoiActivityDate && Boolean(formik.errors.CoiActivityDate)}
                helperText={formik.touched.CoiActivityDate && formik.errors.CoiActivityDate}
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
    </MainCard>
  );
}

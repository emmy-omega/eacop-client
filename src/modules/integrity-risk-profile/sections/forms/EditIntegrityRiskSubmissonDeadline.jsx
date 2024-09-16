// material-ui
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';

// project imports
import MainCard from 'components/MainCard';

// ==============================|| Edit Integrity Submission deadline form - INSTANT FEEDBACK FORMIK ||============================== //

export default function EditIntegrityRiskSubmissionDeadlineForm({ formik }) {
  return (
    <MainCard title="Integrity Risk Submission Deadline Edit Form">
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          {/* Functional Area */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="deadLineDate">Submission Deadline</InputLabel>
              <TextField
                fullWidth
                id="deadLineDate"
                name="deadLineDate"
                placeholder="Enter Functional Area"
                type="text"
                value={formik.values.deadLineDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.deadLineDate && Boolean(formik.errors.deadLineDate)}
                helperText={formik.touched.deadLineDate && formik.errors.deadLineDate}
              />
            </Stack>
          </Grid>
        </Grid>
      </form>
    </MainCard>
  );
}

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
  functionalArea: yup.string().required('Functional Area is required'),
  identificationDate: yup.date().required('Date is required'),
  integrityRisk: yup.string().required('Integrity Risk is required'),
  riskDescription: yup.string().required('Description is required'),
  rootCause: yup.string().required('Root Cause is required'),
  proposedMitigation: yup.string().required('Proposed Mitigation Strategy is required')
});

// ==============================|| CREATE COI ACTIVITY FORM - INSTANT FEEDBACK FORMIK ||============================== //

export default function IntegrityRiskIdentificationForm() {
  const formik = useFormik({
    initialValues: {
      functionalArea: '',
      identificationDate: '',
      integrityRisk: '',
      riskDescription: '',
      rootCause: '',
      proposedMitigation: ''
    },
    validationSchema,
    onSubmit: () => {
      openSnackbar({
        open: true,
        message: 'Integrity Risk Identified - Success',
        variant: 'alert',

        alert: {
          color: 'success'
        }
      });
    }
  });

  return (
    <MainCard title="Integrity Risk Identification Form">
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          {/* Functional Area */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="functionalArea">Functional Area</InputLabel>
              <TextField
                fullWidth
                id="functionalArea"
                name="functionalArea"
                placeholder="Enter Functional Area"
                type="text"
                value={formik.values.functionalArea}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.functionalArea && Boolean(formik.errors.functionalArea)}
                helperText={formik.touched.functionalArea && formik.errors.functionalArea}
              />
            </Stack>
          </Grid>
          {/* Identification Date */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="identificationDate">Identification Date</InputLabel>
              <TextField
                id="identificationDate"
                name="identificationDate"
                placeholder="Identification Date"
                type="date"
                defaultValue="2024-01-01"
                // sx={{ width: 220 }}
                InputLabelProps={{
                  shrink: true
                }}
                value={formik.values.identificationDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.identificationDate && Boolean(formik.errors.identificationDate)}
                helperText={formik.touched.identificationDate && formik.errors.identificationDate}
              />
            </Stack>
          </Grid>
          {/* Integrity Risk */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="integrityRisk">Integrity Risk</InputLabel>
              <TextField
                fullWidth
                id="integrityRisk"
                name="integrityRisk"
                placeholder="Identified Risk"
                type="text"
                multiline
                rows={2}
                value={formik.values.integrityRisk}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.integrityRisk && Boolean(formik.errors.integrityRisk)}
                helperText={formik.touched.integrityRisk && formik.errors.integrityRisk}
              />
            </Stack>
          </Grid>
          {/* Risk Description */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="riskDescription">Brief Description</InputLabel>
              <TextField
                fullWidth
                id="riskDescription"
                name="riskDescription"
                placeholder="Enter Risk Description"
                type="text"
                multiline
                rows={4}
                value={formik.values.riskDescription}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.riskDescription && Boolean(formik.errors.riskDescription)}
                helperText={formik.touched.riskDescription && formik.errors.riskDescription}
              />
            </Stack>
          </Grid>
          {/* Root Cause */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="rootCause">Root Cause</InputLabel>
              <TextField
                fullWidth
                id="rootCause"
                name="rootCause"
                placeholder="Root Cause"
                type="text"
                multiline
                rows={2}
                value={formik.values.rootCause}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.rootCause && Boolean(formik.errors.rootCause)}
                helperText={formik.touched.rootCause && formik.errors.rootCause}
              />
            </Stack>
          </Grid>
          {/* Proposed Mitigation */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="proposedMitigation">Proposed Mitigation Strategy</InputLabel>
              <TextField
                fullWidth
                id="proposedMitigation"
                name="proposedMitigation"
                placeholder="Proposed Mitigation Strategy"
                type="text"
                multiline
                rows={2}
                value={formik.values.proposedMitigation}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.proposedMitigation && Boolean(formik.errors.proposedMitigation)}
                helperText={formik.touched.proposedMitigation && formik.errors.proposedMitigation}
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

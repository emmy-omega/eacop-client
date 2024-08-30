// material-ui
import { CardContent } from '@mui/material';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CardActions from '@mui/material/CardActions';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
//project-imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
// third-party
import { useFormik } from 'formik';
import * as yup from 'yup';

function UpdateActivityForm() {
  const validationSchema = yup.object({
    coiRefNumber: yup.string().required('Conflict of Interest Reference Number is required'),
    activityName: yup.string().required('Activity Name is required'),
    activityRefNumber: yup.string().required('Activity Reference Number is required'),
    personInvolved: yup.string().required('Add a Person involved'),
    description: yup.string().required('Activity Description is required')
  });

  const formik = useFormik({
    initialValues: {
      coiRefNumber: '',
      activityName: '',
      activityRefNumber: '',
      personInvolved: '',
      description: ''
    },
    validationSchema,
    onSubmit: () => {
      openSnackbar({
        open: true,
        message: 'Submit Success',
        variant: 'alert',

        alert: {
          color: 'success'
        }
      });
    }
  });
  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <MainCard content={false} sx={{ overflow: 'visible' }}>
          <CardActions
            sx={{
              position: 'sticky',
              top: 60,
              bgcolor: 'background.default',
              zIndex: 1,
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Stack direction="row" alignItems="left" justifyContent="space-between" sx={{ width: 1 }}>
              <Typography variant="h5" sx={{ m: 0, pl: 1.5 }}>
                Update Conflict of Interest Activity
              </Typography>
            </Stack>
          </CardActions>
          <CardContent>
            <form onSubmit={formik.handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={1}>
                    <InputLabel required>Conflict of Interest Reference Number</InputLabel>
                    <TextField
                      id="coiRefNumber"
                      name="coiRefNumber"
                      placeholder="COI-27-of-2024"
                      value={formik.values.coiRefNumber}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.coiRefNumber && Boolean(formik.errors.coiRefNumber)}
                      helperText={formik.touched.coiRefNumber && formik.errors.coiRefNumber}
                      fullWidth
                      autoComplete="coi Ref Number"
                    />
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={1}>
                    <InputLabel required>Activity Reference Number</InputLabel>
                    <TextField
                      id="activityRefNumber"
                      name="activityRefNumber"
                      placeholder="Interview-27-of-2024"
                      value={formik.values.activityRefNumber}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.activityRefNumber && Boolean(formik.errors.activityRefNumber)}
                      helperText={formik.touched.activityRefNumber && formik.errors.activityRefNumber}
                      fullWidth
                      autoComplete="activity Ref Number"
                    />
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={1}>
                    <InputLabel required>Activity Name</InputLabel>
                    <TextField
                      id="activityName"
                      name="activityName"
                      placeholder="Validation..."
                      value={formik.values.activityName}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.activityName && Boolean(formik.errors.activityName)}
                      helperText={formik.touched.activityName && formik.errors.activityName}
                      fullWidth
                      autoComplete="activity Name"
                    />
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={1}>
                    <InputLabel required>Taxpayer/Person or Company Involved</InputLabel>
                    <TextField
                      id="personInvolved"
                      name="personInvolved"
                      placeholder="Wamoto The...."
                      value={formik.values.personInvolved}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.personInvolved && Boolean(formik.errors.personInvolved)}
                      helperText={formik.touched.personInvolved && formik.errors.personInvolved}
                      fullWidth
                      autoComplete="person Involved"
                    />
                  </Stack>
                </Grid>
                <Grid item xs={12}>
                  <Stack spacing={1}>
                    <InputLabel required>Description</InputLabel>
                    <TextField
                      id="description"
                      name="description"
                      placeholder="We are seated here today...."
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.description && Boolean(formik.errors.description)}
                      helperText={formik.touched.description && formik.errors.description}
                      fullWidth
                      autoComplete="description"
                      multiline
                      rows={4}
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
          </CardContent>
        </MainCard>
      </Grid>
    </Grid>
  );
}

export default UpdateActivityForm;

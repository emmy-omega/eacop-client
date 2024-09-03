import React from 'react';
import Grid from '@mui/material/Grid';
import MainCard from 'components/MainCard';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import RadioGroup from '@mui/material/RadioGroup';
import FormHelperText from '@mui/material/FormHelperText';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import { openSnackbar } from 'api/snackbar';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { FormControl } from '@mui/base';
import { Modal } from '@mui/material';
export default function ReviewDeclarantStatus() {
  const ReviewDeclarantConflictOfInterestSchema = Yup.object().shape({
    conflictReason: Yup.string().required('Enter Reason for Changing Conflict Status'),
    conflictOfInterestStatus: Yup.string().required('Conflict Status is required')
  });
  const formik = useFormik({
    initialValues: {
      conflictReason: '',
      conflictOfInterestStatus: ''
    },
    validationSchema: ReviewDeclarantConflictOfInterestSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        openSnackbar({
          open: true,
          message: 'Reviewed successfully.',
          variant: 'alert',

          alert: {
            color: 'success'
          }
        });
        setSubmitting(false);
        // closeModal();
      } catch (error) {
        console.log(error);
      }
    }
  });

  return (
    <Modal>
      <Grid item xs={12} lg={6}>
        <MainCard title="Review Declarant Status">
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12}>
              <Grid container spacing={{ xs: 0.5, sm: 2 }}>
                <Grid item xs={6} sm={9} lg={8}>
                  <InputLabel className="mt-2 form-group required">
                    <b>
                      Change Declarant's Status of Conflict:
                      <span style={{ color: 'red' }}>*</span>
                    </b>
                  </InputLabel>
                  <RadioGroup
                    row
                    aria-label="color"
                    value={formik.values.conflictOfInterestStatus}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    name="conflictOfInterestStatus"
                    id="conflictOfInterestStatus"
                  >
                    <FormControlLabel value="1" control={<Radio />} label="Conflicted" />
                    <FormControlLabel value="2" control={<Radio color="error" />} label="Not Conflicted" />
                  </RadioGroup>
                  {formik.errors.conflictOfInterestStatus && (
                    <FormHelperText error id="standard-weight-helper-text-conflictOfInterestStatus">
                      {' '}
                      {formik.errors.conflictOfInterestStatus}{' '}
                    </FormHelperText>
                  )}
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          <br />
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel>
                <b>
                  Reason For Changing Conflict Status:
                  <span style={{ color: 'red' }}>*</span>
                </b>
              </InputLabel>
              <FormControl>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  name="conflictReason"
                  placeholder="Enter your conflict Reason"
                  value={formik.values.conflictReason}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.conflictReason && Boolean(formik.errors.conflictReason)}
                  helperText={formik.touched.conflictReason && formik.errors.conflictReason}
                />
              </FormControl>
            </Stack>
          </Grid>
          <Grid item xs={12}>
            <Divider />
          </Grid>
          <br />
          <Grid item xs={12}>
            <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={2}>
              <Button variant="contained" size="small">
                Submit
              </Button>
            </Stack>
          </Grid>
        </MainCard>
      </Grid>
    </Modal>
  );
}

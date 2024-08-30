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
import * as yup from 'yup';

const validationSchema = yup.object({
  conflictReason: yup.string().required('Enter Reason for Changing Conflict Status')
});
function ReviewDeclarantStatusForm() {
  const formik = useFormik({
    initialValues: {
      conflictReason: ''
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
    <Grid item xs={12} lg={6}>
      <MainCard title="Review Declarant Status">
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12}>
            <Grid container spacing={{ xs: 0.5, sm: 2 }}>
              <Grid item xs={6} sm={9} lg={8}>
                <InputLabel className="mt-2 form-group required">
                  <b>Change Declarant's Status of Conflict:</b>
                </InputLabel>
                <RadioGroup aria-label="conflict" name="controlled-radio-buttons-group">
                  <FormControlLabel value="conflicted" control={<Radio />} label="Conflicted" />
                  <FormControlLabel value="not-conflicted" control={<Radio />} label="Not Conflicted" />
                </RadioGroup>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <br />
        <Grid item xs={12} sm={6}>
          <Stack spacing={1}>
            <InputLabel>
              <b>
                Reason For Changing Conflict Status:
                <span style={{ color: 'red' }}>*</span>
              </b>
            </InputLabel>
            <Grid item xs={12}>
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
            </Grid>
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
  );
}

export default ReviewDeclarantStatusForm;

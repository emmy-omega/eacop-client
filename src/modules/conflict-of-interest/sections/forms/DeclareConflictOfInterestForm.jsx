import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import RadioGroup from '@mui/material/RadioGroup';
import Radio from '@mui/material/Radio';
import FormHelperText from '@mui/material/FormHelperText';

// third-party
import * as Yup from 'yup';
import { useFormik } from 'formik';

// project imports
import CircularWithPath from 'components/@extended/progress/CircularWithPath';

import { openSnackbar } from 'api/snackbar';

// assets
import { FormControl } from '@mui/base';
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';

// constant

const conflictOfInteresetId = 1;
const getInitialValues = () => {
  const newConflictOfInterest = {
    conflictOfInteresetId: conflictOfInteresetId,
    conflictOfInterestStatus: '',
    reasonForConflict: ''
  };
  return newConflictOfInterest;
};

// ==============================|| Declare Conflict Of Interest Form ||============================== //

export default function DeclareConflictOfInterestForm({ activity }) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(false);
  }, []);

  const DeclareConflictOfInterestSchema = Yup.object().shape({
    // firstName: Yup.string().max(255).required('First Name is required'),
    // lastName: Yup.string().max(255).required('Last Name is required'),
    // email: Yup.string().max(255).required('Email is required').email('Must be a valid email'),
    conflictOfInterestStatus: Yup.string().required('Conflict Status is required'),
    reasonForConflict: Yup.string().required('Reason is required').max(500)
  });

  const formik = useFormik({
    initialValues: getInitialValues(activity),
    validationSchema: DeclareConflictOfInterestSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        openSnackbar({
          open: true,
          message: 'Declaration submitted successfully.',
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

  if (loading)
    return (
      <Box sx={{ p: 5 }}>
        <Stack direction="row" justifyContent="center">
          <CircularWithPath />
        </Stack>
      </Box>
    );

  return (
    <>
      <MainCard title="Declare Conflict of Interest" className="w-100">
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl>
                <InputLabel htmlFor="conflict-of-interest-status">Conflict Of Intereset Status</InputLabel>
                <RadioGroup
                  row
                  aria-label="color"
                  value={formik.values.conflictOfInterestStatus}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  name="conflictOfInterestStatus"
                  id="conflictOfInterestStatus"
                >
                  <FormControlLabel value="1" control={<Radio />} label="Not Conflicted" />
                  <FormControlLabel value="2" control={<Radio color="error" />} label="Conflicted" />
                </RadioGroup>
              </FormControl>
              {formik.errors.conflictOfInterestStatus && (
                <FormHelperText error id="standard-weight-helper-text-conflictOfInterestStatus">
                  {' '}
                  {formik.errors.conflictOfInterestStatus}{' '}
                </FormHelperText>
              )}
            </Grid>
            <Grid item xs={12}>
              <InputLabel htmlFor="conflict-of-interest-status">Reason For Conflict </InputLabel>
              <FormControl>
                <TextField
                  fullWidth
                  id="conflict-reason"
                  multiline
                  name="reasonForConflict"
                  rows={2}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Enter Reason if Conflicted"
                  value={formik.values.reasonForConflict}
                />
              </FormControl>
              {formik.errors.reasonForConflict && (
                <FormHelperText error id="standard-weight-helper-text-conflict-reason">
                  {' '}
                  {formik.errors.reasonForConflict}{' '}
                </FormHelperText>
              )}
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
    </>
  );
}

DeclareConflictOfInterestForm.propTypes = { customer: PropTypes.any };

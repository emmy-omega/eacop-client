import React, { useState } from 'react';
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
import Modal from '@mui/material/Modal';
import CoiResponseModal from '../sections/modals/CoiResponseModal';
import CloseDeclarantsReviewModal from '../sections/modals/CloseDeclarantsReviewModal';
export default function ReviewDeclarantStatus({ open, handleClose }) {
  const [isResponse, setIsResponse] = useState(false);
  const [handleCloseReview, setHandleCloseReview] = useState(false);
  const ReviewDeclarantConflictOfInterestSchema = Yup.object().shape({
    reasonForDeclarantsParticipation: Yup.string().required('Enter Reason for Changing Conflict Status'),
    participationStatus: Yup.string().required('Participation Status is required'),
    ResponseDate: Yup.date().required('Date is required')
  });
  const formik = useFormik({
    initialValues: {
      reasonForDeclarantsParticipation: '',
      participationStatus: '',
      ResponseDate: ''
    },
    validationSchema: ReviewDeclarantConflictOfInterestSchema,
    enableReinitialize: true,
    onSubmit: async ({ setSubmitting }) => {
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
      } catch (error) {
        console.log(error);
      }
    }
  });

  const handleReviewClosure = () => {
    setHandleCloseReview(true);
  };
  const handleCloseModal = () => {
    setIsResponse(false);
  };
  return (
    <>
      <Modal open={open} onClose={handleClose}>
        <div style={{ width: '50%', margin: 'auto', marginTop: '10%', backgroundColor: 'white', padding: '20px' }}>
          <form onSubmit={formik.handleSubmit}>
            <Grid item xs={12} lg={6}>
              <MainCard title="Review Declarant Status">
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12}>
                    <Grid container spacing={{ xs: 0.5, sm: 2 }}>
                      <Grid item xs={6} sm={9} lg={8}>
                        <InputLabel className="mt-2 form-group required">
                          <b>
                            Select the Declarants Participation Status:
                            <span style={{ color: 'red' }}>*</span>
                          </b>
                        </InputLabel>
                        <RadioGroup
                          row
                          aria-label="color"
                          value={formik.values.participationStatus}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          name="participationStatus"
                          id="participationStatus"
                        >
                          <FormControlLabel value="1" control={<Radio />} label="Participate" />
                          <FormControlLabel value="2" control={<Radio color="error" />} label="Not Participate" />
                        </RadioGroup>
                        {formik.errors.participationStatus && (
                          <FormHelperText error id="standard-weight-helper-text-participationStatus">
                            {formik.errors.participationStatus}
                          </FormHelperText>
                        )}
                      </Grid>
                    </Grid>
                  </Grid>
                  {/* Identification Date */}
                  <Grid item xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="identificationDate">Response Date</InputLabel>
                      <TextField
                        id="ResponseDate"
                        name="ResponseDate"
                        placeholder="Identification Date"
                        type="date"
                        defaultValue="2024-01-01"
                        // sx={{ width: 220 }}
                        InputLabelProps={{
                          shrink: true
                        }}
                        value={formik.values.ResponseDate}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        error={formik.touched.ResponseDate && Boolean(formik.errors.ResponseDate)}
                        helperText={formik.touched.ResponseDate && formik.errors.ResponseDate}
                      />
                    </Stack>
                  </Grid>
                </Grid>
                <br />
                <Grid item xs={12}>
                  <Stack spacing={1}>
                    <InputLabel>
                      <b>
                        Reason for Declarant&lsquo;s Participation:
                        <span style={{ color: 'red' }}>*</span>
                      </b>
                    </InputLabel>
                    <FormControl>
                      <TextField
                        fullWidth
                        multiline
                        rows={4}
                        name="reasonForDeclarantsParticipation"
                        placeholder="Enter Reason for Declarant's Participation"
                        value={formik.values.reasonForDeclarantsParticipation}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        error={formik.touched.reasonForDeclarantsParticipation && Boolean(formik.errors.reasonForDeclarantsParticipation)}
                        helperText={formik.touched.reasonForDeclarantsParticipation && formik.errors.reasonForDeclarantsParticipation}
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
                    <Button variant="contained" size="small" type="submit">
                      Submit
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReviewClosure();
                      }}
                    >
                      Close
                    </Button>
                  </Stack>
                </Grid>
              </MainCard>
            </Grid>
          </form>
        </div>
      </Modal>
      {handleCloseReview && <CloseDeclarantsReviewModal open={open} handleClose={handleClose} />}
      {isResponse && <CoiResponseModal open={isResponse} handleClose={handleCloseModal} />}
    </>
  );
}

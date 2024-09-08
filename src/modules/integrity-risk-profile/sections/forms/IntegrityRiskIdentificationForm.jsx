//react
import React, { useEffect, useState } from 'react';
// material-ui
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import { DeleteTwoTone, PlusCircleOutlined } from '@ant-design/icons';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';

// import { openSnackbar } from 'api/snackbar';

// third-party
import { useFormik } from 'formik';
import * as yup from 'yup';

//Modals
import SaveIdentifiedIntegrityRisksModal from '../modals/SaveIdentifiedIntegrityRisksModal';

//Endpoint service
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
/**
 * 'Enter your email'
 * yup.string Expected 0 arguments, but got 1 */
const validationSchema = yup.object({
  integrityRiskFunctionalArea: yup.string().required('Functional Area is required'),
  // identificationDate: yup.date().required('Date is required'),
  integrityRiskIdentified: yup.string().required('Integrity Risk is required'),
  integrityRiskDesc: yup.string().required('Description is required'),
  integrityRiskRootCause: yup
    .array()
    .of(yup.string().min(10, 'Too Short!').max(100, 'Too Long!').required('A root cause is required'))
    .min(1, 'At least one root cause is required')
    // .max(5, 'You can only have up to 5 tags')
    .required('A root cause are required'),
  integrityRiskMitigation: yup
    .array()
    .of(yup.string().min(10, 'Too Short!').max(100, 'Too Long!').required('A mitigation strategy is required'))
    .min(1, 'At least one mitigation strategy is required')
    // .max(5, 'You can only have up to 5 tags')
    .required('Mitigation strategies are required')
});

// ==============================|| CREATE COI ACTIVITY FORM - INSTANT FEEDBACK FORMIK ||============================== //

export default function IntegrityRiskIdentificationForm({ integrityRiskDetails, integrityRiskProfileId }) {
  // const [integrityRiskProfileId, setIntegrityRiskProfileId] = useState(false);
  // useEffect(() => {
  //   let profileId = window.localStorage.getItem('integrityRiskProfileId');
  //   setIntegrityRiskProfileId(profileId);
  // }, []);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const handleShowSaveModal = () => {
    setShowSaveModal(true);
  };

  const handleCloseModal = () => {
    setShowSaveModal(false);
  };
  const formik = useFormik({
    initialValues: {
      integrityRiskProfileId: integrityRiskProfileId,
      integrityRiskFunctionalArea: integrityRiskDetails?.integrityRiskFunctionalArea,
      //identificationDate: integrityRiskDetails?.identificationDate,
      integrityRiskIdentified: integrityRiskDetails?.integrityRiskIdentified,
      integrityRiskDesc: integrityRiskDetails?.integrityRiskDesc,
      integrityRiskRootCause: integrityRiskDetails?.integrityRiskRootCause || [''],
      integrityRiskMitigation: integrityRiskDetails?.integrityRiskMitigation || ['']
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      console.log('Submitting...');
      setSubmitting(true);
      try {
        let form_data = { ...values };

        form_data.integrityRiskRootCause = JSON.stringify(values.integrityRiskRootCause);
        form_data.integrityRiskMitigation = JSON.stringify(values.integrityRiskMitigation);

        const result = await IntegrityRiskProfileApis.createIntegrityRisk(form_data);
        console.log('Form submitted successfully:', result);

        // Only after form submission completes, show the modal
        handleShowSaveModal();

        openSnackbar({
          open: true,
          message: 'Integrity Risk Identified - Success',
          variant: 'alert',
          alert: {
            color: 'success'
          }
        });
      } catch (error) {
        console.error('Form submission failed', error);
        openSnackbar({
          open: true,
          message: 'Form submission failed. Please try again.',
          variant: 'alert',
          alert: {
            color: 'error'
          }
        });
      } finally {
        setSubmitting(false);
      }
    }
  });

  return (
    <MainCard title="Integrity Risk Identification Form">
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          {/* Functional Area */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="integrityRiskFunctionalArea">Functional Area</InputLabel>
              <TextField
                fullWidth
                id="integrityRiskFunctionalArea"
                name="integrityRiskFunctionalArea"
                placeholder="Enter Functional Area"
                type="text"
                value={formik.values.integrityRiskFunctionalArea}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.integrityRiskFunctionalArea && Boolean(formik.errors.integrityRiskFunctionalArea)}
                helperText={formik.touched.integrityRiskFunctionalArea && formik.errors.integrityRiskFunctionalArea}
              />
            </Stack>
          </Grid>
          {/* Identification Date */}
          {/* <Grid item xs={12}>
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
          </Grid> */}

          {/* Integrity Risk */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="integrityRiskIdentified">Integrity Risk</InputLabel>
              <TextField
                fullWidth
                id="integrityRiskIdentified"
                name="integrityRiskIdentified"
                placeholder="Identified Risk"
                type="text"
                rows={2}
                value={formik.values.integrityRiskIdentified}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.integrityRiskIdentified && Boolean(formik.errors.integrityRiskIdentified)}
                helperText={formik.touched.integrityRiskIdentified && formik.errors.integrityRiskIdentified}
              />
            </Stack>
          </Grid>
          {/* Risk Description */}
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="integrityRiskDesc">Brief Description</InputLabel>
              <TextField
                fullWidth
                id="integrityRiskDesc"
                name="integrityRiskDesc"
                placeholder="Enter Risk Description"
                type="text"
                multiline
                rows={4}
                value={formik.values.integrityRiskDesc}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.integrityRiskDesc && Boolean(formik.errors.integrityRiskDesc)}
                helperText={formik.touched.integrityRiskDesc && formik.errors.integrityRiskDesc}
              />
            </Stack>
          </Grid>
          {/* Root Causes */}
          <Grid item xs={12}>
            <Stack spacing={2}>
              {formik.values.integrityRiskRootCause.map((rootCause, index) => (
                <Stack key={index} spacing={1}>
                  <InputLabel htmlFor={`rootCause-${index}`}>Root Cause {index + 1}</InputLabel>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <TextField
                      fullWidth
                      id={`rootCause-${index}`}
                      name={`integrityRiskRootCause[${index}]`}
                      placeholder="Root Cause"
                      type="text"
                      value={rootCause}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.integrityRiskRootCause?.[index] && Boolean(formik.errors.integrityRiskRootCause?.[index])}
                      helperText={formik.touched.integrityRiskRootCause?.[index] && formik.errors.integrityRiskRootCause?.[index]}
                    />
                    {index > 0 && (
                      <IconButton
                        onClick={() => {
                          const updatedintegrityRiskRootCause = formik.values.integrityRiskRootCause.filter((_, i) => i !== index);
                          formik.setFieldValue('integrityRiskRootCause', updatedintegrityRiskRootCause);
                        }}
                      >
                        <DeleteTwoTone />
                      </IconButton>
                    )}
                    <AnimateButton>
                      <Button
                        variant="contained"
                        type="submit"
                        disabled={formik.isSubmitting}
                        onClick={() => formik.setFieldValue('integrityRiskRootCause', [...formik.values.integrityRiskRootCause, ''])}
                      >
                        Add
                      </Button>
                    </AnimateButton>
                    {/* <IconButton
                      variant="contained"
                      onClick={() => formik.setFieldValue('integrityRiskRootCause', [...formik.values.integrityRiskRootCause, ''])}
                    >
                      <PlusCircleOutlined />
                    </IconButton> */}
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </Grid>
          {/* Proposed Mitigation */}
          <Grid item xs={12}>
            <Stack spacing={2}>
              {formik.values.integrityRiskMitigation.map((proposedMitigation, index) => (
                <Stack key={index} spacing={1}>
                  <InputLabel htmlFor={`proposedMitigation-${index}`}>Proposed Mitigation Strategy {index + 1}</InputLabel>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <TextField
                      fullWidth
                      id={`proposedMitigation-${index}`}
                      name={`integrityRiskMitigation[${index}]`}
                      placeholder="Proposed Mitigation"
                      type="text"
                      value={proposedMitigation}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.integrityRiskMitigation?.[index] && Boolean(formik.errors.integrityRiskMitigation?.[index])}
                      helperText={formik.touched.integrityRiskMitigation?.[index] && formik.errors.integrityRiskMitigation?.[index]}
                    />
                    {index > 0 && (
                      <IconButton
                        onClick={() => {
                          const updatedintegrityRiskMitigation = formik.values.integrityRiskMitigation.filter((_, i) => i !== index);
                          formik.setFieldValue('integrityRiskMitigation', updatedintegrityRiskMitigation);
                        }}
                      >
                        <DeleteTwoTone />
                      </IconButton>
                    )}

                    {/* <IconButton
                      variant="contained"
                      onClick={() => formik.setFieldValue('integrityRiskMitigation', [...formik.values.integrityRiskMitigation, ''])}
                    >
                      <PlusCircleOutlined />
                    </IconButton> */}

                    <AnimateButton>
                      <Button
                        variant="contained"
                        type="submit"
                        disabled={formik.isSubmitting}
                        onClick={() => formik.setFieldValue('integrityRiskMitigation', [...formik.values.integrityRiskMitigation, ''])}
                      >
                        Add
                      </Button>
                    </AnimateButton>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </Grid>
          <Grid item xs={12}>
            <Stack direction="row" justifyContent="flex-end">
              <AnimateButton>
                <Button variant="contained" type="submit" disabled={formik.isSubmitting}>
                  Save Integrity Risk
                </Button>
              </AnimateButton>
            </Stack>
          </Grid>
        </Grid>
      </form>
      {true && <SaveIdentifiedIntegrityRisksModal open={showSaveModal} handleClose={handleCloseModal} />}
    </MainCard>
  );
}

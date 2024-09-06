//react
import React, { useState } from 'react';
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
import { submitIntegrityRiskForm } from 'modules/integrity-risk-profile/api/IntegrityRiskSubmissionServices';
/**
 * 'Enter your email'
 * yup.string Expected 0 arguments, but got 1 */
const validationSchema = yup.object({
  functionalArea: yup.string().required('Functional Area is required'),
  identificationDate: yup.date().required('Date is required'),
  integrityRisk: yup.string().required('Integrity Risk is required'),
  riskDescription: yup.string().required('Description is required'),
  rootCauses: yup
    .array()
    .of(yup.string().min(10, 'Too Short!').max(100, 'Too Long!').required('A root cause is required'))
    .min(1, 'At least one root cause is required')
    // .max(5, 'You can only have up to 5 tags')
    .required('A root cause are required'),
  proposedMitigations: yup
    .array()
    .of(yup.string().min(10, 'Too Short!').max(100, 'Too Long!').required('A mitigation strategy is required'))
    .min(1, 'At least one mitigation strategy is required')
    // .max(5, 'You can only have up to 5 tags')
    .required('Mitigation strategies are required')
});

// ==============================|| CREATE COI ACTIVITY FORM - INSTANT FEEDBACK FORMIK ||============================== //

export default function IntegrityRiskIdentificationForm({ integrityRiskDetails }) {
  const [showSaveModal, setShowSaveModal] = useState(false);
  const handleShowSaveModal = () => {
    setShowSaveModal(true);
  };

  const handleCloseModal = () => {
    setShowSaveModal(false);
  };
  const formik = useFormik({
    initialValues: {
      functionalArea: integrityRiskDetails?.functionalArea,
      identificationDate: integrityRiskDetails?.identificationDate,
      integrityRisk: integrityRiskDetails?.integrityRisk,
      riskDescription: integrityRiskDetails?.riskDescription,
      rootCauses: integrityRiskDetails?.rootCauses || [''],
      proposedMitigations: integrityRiskDetails?.proposedMitigations || ['']
    },
    validationSchema,
    // onSubmit: async (values, { setSubmitting }) => {
    //   console.log('Submitting...'); // Check if this logs in the console
    //   setSubmitting(true);
    //   try {
    //     // Simulate form submission logic (e.g., API calls)
    //     console.log('form values', values);

    //     // Only after form submission completes, show the modal
    //     handleShowSaveModal();

    //     // Optionally trigger the snackbar
    //     openSnackbar({
    //       open: true,
    //       message: 'Integrity Risk Identified - Success',
    //       variant: 'alert',
    //       alert: {
    //         color: 'success'
    //       }
    //     });
    //   } catch (error) {
    //     // Handle any errors during form submission
    //     console.error('Form submission failed', error);
    //   } finally {
    //     setSubmitting(false); // Stop the form submitting state
    //   }
    // }
    onSubmit: async (values, { setSubmitting }) => {
      console.log('Submitting...');
      setSubmitting(true);
      try {
        const result = await submitIntegrityRiskForm(values);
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

  console.log('formik is here', formik);

  // const handleSaveIntegrityRisk = () => {
  //   setIsSaveModalLaunched(false);
  //   console.log('Integrity Risk Identification');
  // };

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
          {/* Root Causes */}
          <Grid item xs={12}>
            <Stack spacing={2}>
              {formik.values.rootCauses.map((rootCause, index) => (
                <Stack key={index} spacing={1}>
                  <InputLabel htmlFor={`rootCause-${index}`}>Root Cause {index + 1}</InputLabel>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <TextField
                      fullWidth
                      id={`rootCause-${index}`}
                      name={`rootCauses[${index}]`}
                      placeholder="Root Cause"
                      type="text"
                      value={rootCause}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.rootCauses?.[index] && Boolean(formik.errors.rootCauses?.[index])}
                      helperText={formik.touched.rootCauses?.[index] && formik.errors.rootCauses?.[index]}
                    />
                    {index > 0 && (
                      <IconButton
                        onClick={() => {
                          const updatedRootCauses = formik.values.rootCauses.filter((_, i) => i !== index);
                          formik.setFieldValue('rootCauses', updatedRootCauses);
                        }}
                      >
                        <DeleteTwoTone />
                      </IconButton>
                    )}
                    <IconButton variant="contained" onClick={() => formik.setFieldValue('rootCauses', [...formik.values.rootCauses, ''])}>
                      <PlusCircleOutlined />
                    </IconButton>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </Grid>
          {/* Proposed Mitigation */}
          <Grid item xs={12}>
            <Stack spacing={2}>
              {formik.values.proposedMitigations.map((proposedMitigation, index) => (
                <Stack key={index} spacing={1}>
                  <InputLabel htmlFor={`proposedMitigation-${index}`}>Proposed Mitigation {index + 1}</InputLabel>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <TextField
                      fullWidth
                      id={`proposedMitigation-${index}`}
                      name={`proposedMitigations[${index}]`}
                      placeholder="Proposed Mitigation"
                      type="text"
                      value={proposedMitigation}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.proposedMitigations?.[index] && Boolean(formik.errors.proposedMitigations?.[index])}
                      helperText={formik.touched.proposedMitigations?.[index] && formik.errors.proposedMitigations?.[index]}
                    />
                    {index > 0 && (
                      <IconButton
                        onClick={() => {
                          const updatedproposedMitigations = formik.values.proposedMitigations.filter((_, i) => i !== index);
                          formik.setFieldValue('proposedMitigations', updatedproposedMitigations);
                        }}
                      >
                        <DeleteTwoTone />
                      </IconButton>
                    )}

                    <IconButton
                      variant="contained"
                      onClick={() => formik.setFieldValue('proposedMitigations', [...formik.values.proposedMitigations, ''])}
                    >
                      <PlusCircleOutlined />
                    </IconButton>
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

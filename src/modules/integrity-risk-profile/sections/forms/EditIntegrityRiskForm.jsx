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

// ==============================|| CREATE COI ACTIVITY FORM - INSTANT FEEDBACK FORMIK ||============================== //

export default function EditIntegrityRiskForm({ formik }) {
  console.log(' formik ', formik);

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
                          const updatedRootCauses = formik.values.integrityRiskRootCause.filter((_, i) => i !== index);
                          formik.setFieldValue('integrityRiskRootCause', updatedRootCauses);
                        }}
                      >
                        <DeleteTwoTone />
                      </IconButton>
                    )}
                    <IconButton
                      variant="contained"
                      onClick={() => formik.setFieldValue('integrityRiskRootCause', [...formik.values.integrityRiskRootCause, ''])}
                    >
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
              {formik.values.integrityRiskMitigation.map((proposedMitigation, index) => (
                <Stack key={index} spacing={1}>
                  <InputLabel htmlFor={`proposedMitigation-${index}`}>Proposed Mitigation {index + 1}</InputLabel>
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
                          const updatedproposedMitigations = formik.values.integrityRiskMitigation.filter((_, i) => i !== index);
                          formik.setFieldValue('integrityRiskMitigation', updatedproposedMitigations);
                        }}
                      >
                        <DeleteTwoTone />
                      </IconButton>
                    )}

                    <IconButton
                      variant="contained"
                      onClick={() => formik.setFieldValue('integrityRiskMitigation', [...formik.values.integrityRiskMitigation, ''])}
                    >
                      <PlusCircleOutlined />
                    </IconButton>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </Grid>
        </Grid>
      </form>
    </MainCard>
  );
}

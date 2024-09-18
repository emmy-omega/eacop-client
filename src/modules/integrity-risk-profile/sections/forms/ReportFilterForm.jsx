import React from 'react';
import {
  Grid,
  Stack,
  //   Box,
  //   CircularProgress,
  Typography,
  FormControl,
  InputLabel,
  Select,
  OutlinedInput,
  MenuItem,
  ListItemText,
  Button,
  FormHelperText
} from '@mui/material';
import AnimateButton from 'components/@extended/AnimateButton';

function ReportFilterForm({
  formTitle,
  buttonLabel,
  formik,
  departments,
  //   divisions,
  //   sections,
  //   ranks,
  //   isDivisionLoading,
  //   isSectionLoading,
  isSubmitting
  //   setFieldValue
}) {
  const { errors, touched, getFieldProps } = formik;

  return (
    <form onSubmit={formik.handleSubmit}>
      <Typography variant="body1" textAlign="left" mt={4} style={{ fontSize: '18px' }}>
        <strong>{formTitle}</strong>
      </Typography>
      <br />
      <Grid container spacing={3}>
        {/* Rank */}
        {/* <Grid item xs={12} sm={3}>
          <Stack spacing={1}>
            <InputLabel sx={{ textAlign: 'left' }}>Select Your Rank:</InputLabel>
            <FormControl fullWidth>
              <Select
                id="staffRankId-select"
                displayEmpty
                size="small"
                {...getFieldProps('staffRankId')}
                onChange={(event) => setFieldValue('staffRankId', event.target.value)}
                input={<OutlinedInput id="select-staffRankId" placeholder="Select Rank" />}
                renderValue={(selected) => {
                  if (!selected) return <Typography variant="subtitle1">Select Rank</Typography>;
                  const selectedRank = ranks.find((item) => item.id === selected);
                  return <Typography variant="subtitle2">{selectedRank ? selectedRank.fieldValue : ''}</Typography>;
                }}
              >
                {ranks?.map((column) => (
                  <MenuItem key={column.id} value={column.id}>
                    <ListItemText primary={column.fieldValue} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {touched.staffRankId && errors.staffRankId && <FormHelperText error>{errors.staffRankId}</FormHelperText>}
          </Stack>
        </Grid> */}

        {/* Department */}
        <Grid item xs={12} sm={3}>
          <Stack spacing={1}>
            <InputLabel sx={{ textAlign: 'left' }}>Select Department:</InputLabel>
            <FormControl fullWidth>
              <Select
                id="departmentId-select"
                displayEmpty
                size="small"
                {...getFieldProps('departmentId')}
                onChange={formik.handleChange}
                input={<OutlinedInput id="select-departmentId" placeholder="Select Department" />}
                renderValue={(selected) => {
                  if (!selected) return <Typography variant="subtitle1">Select Department</Typography>;
                  const selectedDepartment = departments.find((item) => item.id === selected);
                  return <Typography variant="subtitle2">{selectedDepartment ? selectedDepartment.fieldValue : ''}</Typography>;
                }}
              >
                {departments?.map((column) => (
                  <MenuItem key={column.id} value={column.id}>
                    <ListItemText primary={column.fieldValue} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {touched.departmentId && errors.departmentId && <FormHelperText error>{errors.departmentId}</FormHelperText>}
          </Stack>
        </Grid>

        {/* Division */}
        {/* <Grid item xs={12} sm={3}>
          <Stack spacing={1}>
            <InputLabel sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Select Division:
              <Box p={0} m={0}>
                {isDivisionLoading && <CircularProgress size={15} />}
              </Box>
            </InputLabel>
            <FormControl fullWidth>
              <Select
                id="divisionId-select"
                displayEmpty
                size="small"
                disabled={isDivisionLoading}
                {...getFieldProps('divisionId')}
                onChange={(event) => setFieldValue('divisionId', event.target.value)}
                input={<OutlinedInput id="select-divisionId" placeholder="Select Division" />}
                renderValue={(selected) => {
                  if (!selected) return <Typography variant="subtitle1">Select Division</Typography>;
                  const selectedDivision = divisions.find((item) => item.id === selected);
                  return <Typography variant="subtitle2">{selectedDivision ? selectedDivision.fieldValue : ''}</Typography>;
                }}
              >
                {divisions?.map((column) => (
                  <MenuItem key={column.id} value={column.id}>
                    <ListItemText primary={column.fieldValue} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {touched.divisionId && errors.divisionId && <FormHelperText error>{errors.divisionId}</FormHelperText>}
          </Stack>
        </Grid> */}

        {/* Section */}
        {/* <Grid item xs={12} sm={3}>
          <Stack spacing={1}>
            <InputLabel sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Select Section:
              <Box p={0} m={0}>
                {isSectionLoading && <CircularProgress size={15} />}
              </Box>
            </InputLabel>
            <FormControl fullWidth>
              <Select
                id="sectionId-select"
                displayEmpty
                size="small"
                disabled={isSectionLoading}
                {...getFieldProps('sectionId')}
                onChange={(event) => setFieldValue('sectionId', event.target.value)}
                input={<OutlinedInput id="select-sectionId" placeholder="Select Section" />}
                renderValue={(selected) => {
                  if (!selected) return <Typography variant="subtitle1">Select Section</Typography>;
                  const selectedSection = sections.find((item) => item.id === selected);
                  return <Typography variant="subtitle2">{selectedSection ? selectedSection.fieldValue : ''}</Typography>;
                }}
              >
                {sections?.map((column) => (
                  <MenuItem key={column.id} value={column.id}>
                    <ListItemText primary={column.fieldValue} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {touched.sectionId && errors.sectionId && <FormHelperText error>{errors.sectionId}</FormHelperText>}
          </Stack>
        </Grid> */}

        {/* Submit button */}
        <Grid item xs={12}>
          <Stack direction="row" justifyContent="flex-end">
            <AnimateButton>
              <Button variant="contained" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : buttonLabel}
              </Button>
            </AnimateButton>
          </Stack>
        </Grid>
      </Grid>
    </form>
  );
}

export default ReportFilterForm;

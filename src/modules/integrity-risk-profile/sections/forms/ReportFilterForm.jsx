import React from 'react';
import {
  Grid,
  Stack,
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
  buttonLabel,
  formik,
  departments,
  isSubmitting
  //   setFieldValue
}) {
  const { errors, touched, getFieldProps } = formik;

  return (
    <form onSubmit={formik.handleSubmit}>
      <br />
      <Grid container spacing={3}>
        <Grid item xs={12} sm={12} lg={8}>
          <InputLabel sx={{ textAlign: 'left' }}>Select Department:</InputLabel>
          <Stack spacing={3} direction="row" alignItems="center">
            <FormControl fullWidth>
              <Select
                id="departmentId-select"
                displayEmpty
                size="small"
                {...getFieldProps('departmentId')}
                onChange={formik.handleChange}
                input={<OutlinedInput id="select-departmentId" placeholder="Select Department" />}
                renderValue={(selected) => {
                  if (String(selected) === '0') return <Typography variant="subtitle2">All Departments</Typography>; // Display "All" when value is 0
                  if (!selected) return <Typography variant="subtitle1">Select Department</Typography>;

                  const selectedDepartment = departments.find((item) => item.id === selected);
                  return <Typography variant="subtitle2">{selectedDepartment ? selectedDepartment.fieldValue : ''}</Typography>;
                }}
              >
                {/* Add "All" option at the top */}
                <MenuItem value={0}>
                  <ListItemText primary="All Departments" />
                </MenuItem>

                {departments?.map((column) => (
                  <MenuItem key={column.id} value={column.id}>
                    <ListItemText primary={column.fieldValue} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {touched.departmentId && errors.departmentId && <FormHelperText error>{errors.departmentId}</FormHelperText>}

            {/* Button in the same row */}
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

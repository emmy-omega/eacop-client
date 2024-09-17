import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
// material-ui components
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import { Autocomplete, Chip, CircularProgress, FormControlLabel, Radio, RadioGroup } from '@mui/material';
import OutlinedInput from '@mui/material/OutlinedInput';
import Typography from '@mui/material/Typography';
import { CloseOutlined } from '@ant-design/icons';
import MainCard from 'components/MainCard';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import UserMgtApis from '../UserMgtApis';
import { openSnackbar } from 'api/snackbar';

export default function EditUserForm({ userDetails, setNumberOfUserChanges }) {
  const [roles, setRoles] = useState([]);
  const [searchResult, setSearchResult] = useState(false);
  const [touchedSearch, setTouchedSearch] = useState(false);
  const [adSearchIsLoading, setAdSearchIsLoading] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [departmentIsLoading, setDepartmentIsLoading] = useState(true);
  const [divisions, setDivisions] = useState([]);
  const [sections, setSections] = useState([]);
  const [isDivisionLoading, setIsDivisionLoading] = useState(false);
  const [isSectionLoading, setIsSectionLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      username: userDetails?.userName,
      roles: userDetails?.assignedRoles || [],
      departmentId: userDetails?.departmentId || '',
      divisionId: userDetails?.divisionId || '',
      sectionId: userDetails?.sectionId || '',
      isActive: userDetails?.isActive
    },
    enableReinitialize: true,
    validationSchema: Yup.object().shape({
      departmentId: Yup.string().required('Department is required'),
      divisionId: Yup.string().required('Division is required'),
      sectionId: Yup.string().required('Section is required')
    }),
    onSubmit: async (values, { setErrors, setStatus, setSubmitting, resetForm }) => {
      try {
        console.log(' values ', values);
        let apiData = { ...values };
        apiData.isActive = values.isActive == 'false' ? false : true;
        let response = await UserMgtApis.updateUser(apiData);

        if (response?.userName) {
          openSnackbar({
            open: true,
            message: 'User Data Updated Successfully', // Fallback for error message
            variant: 'alert',
            alert: {
              color: 'success',
              sx: { padding: '30px' }
            }
          });
          setNumberOfUserChanges((_prev) => _prev++);
        } else {
          throw new Error('Error occurred registering user'); // Use Error for better handling
        }

        setSubmitting(false);
      } catch (err) {
        openSnackbar({
          open: true,
          message: err.errorMessage || err.message || 'An unexpected error occurred', // Fallback for error message
          variant: 'alert',
          alert: {
            color: 'error',
            severity: 'error',
            sx: { padding: '30px' }
          }
        });
        setStatus({ success: false });
        setErrors({ submit: err.errorMessage || 'Submission failed' }); // Set a default message if none is provided
        setSubmitting(false);
      }
    }
  });

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false };
        const result = await UserMgtApis.getRolesList(data, { signal: controller.signal });
        setRoles(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setDepartmentIsLoading(true);
        let data = { isDeleted: false, fieldName: 'Department' };
        const result = await IntegrityRiskProfileApis.fetchMenuItems(data, { signal: controller.signal });
        setDepartmentIsLoading(false);
        setDepartments(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
          setDepartmentIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, []);

  useEffect(() => {
    let departmentId = formik.values.departmentId;
    if (!departmentId) return;
    setIsDivisionLoading(true);
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false, fieldName: 'Division', parentId: formik.values.departmentId };
        const result = await IntegrityRiskProfileApis.fetchMenuItems(data, { signal: controller.signal });
        setDivisions(result);
        setIsDivisionLoading(false);
      } catch (error) {
        if (error.name === 'AbortError') {
          console.log('Fetch aborted');
        } else {
          setIsDivisionLoading(false);
          console.error(error);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, [formik.values.departmentId]);

  useEffect(() => {
    let divisionId = formik.values.divisionId;
    if (!divisionId) return;
    formik.setFieldValue('sectionId', '');
    setIsSectionLoading(true);
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false, fieldName: 'Section', parentId: formik.values.divisionId };
        const result = await IntegrityRiskProfileApis.fetchMenuItems(data, { signal: controller.signal });
        setSections(result);
        setIsSectionLoading(false);
      } catch (error) {
        if (error.name === 'AbortError') {
          console.log('Fetch aborted');
        } else {
          setIsSectionLoading(false);
          console.error(error);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, [formik.values.divisionId]);

  //fetch roles
  useEffect(() => {
    let divisionId = formik.values.divisionId;
    if (!divisionId) return;
    formik.setFieldValue('sectionId', '');
    setIsSectionLoading(true);
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false, fieldName: 'Section', parentId: formik.values.divisionId };
        const result = await IntegrityRiskProfileApis.fetchMenuItems(data, { signal: controller.signal });
        setSections(result);
        setIsSectionLoading(false);
      } catch (error) {
        if (error.name === 'AbortError') {
          console.log('Fetch aborted');
        } else {
          setIsSectionLoading(false);
          console.error(error);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, [formik.values.divisionId]);

  const { errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue } = formik;

  console.log(' formik ==== ', formik);

  return (
    <MainCard content={false} sx={{ '& .MuiInputLabel-root': { fontSize: '0.875rem' } }}>
      <form noValidate onSubmit={handleSubmit}>
        <Divider />
        <Box sx={{ p: 2.5 }}>
          <Grid item xs={12} sm={6}>
            <Stack spacing={1}>
              <InputLabel htmlFor="status-radio-group">Status</InputLabel>
              <FormControl component="fieldset" fullWidth>
                <RadioGroup
                  id="status-radio-group"
                  value={values.isActive} // This should be your isActive field value from Formik
                  onChange={handleChange}
                  onBlur={handleBlur}
                  name="isActive"
                  row // Aligns the radio buttons horizontally
                >
                  <FormControlLabel
                    sx={{ color: 'success.main' }}
                    value={true} // This is the value for the "Is Active" option
                    control={<Radio />}
                    label={<Typography variant="subtitle2">Is Active</Typography>}
                  />
                  <FormControlLabel
                    sx={{ color: 'error.main' }}
                    value={false} // This is the value for the "Is Inactive" option
                    control={<Radio />}
                    label={<Typography variant="subtitle2">Is Inactive</Typography>}
                  />
                </RadioGroup>
              </FormControl>
              {touched.isActive && errors.isActive && <FormHelperText error>{errors.isActive}</FormHelperText>}
            </Stack>
          </Grid>
        </Box>
        <Divider />
        <Box sx={{ p: 2.5 }}>
          <Grid container spacing={3}>
            {/* Department */}
            <Grid item xs={12} sm={6}>
              <Stack spacing={1}>
                <InputLabel htmlFor="departmentId-select">
                  Select Department{' '}
                  <Box p={0} m={0}>
                    {departmentIsLoading && <CircularProgress size={15} />}
                  </Box>
                </InputLabel>
                <FormControl fullWidth>
                  <Select
                    id="departmentId-select"
                    displayEmpty
                    value={values.departmentId}
                    disabled={departmentIsLoading}
                    onChange={handleChange}
                    name="departmentId"
                    onBlur={handleBlur}
                    size="small"
                    input={<OutlinedInput id="select-departmentId" placeholder="Select Department" />}
                    renderValue={() => {
                      if (!values?.departmentId) {
                        return <Typography variant="subtitle1">Select Department</Typography>;
                      }
                      const selectedDepartment = departments.find((item) => item.id === values?.departmentId);
                      return <Typography variant="subtitle2">{selectedDepartment ? selectedDepartment.fieldValue : ''}</Typography>;
                    }}
                  >
                    {departments.map((department) => (
                      <MenuItem key={department.id} value={department.id}>
                        <ListItemText primary={department.fieldValue} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {touched.departmentId && errors.departmentId && <FormHelperText error>{errors.departmentId}</FormHelperText>}
              </Stack>
            </Grid>

            {/* Division */}
            <Grid item xs={12} sm={6}>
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
                    disabled={isDivisionLoading}
                    size={'small'}
                    onChange={(event) => setFieldValue('divisionId', event.target.value)}
                    input={<OutlinedInput id="select-divisionId" placeholder="Select Division" />}
                    renderValue={() => {
                      if (!values?.divisionId) {
                        return <Typography variant="subtitle1">Select Division</Typography>;
                      }
                      const selectedDivision = divisions.find((item) => item['id'] === values?.divisionId);
                      return <Typography variant="subtitle2">{selectedDivision ? selectedDivision.fieldValue : ''}</Typography>;
                    }}
                  >
                    {divisions?.map((column) => (
                      <MenuItem key={column['id']} value={column['id']}>
                        <ListItemText primary={column.fieldValue} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {touched.divisionId && errors.divisionId && <FormHelperText error>{errors.divisionId}</FormHelperText>}
              </Stack>
            </Grid>

            {/* Section */}
            <Grid item xs={12} sm={6}>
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
                    size={'small'}
                    disabled={isSectionLoading}
                    onChange={(event) => setFieldValue('sectionId', event.target.value)}
                    input={<OutlinedInput id="select-sectionId" placeholder="Select Section" />}
                    renderValue={() => {
                      if (!values?.sectionId) {
                        return <Typography variant="subtitle1">Select Section</Typography>;
                      }
                      const selectedSection = sections.find((item) => item['id'] === values?.sectionId);
                      return <Typography variant="subtitle2">{selectedSection ? selectedSection.fieldValue : ''}</Typography>;
                    }}
                  >
                    {sections?.map((column) => (
                      <MenuItem key={column['id']} value={column['id']}>
                        <ListItemText primary={column.fieldValue} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {touched.sectionId && errors.sectionId && <FormHelperText error>{errors.sectionId}</FormHelperText>}
              </Stack>
            </Grid>
          </Grid>
        </Box>
        <Divider />
        <Box sx={{ p: 2.5 }}>
          <InputLabel htmlFor="sectionId-select">Select Roles</InputLabel>
          <FormControl
            fullWidth
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'grey.400',
                p: 1,
                '&:hover': {
                  borderColor: 'primary.main'
                },
                '&.Mui-focused': {
                  borderColor: 'primary.main'
                }
              }
            }}
          >
            <Autocomplete
              multiple
              id="roles-autocomplete"
              options={roles}
              getOptionLabel={(option) => option.name}
              value={values.roles.map((roleName) => roles.find((role) => role.name === roleName))} // Map back to the role objects based on the stored names
              onChange={(event, newValue) => {
                // Extract only the names of the roles
                console.log(' newValue', newValue);
                const selectedRoleNames = newValue.map((role) => role.name);
                setFieldValue('roles', selectedRoleNames); // Store only role names
              }}
              renderInput={(params) => <TextField {...params} name="roles" placeholder="Add Roles" />}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={index}
                    label={option?.name}
                    deleteIcon={<CloseOutlined style={{ fontSize: '0.75rem' }} />}
                    sx={{ color: 'text.primary' }}
                  />
                ))
              }
              sx={{
                '& .MuiOutlinedInput-root': {
                  p: 0,
                  '& .MuiAutocomplete-tag': {
                    m: 1
                  },
                  '& fieldset': {
                    display: 'none'
                  },
                  '& .MuiAutocomplete-endAdornment': {
                    display: 'none'
                  },
                  '& .MuiAutocomplete-popupIndicator': {
                    display: 'none'
                  }
                }
              }}
            />
          </FormControl>
        </Box>
        <Box sx={{ p: 2.5 }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              {' '}
              {formik.touched && errors.submit && (
                <FormHelperText error sx={{ mt: 2 }}>
                  {errors.submit}
                </FormHelperText>
              )}
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button type="submit" fullWidth variant="contained" color="primary" disabled={isSubmitting}>
                Save Changes
                {isSubmitting && <CircularProgress size="1rem" sx={{ ml: 2 }} />}
              </Button>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button type="reset" fullWidth variant="outlined" color="secondary" onClick={() => formik.resetForm()}>
                Reset Form
              </Button>
            </Grid>
          </Grid>
        </Box>
      </form>
    </MainCard>
  );
}

import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import useAuth from 'hooks/useAuth';
// material-ui components
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CardHeader from '@mui/material/CardHeader';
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
import { Autocomplete, Chip, CircularProgress } from '@mui/material';
import OutlinedInput from '@mui/material/OutlinedInput';
import Typography from '@mui/material/Typography';
import { CloseOutlined } from '@ant-design/icons';
import MainCard from 'components/MainCard';
import SearchStaff from './SearchStaff';
import { SearchStaffResult } from './SearchStaff';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import UserMgtApis from '../UserMgtApis';
import { openSnackbar } from 'api/snackbar';

export default function CreateUserForm() {
  const inputRef = useOutletContext();
  const [roles, setRoles] = useState([]);
  const [searchResult, setSearchResult] = useState(false);
  const [touchedSearch, setTouchedSearch] = useState(false);
  const [adSearchIsLoading, setAdSearchIsLoading] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [sections, setSections] = useState([]);
  const { user } = useAuth();
  const [isDivisionLoading, setIsDivisionLoading] = useState(false);
  const [isSectionLoading, setIsSectionLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      username: '',
      roles: [],
      departmentId: '',
      divisionId: '',
      sectionId: '',
      submit: null
    },
    validationSchema: Yup.object().shape({
      username: '',
      departmentId: Yup.string().required('Department is required'),
      divisionId: Yup.string().required('Division is required'),
      sectionId: Yup.string().required('Section is required')
    }),
    onSubmit: async (values, { setErrors, setStatus, setSubmitting, resetForm }) => {
      try {
        let apiData = { ...values };
        apiData.username = searchResult.userName;
        apiData.roles = values.roles.map((role) => {
          return role.name;
        });

        console.log(' apiData ', apiData);
        let response = await UserMgtApis.createUser(apiData);

        if (response?.status === 200) {
          openSnackbar({
            open: true,
            message: 'User Registered successfully', // Fallback for error message
            variant: 'alert',
            alert: {
              color: 'success',
              sx: { padding: '30px' }
            }
          });
          resetForm(); // This will now be executed after the snackbar opens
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
        let data = { isDeleted: false, fieldName: 'Department' };
        const result = await IntegrityRiskProfileApis.fetchMenuItems(data, { signal: controller.signal });
        setDepartments(result);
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
    let departmentId = formik.values.departmentId;
    if (!departmentId) return;
    formik.setFieldValue('divisionId', '');
    formik.setFieldValue('sectionId', '');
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
    <MainCard content={false} title="Personal Information" sx={{ '& .MuiInputLabel-root': { fontSize: '0.875rem' } }}>
      <Box sx={{ p: 2.5 }}>
        <Stack>
          <SearchStaff
            setSearchResult={setSearchResult}
            touchedSearch={touchedSearch}
            setTouchedSearch={setTouchedSearch}
            searchResult={searchResult}
            adSearchIsLoading={adSearchIsLoading}
            setAdSearchIsLoading={setAdSearchIsLoading}
          />
          {searchResult && <SearchStaffResult searchResult={searchResult} />}
        </Stack>
        <Divider sx={{ borderBottomWidth: 2, borderColor: 'black' }} />
      </Box>
      {searchResult && (
        <form noValidate onSubmit={handleSubmit}>
          <Divider />
          <Box sx={{ p: 2.5 }}>
            <Grid container spacing={3}>
              {/* Department */}
              <Grid item xs={12} sm={4}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="departmentId-select">Select Department</InputLabel>
                  <FormControl fullWidth>
                    <Select
                      id="departmentId-select"
                      displayEmpty
                      value={values.departmentId}
                      onChange={handleChange}
                      name="departmentId"
                      onBlur={handleBlur}
                      size="small"
                      input={<OutlinedInput id="select-departmentId" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Department</Typography>;
                        }
                        const selectedDepartment = departments.find((item) => item.id === selected);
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
              <Grid item xs={12} sm={3}>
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
                      {...getFieldProps('divisionId')}
                      onChange={(event) => setFieldValue('divisionId', event.target.value)}
                      input={<OutlinedInput id="select-divisionId" placeholder="Select Division" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Division</Typography>;
                        }
                        const selectedDivision = divisions.find((item) => item['id'] === selected);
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
              <Grid item xs={12} sm={3}>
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
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Section</Typography>;
                        }
                        const selectedSection = sections.find((item) => item['id'] === selected);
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

              {/* Division */}
              <Grid item xs={12} sm={4}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="divisionId-select">Select Division</InputLabel>
                  <FormControl fullWidth>
                    <Select
                      id="divisionId-select"
                      displayEmpty
                      value={values.divisionId}
                      onChange={handleChange}
                      name="divisionId"
                      onBlur={handleBlur}
                      size="small"
                      input={<OutlinedInput id="select-divisionId" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Division</Typography>;
                        }
                        const selectedDivision = divisions.find((item) => item.id === selected);
                        return <Typography variant="subtitle2">{selectedDivision ? selectedDivision.fieldValue : ''}</Typography>;
                      }}
                    >
                      {divisions.map((division) => (
                        <MenuItem key={division.id} value={division.id}>
                          <ListItemText primary={division.fieldValue} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.divisionId && errors.divisionId && <FormHelperText error>{errors.divisionId}</FormHelperText>}
                </Stack>
              </Grid>

              {/* Section */}
              <Grid item xs={12} sm={4}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="sectionId-select">Select Section</InputLabel>
                  <FormControl fullWidth>
                    <Select
                      id="sectionId-select"
                      displayEmpty
                      value={values.sectionId}
                      onChange={handleChange}
                      name="sectionId"
                      onBlur={handleBlur}
                      size="small"
                      input={<OutlinedInput id="select-sectionId" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Section</Typography>;
                        }
                        const selectedSection = sections.find((item) => item.id === selected);
                        return <Typography variant="subtitle2">{selectedSection ? selectedSection.fieldValue : ''}</Typography>;
                      }}
                    >
                      {sections.map((section) => (
                        <MenuItem key={section.id} value={section.id}>
                          <ListItemText primary={section.fieldValue} />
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
                value={values.roles}
                onChange={(event, newValue) => {
                  const validSelection = newValue.map((role) => roles.find((opt) => opt.id === role.id));
                  setFieldValue('roles', validSelection);
                }}
                renderInput={(params) => <TextField {...params} name="roles" placeholder="Add Roles" />}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={index}
                      label={option.name}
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
      )}
    </MainCard>
  );
}

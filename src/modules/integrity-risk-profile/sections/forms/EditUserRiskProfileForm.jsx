import MainCard from 'components/MainCard';
import React from 'react';
import SearchBar from '../SearchBar/SearchBar';
import { SearchResultList } from '../SearchBar/SearchResultList';
import { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import * as Yup from 'yup';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';

import { useFormik } from 'formik';
import useAuth from 'hooks/useAuth';

import AnimateButton from 'components/@extended/AnimateButton';
import { Autocomplete, Box, Chip, CircularProgress, Divider, TextField } from '@mui/material';
import { openSnackbar } from 'api/snackbar';
import { CloseOutlined } from '@ant-design/icons';

function EditUserRiskProfileForm({ profile }) {
  const [searchResult, setSearchResult] = useState();
  const [touchedSearch, setTouchedSearch] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [sections, setSections] = useState([]);
  const [ranks, setStaffRank] = useState([]);
  const { user } = useAuth();
  const [isDivisionLoading, setIsDivisionLoading] = useState(false);
  const [isSectionLoading, setIsSectionLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adSearchIsLoading, setAdSearchIsLoading] = useState(false);

  const profilingSchema = Yup.object().shape({
    departmentId: Yup.string().required('Department is required'),
    divisionId: Yup.string().required('Division is required'),
    sectionId: Yup.string().required('Section is required'),
    staffRankId: Yup.string().required('Rank is required')
  });
  const updatedFormData = { ...profile };
  updatedFormData.integrityRiskProfileId = profile.integrityRiskProfileId;
  updatedFormData.isDeleted = false;
  updatedFormData.submittedBy = user?.name;
  updatedFormData.submittedTo = searchResult?.userName;

  const formik = useFormik({
    initialValues: updatedFormData,
    validationSchema: profilingSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        let formData = { ...values };
        setIsSubmitting(true);
        IntegrityRiskProfileApis.updateUserRiskProfile(formData)
          .then(() => {
            openSnackbar({
              open: true,
              message: 'Risk Profile Updated Successfully',
              variant: 'alert',
              alert: {
                color: 'success'
              }
            });
            window.location.reload();
          })
          .catch((error) => {
            let message = '';
            if (typeof error === 'object' && error?.errorMessage) {
              message = error?.errorMessage;
            } else if (typeof error === 'string') {
              message = error;
            } else {
              message = 'An error occurred';
            }
            setIsSubmitting(false);
            openSnackbar({
              open: true,
              message: message,
              variant: 'alert',
              anchorOrigin: { vertical: 'top', horizontal: 'center' },
              alert: {
                color: 'error',
                severity: 'error'
              }
            });
          });
      } catch (error) {
        setIsSubmitting(false);
      }
    }
  });
  console.log('searchResult', searchResult);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false, fieldName: 'Department', pageSize: 100 };
        const result = await IntegrityRiskProfileApis.fetchMenuItems(data, { signal: controller.signal });
        setDepartments(result);
      } catch (error) {
        if (error.name === 'AbortError') {
        } else {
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
        let data = { isDeleted: false, fieldName: 'Division', parentId: formik.values.departmentId, pageSize: 100 };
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
        let data = { isDeleted: false, fieldName: 'Section', parentId: formik.values.divisionId, pageSize: 100 };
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

  useEffect(() => {
    let data = { isDeleted: false, fieldName: 'StaffRank', pageSize: 100 };
    //fetch Staff Rank
    IntegrityRiskProfileApis.fetchMenuItems(data).then((result) => {
      setStaffRank(result);
    });
  }, []);

  const { errors, touched, getFieldProps, setFieldValue } = formik;
  return (
    <MainCard title="Staff Profiling Form">
      <Stack spacing={0}>
        <SearchBar
          setSearchResult={setSearchResult}
          touchedSearch={touchedSearch}
          setTouchedSearch={setTouchedSearch}
          searchResult={searchResult}
          adSearchIsLoading={adSearchIsLoading}
          setAdSearchIsLoading={setAdSearchIsLoading}
        />
        {searchResult && <SearchResultList searchResult={searchResult} />}
      </Stack>
      <Divider sx={{ borderBottomWidth: 2, borderColor: 'black' }} />
      {searchResult && (
        <form onSubmit={formik.handleSubmit}>
          <Typography variant="body1" textAlign="left" mt={4} style={{ fontSize: '18px' }}>
            <strong>Enter Your Personal Details:</strong>
          </Typography>
          <br />
          <Grid container spacing={3}>
            {/* Rank */}
            <Grid item xs={12} sm={3}>
              <Stack spacing={1}>
                <InputLabel sx={{ textAlign: 'left' }}> Your Rank (As per PM Contract) </InputLabel>
                <FormControl fullWidth>
                  <Select
                    id="staffRankId-select"
                    displayEmpty
                    size={'small'}
                    {...getFieldProps('staffRankId')}
                    onChange={(event) => setFieldValue('staffRankId', event.target.value)}
                    input={<OutlinedInput id="select-staffRankId" placeholder="Select Rank" />}
                    renderValue={(selected) => {
                      if (!selected) {
                        return <Typography variant="subtitle1">Select Rank</Typography>;
                      }
                      const selectedRank = ranks.find((item) => item['id'] === selected);
                      return <Typography variant="subtitle2">{selectedRank ? selectedRank.fieldValue : ''}</Typography>;
                    }}
                  >
                    {ranks?.map((column) => (
                      <MenuItem key={column['id']} value={column['id']}>
                        <ListItemText primary={column.fieldValue} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {touched.staffRankId && errors.staffRankId && <FormHelperText error>{errors.staffRankId}</FormHelperText>}
              </Stack>
            </Grid>

            {/* Department */}
            <Grid item xs={12} sm={3}>
              <Stack spacing={1}>
                <InputLabel sx={{ textAlign: 'left' }}> Select Department: </InputLabel>
                <FormControl fullWidth>
                  <Select
                    id="departmentId-select"
                    displayEmpty
                    {...getFieldProps('departmentId')}
                    onChange={formik.handleChange}
                    size={'small'}
                    input={<OutlinedInput id="select-departmentId" placeholder="Select Department" />}
                    renderValue={(selected) => {
                      if (!selected) {
                        return <Typography variant="subtitle1">Select Department</Typography>;
                      }
                      const selectedDepartment = departments.find((item) => item['id'] === selected);
                      return <Typography variant="subtitle2">{selectedDepartment ? selectedDepartment.fieldValue : ''}</Typography>;
                    }}
                  >
                    {departments?.map((column) => (
                      <MenuItem key={column['id']} value={column['id']}>
                        <ListItemText primary={column.fieldValue} />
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
                  </Box>{' '}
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
                <FormControl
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
                    size="small"
                    id="claims-autocomplete"
                    options={sections}
                    getOptionLabel={(option) => {
                      console.log(' option ', option);
                      return option ? option.fieldValue : '';
                    }}
                    value={formik.values?.section || ''}
                    onChange={(event, newValue) => {
                      setFieldValue('section', newValue); // Handle null case
                      setFieldValue('sectionId', newValue?.id); // Handle null case
                    }}
                    isOptionEqualToValue={(option, value) => {
                      return option === value;
                    }} // Adjust as necessary for your data structure
                    renderInput={(params) => <TextField {...params} name="roles" placeholder="Select A Section" />}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => {
                        console.log('option ===  ', option, index);
                        return (
                          <Chip
                            {...getTagProps({ index })}
                            key={index}
                            label={JSON.stringify(option)} // Assuming option is a string, adjust if needed
                            deleteIcon={<CloseOutlined style={{ fontSize: '0.75rem' }} />}
                            sx={{ color: 'text.primary' }}
                          />
                        );
                      })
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
                {/* <FormControl fullWidth>
                  <Select
                    id="sectionId-select"
                    displayEmpty
                    size={'small'}
                    {...getFieldProps('sectionId')}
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
                </FormControl> */}
                {touched.sectionId && errors.sectionId && <FormHelperText error>{errors.sectionId}</FormHelperText>}
              </Stack>
            </Grid>

            {/* Submit button */}
            <Grid item xs={12}>
              <Stack direction="row" justifyContent="flex-end">
                <AnimateButton>
                  <Button variant="contained" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Update'}
                  </Button>
                </AnimateButton>
              </Stack>
            </Grid>
          </Grid>
        </form>
      )}
    </MainCard>
  );
}

export default EditUserRiskProfileForm;

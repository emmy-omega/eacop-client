import MainCard from 'components/MainCard';
import React from 'react';
import SearchBar from '../SearchBar/SearchBar';
import { SearchResultList } from '../SearchBar/SearchResultList';
import { useState } from 'react';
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

import { useFormik } from 'formik';

import AnimateButton from 'components/@extended/AnimateButton';
import { Card } from '@mui/material';
const getInitialValues = (profilingValues) => {
  const newProfilingValues = {
    department: '',
    division: '',
    section: '',
    rank: '',
    reportsTo: ''
  };

  if (profilingValues) {
    return _.merge({}, newProfilingValues, profilingValues);
  }

  return newProfilingValues;
};

const departments = [
  { value: 1, label: 'ITID' },
  { value: 2, label: 'CGO' },
  { value: 3, label: 'CSD' },
  { value: 4, label: 'Customs' },
  { value: 5, label: 'DT' },
  { value: 6, label: 'TID' },
  { value: 7, label: 'IA' }
];

const divisions = [
  { value: 1, label: 'EA' },
  { value: 2, label: 'I/O' },
  { value: 3, label: 'EUS' },
  { value: 4, label: 'SECURITY' },
  { value: 5, label: 'CITI’s Office' },
  { value: 6, label: 'IT Data Innovation' },
  { value: 7, label: 'Project Management' }
];

const sections = [
  { value: 1, label: 'Testing 1' },
  { value: 2, label: 'Testing 2' },
  { value: 3, label: 'Testing 3' },
  { value: 4, label: 'Testing 4' },
  { value: 5, label: 'Testing 5' },
  { value: 6, label: 'Testing 6' },
  { value: 7, label: 'Testing 7' }
];

const ranks = [
  { value: 1, label: 'Officer' },
  { value: 2, label: 'Admin Officer' },
  { value: 3, label: 'Fleet Assistant' },
  { value: 4, label: 'Office Assistant' },
  { value: 5, label: 'Short Term Employee' }
];

function StaffProfilingForm({ profilingValues }) {
  const [searchResult, setSearchResult] = useState(null);
  const [touchedSearch, setTouchedSearch] = useState(false);

  const profilingSchema = Yup.object().shape({
    department: Yup.string().required('Department is required'),
    division: Yup.string().required('Division is required'),
    section: Yup.string().required('Section is required'),
    rank: Yup.string().required('Rank is required')
  });

  const formik = useFormik({
    initialValues: getInitialValues(profilingValues),
    validationSchema: profilingSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        setSubmitting(true);
        console.log('Form values:', values);
        setSubmitting(false);
        alert('Form submitted successfully!');
      } catch (error) {
        console.error('Form submission error:', error);
        setSubmitting(false);
      }
    }
  });
  const { errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  return (
    <MainCard sx={{ textAlign: 'center' }} title="Staff Profiling Form">
      <SearchBar setSearchResult={setSearchResult} touchedSearch={touchedSearch} setTouchedSearch={setTouchedSearch} />
      {searchResult && <SearchResultList searchResult />}
      {!searchResult && touchedSearch && <span className="text-danger"> No Results Found</span>}
      {searchResult && (
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={2}>
            {JSON.stringify(searchResult)}

            {/* Department */}
            <Grid item xs={12}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <InputLabel> Select Department: </InputLabel>
                </Grid>
                <Grid item xs={12} sm={8}>
                  <FormControl fullWidth>
                    <Select
                      id="department-select"
                      displayEmpty
                      {...getFieldProps('department')}
                      onChange={formik.handleChange}
                      input={<OutlinedInput id="select-department" placeholder="Select Department" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Department</Typography>;
                        }
                        const selectedDepartment = departments.find((item) => item.value === Number(selected));
                        return <Typography variant="subtitle2">{selectedDepartment ? selectedDepartment.label : 'ITID'}</Typography>;
                      }}
                    >
                      {departments.map((column) => (
                        <MenuItem key={column.value} value={column.value}>
                          <ListItemText primary={column.label} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.department && errors.department && <FormHelperText error>{errors.department}</FormHelperText>}
                </Grid>
              </Grid>
            </Grid>

            {/* Division */}
            <Grid item xs={12}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <InputLabel> Select Division: </InputLabel>
                </Grid>
                <Grid item xs={12} sm={8}>
                  <FormControl fullWidth>
                    <Select
                      id="division-select"
                      displayEmpty
                      {...getFieldProps('division')}
                      onChange={(event) => setFieldValue('division', event.target.value)}
                      input={<OutlinedInput id="select-division" placeholder="Select Division" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Division</Typography>;
                        }
                        const selectedDivision = divisions.find((item) => item.value === Number(selected));
                        return <Typography variant="subtitle2">{selectedDivision ? selectedDivision.label : 'EA'}</Typography>;
                      }}
                    >
                      {divisions.map((column) => (
                        <MenuItem key={column.value} value={column.value}>
                          <ListItemText primary={column.label} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.division && errors.division && <FormHelperText error>{errors.division}</FormHelperText>}
                </Grid>
              </Grid>
            </Grid>

            {/* Section */}
            <Grid item xs={12}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <InputLabel> Select Section: </InputLabel>
                </Grid>
                <Grid item xs={12} sm={8}>
                  <FormControl fullWidth>
                    <Select
                      id="section-select"
                      displayEmpty
                      {...getFieldProps('section')}
                      onChange={(event) => setFieldValue('section', event.target.value)}
                      input={<OutlinedInput id="select-section" placeholder="Select Section" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Section</Typography>;
                        }
                        const selectedSection = sections.find((item) => item.value === Number(selected));
                        return <Typography variant="subtitle2">{selectedSection ? selectedSection.label : 'ITID'}</Typography>;
                      }}
                    >
                      {sections.map((column) => (
                        <MenuItem key={column.value} value={column.value}>
                          <ListItemText primary={column.label} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.section && errors.section && <FormHelperText error>{errors.section}</FormHelperText>}
                </Grid>
              </Grid>
            </Grid>

            {/* Rank */}
            <Grid item xs={12}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <InputLabel> Select Rank: </InputLabel>
                </Grid>
                <Grid item xs={12} sm={8}>
                  <FormControl fullWidth>
                    <Select
                      id="rank-select"
                      displayEmpty
                      {...getFieldProps('rank')}
                      onChange={(event) => setFieldValue('rank', event.target.value)}
                      input={<OutlinedInput id="select-rank" placeholder="Select Rank" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Rank</Typography>;
                        }
                        const selectedRank = ranks.find((item) => item.value === Number(selected));
                        return <Typography variant="subtitle2">{selectedRank ? selectedRank.label : 'ITID'}</Typography>;
                      }}
                    >
                      {ranks.map((column) => (
                        <MenuItem key={column.value} value={column.value}>
                          <ListItemText primary={column.label} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.rank && errors.rank && <FormHelperText error>{errors.rank}</FormHelperText>}
                </Grid>
              </Grid>
            </Grid>

            {/* Submit button */}
            <Grid item xs={12}>
              <Stack direction="row" justifyContent="flex-end">
                <AnimateButton>
                  <Button variant="contained" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit'}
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

export default StaffProfilingForm;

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
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';

import { useFormik } from 'formik';
import useAuth from 'hooks/useAuth';

import AnimateButton from 'components/@extended/AnimateButton';
import { Card } from '@mui/material';
const getInitialValues = (profilingValues) => {
  const newProfilingValues = {
    departmentId: '',
    divisionId: '',
    sectionId: '',
    staffRankId: ''
  };

  if (profilingValues) {
    return _.merge({}, newProfilingValues, profilingValues);
  }

  return newProfilingValues;
};

console.log(' ');

const departments = [
  {
    id: 1,
    parentId: null,
    fieldName: 'Department',
    fieldValue: 'Domestic Taxes Department',
    fieldDesc: 'Department',
    createdAt: '2024-04-29T08:38:02.3211',
    lastUpdatedAt: null,
    isDeleted: false
  },
  {
    id: 2,
    parentId: null,
    fieldName: 'Department',
    fieldValue: 'Information Technology and Innovation Department',
    fieldDesc: 'Department',
    createdAt: '2024-04-29T08:38:57.8905844',
    lastUpdatedAt: null,
    isDeleted: false
  },
  {
    id: 3,
    parentId: null,
    fieldName: 'Department',
    fieldValue: 'Customs Department',
    fieldDesc: 'Department',
    createdAt: '2024-05-02T16:52:39.8410911',
    lastUpdatedAt: null,
    isDeleted: false
  },
  {
    id: 4,
    parentId: null,
    fieldName: 'Department',
    fieldValue: "Commisioner General's Office",
    fieldDesc: 'Department',
    createdAt: '2024-05-03T08:49:42.579648',
    lastUpdatedAt: null,
    isDeleted: false
  }
];

const divisions = [
  {
    id: 1014,
    parentId: 2,
    fieldName: 'Division',
    fieldValue: 'Enterprise Architecture',
    fieldDesc: 'Division',
    createdAt: '2024-09-05T22:58:03.8464135',
    lastUpdatedAt: null,
    isDeleted: false
  }
];

const sections = [
  {
    id: 1015,
    parentId: 1014,
    fieldName: 'Section',
    fieldValue: 'Software Engineering',
    fieldDesc: 'Section',
    createdAt: '2024-09-05T22:58:53.7740462',
    lastUpdatedAt: null,
    isDeleted: false
  }
];

const ranks = [
  {
    id: 1009,
    parentId: null,
    fieldName: 'StaffRank',
    fieldValue: 'Officer',
    fieldDesc: 'StaffRank',
    createdAt: '2024-09-05T22:54:30.2780405',
    lastUpdatedAt: null,
    isDeleted: false
  },
  {
    id: 1010,
    parentId: null,
    fieldName: 'StaffRank',
    fieldValue: 'Supervisor',
    fieldDesc: 'StaffRank',
    createdAt: '2024-09-05T22:54:54.9438557',
    lastUpdatedAt: null,
    isDeleted: false
  },
  {
    id: 1011,
    parentId: null,
    fieldName: 'StaffRank',
    fieldValue: 'Manager',
    fieldDesc: 'StaffRank',
    createdAt: '2024-09-05T22:55:07.6612886',
    lastUpdatedAt: null,
    isDeleted: false
  },
  {
    id: 1012,
    parentId: null,
    fieldName: 'StaffRank',
    fieldValue: 'Assistant Commissioner',
    fieldDesc: 'StaffRank',
    createdAt: '2024-09-05T22:55:37.65876',
    lastUpdatedAt: null,
    isDeleted: false
  },
  {
    id: 1013,
    parentId: null,
    fieldName: 'StaffRank',
    fieldValue: 'Commissioner',
    fieldDesc: 'StaffRank',
    createdAt: '2024-09-05T22:55:42.7575351',
    lastUpdatedAt: null,
    isDeleted: false
  }
];

function StaffProfilingForm({ profilingValues }) {
  const [searchResult, setSearchResult] = useState(null);
  const [touchedSearch, setTouchedSearch] = useState(false);

  const { user } = useAuth();

  const profilingSchema = Yup.object().shape({
    departmentId: Yup.string().required('Department is required'),
    divisionId: Yup.string().required('Division is required'),
    sectionId: Yup.string().required('Section is required'),
    staffRankId: Yup.string().required('Rank is required')
  });

  const form_initial_data = getInitialValues(profilingValues);
  form_initial_data.submittedBy = user?.name;
  const formik = useFormik({
    initialValues: form_initial_data,
    validationSchema: profilingSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        values.submittedTo = searchResult.userName;

        console.log(' searchResult', searchResult);
        IntegrityRiskProfileApis.createProfile(values)
          .then((result) => {
            console.log(' result of create profile ', result);
          })
          .catch(() => {});
        alert(' caksnkjankjxnkjsnkxansc ');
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
  const { errors, touched, isSubmitting, getFieldProps, setFieldValue } = formik;

  return (
    <MainCard sx={{ textAlign: 'center' }} title="Staff Profiling Form">
      <SearchBar setSearchResult={setSearchResult} touchedSearch={touchedSearch} setTouchedSearch={setTouchedSearch} />
      {searchResult && <SearchResultList searchResult={searchResult} />}
      {!searchResult && touchedSearch && <span className="text-danger"> No Results Found</span>}
      {searchResult && (
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={2}>
            {/* Department */}
            <Grid item xs={12}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <InputLabel> Select Department: </InputLabel>
                </Grid>
                <Grid item xs={12} sm={8}>
                  <FormControl fullWidth>
                    <Select
                      id="departmentId-select"
                      displayEmpty
                      {...getFieldProps('departmentId')}
                      onChange={formik.handleChange}
                      input={<OutlinedInput id="select-departmentId" placeholder="Select Department" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Department</Typography>;
                        }
                        const selectedDepartment = departments.find((item) => item['id'] === selected);
                        return <Typography variant="subtitle2">{selectedDepartment ? selectedDepartment.fieldValue : 'ITID'}</Typography>;
                      }}
                    >
                      {departments.map((column) => (
                        <MenuItem key={column['id']} value={column['id']}>
                          <ListItemText primary={column.fieldValue} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.departmentId && errors.departmentId && <FormHelperText error>{errors.departmentId}</FormHelperText>}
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
                      id="divisionId-select"
                      displayEmpty
                      {...getFieldProps('divisionId')}
                      onChange={(event) => setFieldValue('divisionId', event.target.value)}
                      input={<OutlinedInput id="select-divisionId" placeholder="Select Division" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Division</Typography>;
                        }
                        const selectedDivision = divisions.find((item) => item['id'] === selected);
                        return <Typography variant="subtitle2">{selectedDivision ? selectedDivision.fieldValue : 'EA'}</Typography>;
                      }}
                    >
                      {divisions.map((column) => (
                        <MenuItem key={column['id']} value={column['id']}>
                          <ListItemText primary={column.fieldValue} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.divisionId && errors.divisionId && <FormHelperText error>{errors.divisionId}</FormHelperText>}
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
                      id="sectionId-select"
                      displayEmpty
                      {...getFieldProps('sectionId')}
                      onChange={(event) => setFieldValue('sectionId', event.target.value)}
                      input={<OutlinedInput id="select-sectionId" placeholder="Select Section" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Section</Typography>;
                        }
                        const selectedSection = sections.find((item) => item['id'] === selected);
                        return <Typography variant="subtitle2">{selectedSection ? selectedSection.fieldValue : 'ITID'}</Typography>;
                      }}
                    >
                      {sections.map((column) => (
                        <MenuItem key={column['id']} value={column['id']}>
                          <ListItemText primary={column.fieldValue} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.sectionId && errors.sectionId && <FormHelperText error>{errors.sectionId}</FormHelperText>}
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
                      id="staffRankId-select"
                      displayEmpty
                      {...getFieldProps('staffRankId')}
                      onChange={(event) => setFieldValue('staffRankId', event.target.value)}
                      input={<OutlinedInput id="select-staffRankId" placeholder="Select Rank" />}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Typography variant="subtitle1">Select Rank</Typography>;
                        }
                        const selectedRank = ranks.find((item) => item['id'] === selected);
                        return <Typography variant="subtitle2">{selectedRank ? selectedRank.fieldValue : 'ITID'}</Typography>;
                      }}
                    >
                      {ranks.map((column) => (
                        <MenuItem key={column['id']} value={column['id']}>
                          <ListItemText primary={column.fieldValue} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {touched.staffRankId && errors.staffRankId && <FormHelperText error>{errors.staffRankId}</FormHelperText>}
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

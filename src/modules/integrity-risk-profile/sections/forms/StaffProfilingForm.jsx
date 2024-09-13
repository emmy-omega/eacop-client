import MainCard from 'components/MainCard';
import React from 'react';
import SearchBar from '../SearchBar/SearchBar';
import { SearchResultList } from '../SearchBar/SearchResultList';
import { useState, useEffect } from 'react';
// import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import * as Yup from 'yup';
// import FormControl from '@mui/material/FormControl';
// import FormHelperText from '@mui/material/FormHelperText';
// import InputLabel from '@mui/material/InputLabel';
// import ListItemText from '@mui/material/ListItemText';
// import MenuItem from '@mui/material/MenuItem';
// import OutlinedInput from '@mui/material/OutlinedInput';
// import Select from '@mui/material/Select';
// import Typography from '@mui/material/Typography';
// import Button from '@mui/material/Button';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';

import { useFormik } from 'formik';
import useAuth from 'hooks/useAuth';

// import AnimateButton from 'components/@extended/AnimateButton';
// import { Box, CircularProgress, Divider } from '@mui/material';
import { Divider } from '@mui/material';
import { openSnackbar } from 'api/snackbar';
import { useNavigate } from 'react-router';
import UserProfileFilterForm from './UserProfileFilterForm';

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

function StaffProfilingForm({ profilingValues }) {
  const [searchResult, setSearchResult] = useState(null);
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
  const navigation = useNavigate();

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
    onSubmit: async (values) => {
      try {
        values.submittedTo = searchResult.userName;
        setIsSubmitting(true);
        IntegrityRiskProfileApis.createProfile(values)
          .then((result) => {
            navigation(`/integrity-risk-profile/identify-integrity-risk/${result?.data?.integrityRiskProfileId}`);
            setIsSubmitting(false);
          })
          .catch((error) => {
            setIsSubmitting(false);
            openSnackbar({
              open: true,
              message: error?.response?.data || error || 'Error occured',
              variant: 'alert',

              alert: {
                color: 'error'
              }
            });
          });
      } catch (error) {
        setIsSubmitting(false);
      }
    }
  });

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false, fieldName: 'Department' };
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

  useEffect(() => {
    let data = { isDeleted: false, fieldName: 'StaffRank', pageSize: 100 };
    //fetch Staff Rank
    IntegrityRiskProfileApis.fetchMenuItems(data).then((result) => {
      setStaffRank(result);
    });
  }, []);

  // const { errors, touched, getFieldProps, setFieldValue } = formik;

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
        <UserProfileFilterForm
          formTitle={'Enter Your Personal Details:'}
          buttonLabel={'Next'}
          formik={formik}
          departments={departments}
          divisions={divisions}
          sections={sections}
          ranks={ranks}
          isDivisionLoading={isDivisionLoading}
          isSectionLoading={isSectionLoading}
          isSubmitting={isSubmitting}
          setFieldValue={formik.setFieldValue}
        />
      )}
    </MainCard>
  );
}

export default StaffProfilingForm;

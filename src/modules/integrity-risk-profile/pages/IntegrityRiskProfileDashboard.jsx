//import MainCard from 'components/MainCard';
import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
// import UserProfileFilterForm from '../sections/forms/UserProfileFilterForm';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
// import StaffRiskSubmissionsSummaryTable from '../sections/tables/StaffRiskSubmissionsSummaryTable';
import _ from 'lodash';
import ReportFilterForm from '../sections/forms/ReportFilterForm';
import { Grid, Stack } from '@mui/material';

const getInitialValues = (profilingValues) => {
  const newProfilingValues = {
    departmentId: ''
    // divisionId: '',
    // sectionId: '',
    // staffRankId: ''
  };

  if (profilingValues) {
    return _.merge({}, newProfilingValues, profilingValues);
  }

  return newProfilingValues;
};

function IntegrityRiskProfileDashboard(profilingValues) {
  const [departments, setDepartments] = useState([]);
  // const [divisions, setDivisions] = useState([]);
  // const [sections, setSections] = useState([]);
  // const [ranks, setStaffRank] = useState([]);
  // const [isDivisionLoading, setIsDivisionLoading] = useState(false);
  // const [isSectionLoading, setIsSectionLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [staffSubmissionList, setStaffSubmissionList] = useState([]);

  const profilingSchema = Yup.object().shape({
    departmentId: Yup.string().required('Department is required')
    // divisionId: Yup.string().required('Division is required'),
    // sectionId: Yup.string().required('Section is required'),
    // staffRankId: Yup.string().required('Rank is required')
  });

  const form_initial_data = getInitialValues(profilingValues);

  const formik = useFormik({
    initialValues: form_initial_data,
    validationSchema: profilingSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      console.log('be still....', values);
      try {
        setIsSubmitting(true);
        IntegrityRiskProfileApis.getIntegrityRiskReportData(values.departmentId) //values.divisionId, values.sectionId
          .then((result) => {
            //navigation(`/integrity-risk-profile/identify-integrity-risk/${result?.data?.integrityRiskProfileId}`);
            console.log('Report List Success:', result);
            //setStaffSubmissionList(result);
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

  // Handle fetching department list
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

  // Handle fetching Division List
  // useEffect(() => {
  //   let departmentId = formik.values.departmentId;
  //   if (!departmentId) return;
  //   formik.setFieldValue('divisionId', '');
  //   formik.setFieldValue('sectionId', '');
  //   setIsDivisionLoading(true);
  //   const controller = new AbortController();
  //   const fetchData = async () => {
  //     try {
  //       let data = { isDeleted: false, fieldName: 'Division', parentId: formik.values.departmentId };
  //       const result = await IntegrityRiskProfileApis.fetchMenuItems(data, { signal: controller.signal });
  //       setDivisions(result);
  //       setIsDivisionLoading(false);
  //     } catch (error) {
  //       if (error.name === 'AbortError') {
  //         console.log('Fetch aborted');
  //       } else {
  //         setIsDivisionLoading(false);
  //         console.error(error);
  //       }
  //     }
  //   };

  //   fetchData();

  //   return () => {
  //     controller.abort(); // Clean up on unmount or when dependencies change
  //   };
  // }, [formik.values.departmentId]);

  // Handle fetching  Section List
  // useEffect(() => {
  //   let divisionId = formik.values.divisionId;
  //   if (!divisionId) return;
  //   formik.setFieldValue('sectionId', '');
  //   setIsSectionLoading(true);
  //   const controller = new AbortController();
  //   const fetchData = async () => {
  //     try {
  //       let data = { isDeleted: false, fieldName: 'Section', parentId: formik.values.divisionId };
  //       const result = await IntegrityRiskProfileApis.fetchMenuItems(data, { signal: controller.signal });
  //       setSections(result);
  //       setIsSectionLoading(false);
  //     } catch (error) {
  //       if (error.name === 'AbortError') {
  //         console.log('Fetch aborted');
  //       } else {
  //         setIsSectionLoading(false);
  //         console.error(error);
  //       }
  //     }
  //   };

  //   fetchData();

  //   return () => {
  //     controller.abort(); // Clean up on unmount or when dependencies change
  //   };
  // }, [formik.values.divisionId]);

  // Handle fetching Rank List
  // useEffect(() => {
  //   let data = { isDeleted: false, fieldName: 'StaffRank', pageSize: 100 };
  //   //fetch Staff Rank
  //   IntegrityRiskProfileApis.fetchMenuItems(data).then((result) => {
  //     setStaffRank(result);
  //   });
  // }, []);

  return (
    <>
      <Grid container rowSpacing={4.5} columnSpacing={3}>
        {/* <UserProfileFilterForm
        departments={departments}
        divisions={divisions}
        sections={sections}
        ranks={ranks}
        isDivisionLoading={isDivisionLoading}
        isSectionLoading={isSectionLoading}
        isSubmitting={isSubmitting}
        setFieldValue={formik.setFieldValue}
      /> */}

        <ReportFilterForm
          departments={departments}
          formTitle={'Filter Report Results:'}
          buttonLabel={'Run Report'}
          formik={formik}
          isSubmitting={isSubmitting}
        />
        <br />

        <Grid item xs={12} md={7} lg={3}>
          <Stack spacing={3}>
            {/* <LabelledTasks />
          <ReaderCard /> */}
          </Stack>
        </Grid>
        <Grid item xs={12} md={5} lg={6}>
          {/* <AcquisitionChannels /> */}
        </Grid>
      </Grid>
      {/* <StaffRiskSubmissionsSummaryTable staffList={staffSubmissionList} /> */}
    </>
  );
}

export default IntegrityRiskProfileDashboard;

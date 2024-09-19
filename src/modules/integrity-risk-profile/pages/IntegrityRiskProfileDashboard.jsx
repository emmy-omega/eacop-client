//import MainCard from 'components/MainCard';
import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
// import UserProfileFilterForm from '../sections/forms/UserProfileFilterForm';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
import StaffRiskSubmissionsSummaryTable from '../sections/tables/StaffRiskSubmissionsSummaryTable';
import _ from 'lodash';
import ReportFilterForm from '../sections/forms/ReportFilterForm';
import { Grid, Stack } from '@mui/material';
import IntegrityRiskSubmissionsCard from '../sections/widgets/reports/IntegrityRiskSubmissionsCard';
import PerformancePieChart from '../sections/widgets/reports/PerformancePieChart';
import MainCard from 'components/MainCard';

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

const pieChartOptions = {
  chart: {
    type: 'pie',
    width: 450,
    height: 450
  },
  //'Team C', 'Team D', 'Team E'
  labels: ['Team A', 'Team B'],
  legend: {
    show: true,
    fontFamily: `'Roboto', sans-serif`,
    offsetX: 10,
    offsetY: 10,
    labels: {
      useSeriesColors: false
    },
    markers: {
      width: 12,
      height: 12,
      radius: 5
    },
    itemMargin: {
      horizontal: 25,
      vertical: 4
    }
  },
  responsive: [
    {
      breakpoint: 450,
      chart: {
        width: 280,
        height: 280
      },
      options: {
        legend: {
          show: false,
          position: 'bottom'
        }
      }
    }
  ]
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
  const [actualSubmissions, setActualSubmissions] = useState();
  const [expectedSubmissions, setExpectedSubmissions] = useState(20);
  const [staffTotals, setStaffTotals] = useState([]);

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

  // Handle fetching staff totals
  useEffect(() => {
    const controller = new AbortController();
    const fetchStaffTotals = async () => {
      try {
        const result = await IntegrityRiskProfileApis.getStaffTotals({ signal: controller.signal });
        setStaffTotals(result);
      } catch (error) {
        if (error.name === 'AbortError') {
        } else {
          console.error(error);
        }
      }
    };

    fetchStaffTotals();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, []);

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
            setStaffSubmissionList(result.data);
            setActualSubmissions(result.total); //console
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
      <br />
      <Grid container rowSpacing={4.5} columnSpacing={2.5}>
        <Grid item xs={12} md={12} lg={12}>
          <MainCard title="Filter Report Results:">
            <Stack spacing={1}>
              <ReportFilterForm
                departments={departments}
                // formTitle={'Filter Report Results:'}
                buttonLabel={'Run'}
                formik={formik}
                isSubmitting={isSubmitting}
              />
            </Stack>
          </MainCard>
        </Grid>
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

        <Grid item xs={12} md={7} lg={4}>
          <MainCard title="Integrity Risk Submissions">
            <Stack spacing={3}>
              {/* Actual Submissions */}
              <IntegrityRiskSubmissionsCard title="Actual Submissions" submissions={actualSubmissions} bgColour="primary.main" />
              {/* Expected Submissions */}
              <IntegrityRiskSubmissionsCard title="Expected Submissions" submissions={expectedSubmissions} bgColour="black" />
            </Stack>
          </MainCard>
        </Grid>
        <Grid item xs={12} md={5} lg={3}>
          {/* Performance */}
          <MainCard title="Integrity Risk Submissions Performance">
            <IntegrityRiskSubmissionsCard
              title="Performance"
              submissions={`${(actualSubmissions / expectedSubmissions) * 100}%`}
              bgColour="warning.main"
            />
          </MainCard>
        </Grid>
        <Grid item xs={12} md={5} lg={5}>
          {/* Pie Chart */}
          <MainCard title="Performance Pie Chart">
            <PerformancePieChart pieChartOptions={pieChartOptions} />
          </MainCard>
        </Grid>

        <Grid item xs={12} md={5} lg={12}>
          {/* Pie Chart */}
          <MainCard title="Staff List">
            <StaffRiskSubmissionsSummaryTable staffList={staffSubmissionList} />
          </MainCard>
        </Grid>
      </Grid>
    </>
  );
}

export default IntegrityRiskProfileDashboard;

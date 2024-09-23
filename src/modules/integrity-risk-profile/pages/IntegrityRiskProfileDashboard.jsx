import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
import _ from 'lodash';
import ReportFilterForm from '../sections/forms/ReportFilterForm';
import { Grid, Stack } from '@mui/material';
import IntegrityRiskSubmissionsCard from '../sections/widgets/reports/IntegrityRiskSubmissionsCard';
import PerformancePieChart from '../sections/widgets/reports/PerformancePieChart';
import MainCard from 'components/MainCard';
import StaffRiskSubmissionsSummaryTable from '../sections/tables/StaffRiskSubmissionsSummaryTable';
import IntegrityRiskSubmissionsReport from '../sections/tables/IntegrityRiskSubmissionsReport';

const getInitialValues = (profilingValues) => {
  const newProfilingValues = {
    departmentId: ''
  };

  if (profilingValues) {
    return _.merge({}, newProfilingValues, profilingValues);
  }

  return newProfilingValues;
};

function IntegrityRiskProfileDashboard(profilingValues) {
  const [departments, setDepartments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('0'); // Set default to '0' on mount
  const [allDepartmentStatistics, setAllDepartmentStatistics] = useState([]);
  const [selectedDepartmentStatistics, setSelectedDepartmentStatistics] = useState({});
  const [staffList, setStaffList] = useState([]);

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

  // Fetch department statistics when `selectedDepartmentId` changes (on load and form submit)
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setIsSubmitting(true);
        const result = await IntegrityRiskProfileApis.getDepartmentStatistics();
        setAllDepartmentStatistics(result); // Update all department statistics

        const selectedDeptStats = result.find((dept) => dept.departmentId === selectedDepartmentId);
        setSelectedDepartmentStatistics(selectedDeptStats || {}); // Set selected department statistics
        setIsSubmitting(false);
      } catch (error) {
        setIsSubmitting(false);
        console.error('Error fetching statistics:', error);
      }
    };

    fetchStatistics();
  }, [selectedDepartmentId]); // Run on component load and whenever department is selected

  //Fetch staff list
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = {
          departmentId: selectedDepartmentId ? Number(selectedDepartmentId) : null,
          isSubmitted: true,
          isDeleted: false
        };
        const result = await IntegrityRiskProfileApis.getIntegrityRiskReportData(data, { signal: controller.signal });
        setStaffList(result.data);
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
  }, [selectedDepartmentId]);

  // console.log('staff in Departments', staffList);

  const profilingSchema = Yup.object().shape({
    departmentId: Yup.string().required('Department is required')
  });

  const form_initial_data = getInitialValues(profilingValues);

  const formik = useFormik({
    initialValues: form_initial_data,
    validationSchema: profilingSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      setSelectedDepartmentId(values.departmentId); // This will trigger useEffect to fetch data
    }
  });

  return (
    <>
      <br />
      <Grid container rowSpacing={4.5} columnSpacing={2.5}>
        <Grid item xs={12} md={12} lg={12}>
          <MainCard title="Filter Report Results:">
            <Stack spacing={1}>
              <ReportFilterForm departments={departments} buttonLabel={'Run'} formik={formik} isSubmitting={isSubmitting} />
            </Stack>
          </MainCard>
        </Grid>

        <Grid item xs={12} md={12} lg={12}>
          <MainCard title="Department Statistics:">
            <Stack spacing={1}>
              <h3>{selectedDepartmentStatistics?.department || 'No department selected'}</h3>
            </Stack>
          </MainCard>
        </Grid>

        <Grid item xs={12} md={4} lg={4}>
          <MainCard title="Actual Integrity Risk Submissions">
            <IntegrityRiskSubmissionsCard
              title="Submissions"
              submissions={selectedDepartmentStatistics?.totalSubmitted || 0}
              bgColour="primary.main"
            />
          </MainCard>
        </Grid>
        <Grid item xs={12} md={4} lg={4}>
          <MainCard title="Expected Integrity Risk Submissions">
            <IntegrityRiskSubmissionsCard
              title="Expected Submissions"
              submissions={selectedDepartmentStatistics?.totalExpected || 0}
              bgColour="success.main"
            />
          </MainCard>
        </Grid>
        <Grid item xs={12} md={4} lg={4}>
          <MainCard title="Integrity Risk Submissions Performance">
            <IntegrityRiskSubmissionsCard
              title="Performance"
              submissions={`${selectedDepartmentStatistics?.percentage || 0}%`}
              bgColour="warning.main"
            />
          </MainCard>
        </Grid>

        <Grid item xs={12} md={12} lg={12}>
          <MainCard title="Integrity Risk Submissions Staff List">
            {/* <StaffRiskSubmissionsSummaryTable staffList={staffList} /> */}
            <IntegrityRiskSubmissionsReport staffList={staffList} />
          </MainCard>
        </Grid>
      </Grid>
    </>
  );
}

export default IntegrityRiskProfileDashboard;

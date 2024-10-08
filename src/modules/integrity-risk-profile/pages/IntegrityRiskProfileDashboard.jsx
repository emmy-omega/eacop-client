import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
import _ from 'lodash';
import ReportFilterForm from '../sections/forms/ReportFilterForm';

import { Typography, Grid,Box, Stack } from '@mui/material';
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
      <Grid container rowSpacing={4.5} columnSpacing={0.5}>
        <Grid item xs={12} md={12} lg={12}>
          <MainCard title="Filter Report Results:">
            <Stack spacing={0.5}>
              <ReportFilterForm departments={departments} buttonLabel={'Run'} formik={formik} isSubmitting={isSubmitting} />
            </Stack>
          </MainCard>
        
          <MainCard>
  <Stack direction="row" alignItems="center">
    <Typography variant="body1" sx={{ marginRight: '8px' }}>
      Department Statistics:
    </Typography>
    <Typography variant="h5">
      {selectedDepartmentStatistics?.department || 'No department selected'}
    </Typography>
  </Stack>
</MainCard>
        </Grid>

        <Grid item xs={12} md={4} lg={4}>
         
            <IntegrityRiskSubmissionsCard
              title="Actual Integrity Risk Submissions"
              submissions={selectedDepartmentStatistics?.totalSubmitted || 0}
              bgColour="primary.main"
            />
         
        </Grid>
        <Grid item xs={12} md={4} lg={4}>
          
            <IntegrityRiskSubmissionsCard
              title="Expected Integrity Risk Submissions"
              submissions={selectedDepartmentStatistics?.totalExpected || 0}
              bgColour="success.main"
            />
        
        </Grid>
        <Grid item xs={12} md={4} lg={4}>
          
            <IntegrityRiskSubmissionsCard
              title="Integrity Risk Submissions Performance"
              submissions={`${selectedDepartmentStatistics?.percentage || 0}%`}
              bgColour="warning.main"
            />
        
        </Grid>

        <Grid item xs={12} md={12} lg={12}>
         
            {/* <StaffRiskSubmissionsSummaryTable staffList={staffList} /> */}
            <IntegrityRiskSubmissionsReport departmentId={selectedDepartmentId} />
         
        </Grid>
      </Grid>
    </>
  );
}

export default IntegrityRiskProfileDashboard;

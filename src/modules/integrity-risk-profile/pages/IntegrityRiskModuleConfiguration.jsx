import React, { useState, useEffect } from 'react';
// import CreateIntegrityRiskDeadlineForm from '../sections/forms/CreateIntegrityRiskDeadlineForm';
import IntegrityRiskSubmissionDeadlinesTable from '../sections/tables/IntegrityRiskSubmissionDeadlinesTable';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
import { Box, Button, Grid, Stack } from '@mui/material';
import AddIntegrityRiskSubmissionDeadlineModal from '../sections/modals/AddIntegrityRiskDeadlineSubmissionModal';

function IntegrityRiskModuleConfiguration() {
  const [deadlineList, setDeadlineList] = useState([]);
  const [showDeadlineForm, setShowDeadlineForm] = useState(false);

  const handleShowDeadlineForm = () => {
    setShowDeadlineForm(true);
  };

  const handleCloseDeadlineForm = () => {
    setShowDeadlineForm(false);
  };

  // Handle fetching submission dealine list
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false, SubmissionYear: 2024 };
        const result = await IntegrityRiskProfileApis.getAllSubmissionDeadlines(data, { signal: controller.signal });
        setDeadlineList(result);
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

  return (
    <>
      <Grid item xs={12}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Box sx={{ flexGrow: 1 }}>
              <Button variant="contained" onClick={() => handleShowDeadlineForm()}>
                Add Integrity Risk Submission Deadline
              </Button>
            </Box>
          </Stack>
          <Stack>
            <IntegrityRiskSubmissionDeadlinesTable deadlineList={deadlineList} />
          </Stack>
        </Stack>
      </Grid>

      {showDeadlineForm && <AddIntegrityRiskSubmissionDeadlineModal open={showDeadlineForm} onClose={handleCloseDeadlineForm} />}

      <br />
    </>
  );
}

export default IntegrityRiskModuleConfiguration;

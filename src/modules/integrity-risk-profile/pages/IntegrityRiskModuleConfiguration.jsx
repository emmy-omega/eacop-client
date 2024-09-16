import React, { useState, useEffect } from 'react';
import CreateIntegrityRiskDeadlineForm from '../sections/forms/CreateIntegrityRiskDeadlineForm';
import IntegrityRiskSubmissionDeadlinesTable from '../sections/tables/IntegrityRiskSubmissionDeadlinesTable';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';

function IntegrityRiskModuleConfiguration() {
  const [deadlineList, setDeadlineList] = useState([]);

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
      <div>IntegrityRiskModuleConfiguration</div>
      <CreateIntegrityRiskDeadlineForm />
      <br />
      <IntegrityRiskSubmissionDeadlinesTable deadlineList={deadlineList} />
    </>
  );
}

export default IntegrityRiskModuleConfiguration;

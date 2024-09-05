import React from 'react';
import IntegrityRiskIdentificationTable from '../sections/tables/IntegrityRiskIdentificationTable';
import IntegrityRiskSubmissionsTable from '../sections/tables/IntegrityRiskSubmissionsTable';
function MyIntegrityRiskSubmissions() {
  return (
    <div>
      <IntegrityRiskIdentificationTable />
      <IntegrityRiskSubmissionsTable />
    </div>
  );
}

export default MyIntegrityRiskSubmissions;

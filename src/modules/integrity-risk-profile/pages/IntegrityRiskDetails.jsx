import React from 'react';
import IntegrityDetail from '../sections/IntegrityDetail';
// import IntegrityRiskIdentificationForm from '../sections/forms/IntegrityRiskIdentificationForm';
import IdentifiedRisksdata from '../data/IdentifiedRisks';
import { useParams } from 'react-router';

function IntegrityRiskDetails() {
  const { id } = useParams();
  const integrityRiskDetails = IdentifiedRisksdata?.[id];
  return (
    <div>
      {' '}
      <IntegrityDetail integrityRiskDetails={integrityRiskDetails}></IntegrityDetail>
    </div>
  );
}

export default IntegrityRiskDetails;

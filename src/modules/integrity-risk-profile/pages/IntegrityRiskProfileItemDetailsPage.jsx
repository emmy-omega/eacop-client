import React from 'react';
// import IntegrityRiskIdentificationForm from '../sections/forms/IntegrityRiskIdentificationForm';
import IntegrityRiskProfileItemDetails from './IntegrityRiskProfileItemDetails';
import IdentifiedRisksdata from '../data/IdentifiedRisks';
import { useParams } from 'react-router';

function IntegrityRiskProfileItemDetailsPage() {
  const { id } = useParams();
  const integrityRiskDetails = IdentifiedRisksdata.find((item) => item.id === parseInt(id));
  return (
    <div>
      {' '}
      <IntegrityRiskProfileItemDetails integrityRiskDetails={integrityRiskDetails}></IntegrityRiskProfileItemDetails>
    </div>
  );
}

export default IntegrityRiskProfileItemDetailsPage;

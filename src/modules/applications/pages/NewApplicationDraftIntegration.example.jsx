// src/modules/applications/pages/NewApplicationDraftIntegration.example.jsx
// Use this file as the integration pattern for your existing new-application stepper page.
// Keep your existing step components and replace only the parent/wizard shell logic.

import React from 'react';
import { useNavigate } from 'react-router-dom';
import DraftableApplicationStepper from 'modules/applications/drafts/DraftableApplicationStepper';
import { APPLICATION_STEPS } from 'modules/applications/drafts/applicationDraftUtils';

// Replace these imports with your actual existing component paths.
import ApplicationPurposeStep from './application-stepper-components/ApplicationPurposeStep';
import SupplierImporterStep from './application-stepper-components/SupplierImporterStep';
import ContractDetailsStep from './application-stepper-components/ContractDetailsStep';

// Example placeholders for components not shown in the pasted code.
// In your project, import the real existing components instead.
function ClientDetailsStep({ onNext, onBack }) {
  return null;
}

function TransactionDetailsRouterStep({ formData, setFormData, onNext, onBack, navigateToBulkUpload }) {
  return null;
}

function AttachmentsStep({ onNext, onBack }) {
  return null;
}

function PreviewSubmitStep({ formData }) {
  return null;
}

const initialFormData = {
  applicationPurpose: '',
  supplierDetails: {},
  clientDetails: {},
  contractDetails: {},
  transactionDetails: {
    transactionItems: []
  },
  attachments: []
};

export default function NewApplicationDraftIntegrationExample() {
  const navigate = useNavigate();

  return (
    <DraftableApplicationStepper
      title="URA–EACOP Transaction Certificate Application"
      initialFormData={initialFormData}
      steps={APPLICATION_STEPS}
      onBackToDashboard={() => navigate('/dashboard')}
      onSubmitSuccess={() => navigate('/applications/all-applications')}
      renderStep={({ activeStep, formData, setFormData, onNext, onBack, navigateToBulkUpload }) => {
        switch (activeStep) {
          case 0:
            return <ApplicationPurposeStep formData={formData} setFormData={setFormData} onNext={onNext} />;
          case 1:
            return <SupplierImporterStep formData={formData} setFormData={setFormData} onNext={onNext} onBack={onBack} />;
          case 2:
            return <ClientDetailsStep formData={formData} setFormData={setFormData} onNext={onNext} onBack={onBack} />;
          case 3:
            return <ContractDetailsStep formData={formData} setFormData={setFormData} onNext={onNext} onBack={onBack} />;
          case 4:
            return (
              <TransactionDetailsRouterStep
                formData={formData}
                setFormData={setFormData}
                onNext={onNext}
                onBack={onBack}
                navigateToBulkUpload={navigateToBulkUpload}
              />
            );
          case 5:
            return <AttachmentsStep formData={formData} setFormData={setFormData} onNext={onNext} onBack={onBack} />;
          case 6:
            return <PreviewSubmitStep formData={formData} setFormData={setFormData} onBack={onBack} />;
          default:
            return null;
        }
      }}
    />
  );
}

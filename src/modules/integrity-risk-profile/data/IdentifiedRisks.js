const IdentifiedRisksdata = [
  {
    id: 1,
    functionalArea: 'Network Security',
    identificationDate: '2024-09-01',
    integrityRisk: 'Unauthorized access detected in critical network resources.',
    riskDescription: 'Sensitive network areas were accessed without proper authorization.',
    rootCause: ['Weak password policies and lack of multi-factor authentication.', 'Weak password policies and lack of multi-factor authentication.', 'Weak password policies and lack of multi-factor authentication.'],
    proposedMitigation: ['Implement stronger password policies and enable multi-factor authentication.', 'Weak password policies and lack of multi-factor authentication.']
  },
  {
    id: 2,
    functionalArea: 'Data Privacy',
    identificationDate: '2024-08-28',
    integrityRisk: 'Potential exposure of sensitive customer data.',
    riskDescription: 'There is a risk of confidential customer data being leaked.',
    rootCause: ['Unencrypted data storage and inadequate access controls.', 'Weak password policies and lack of multi-factor authentication.'],
    proposedMitigation: ['Encrypt sensitive data and enforce strict access controls.', 'Weak password policies and lack of multi-factor authentication.']
  },
  {
    id: 3,
    functionalArea: 'Application Development',
    identificationDate: '2024-09-02',
    integrityRisk: 'Code vulnerabilities that could lead to security breaches.',
    riskDescription: 'The application may have exploitable code vulnerabilities.',
    rootCause: ['Lack of secure coding practices during development.'],
    proposedMitigation: ['Conduct secure code reviews and implement automated security testing.']
  },
  {
    id: 4,
    functionalArea: 'Cloud Infrastructure',
    identificationDate: '2024-08-25',
    integrityRisk: 'Unauthorized access to cloud infrastructure identified.',
    riskDescription: 'Critical cloud resources were accessed by unauthorized users.',
    rootCause: ['Misconfigured cloud services and weak identity management.'],
    proposedMitigation: ['Audit cloud configurations and implement robust identity and access management.']
  },
  {
    id: 5,
    functionalArea: 'Endpoint Security',
    identificationDate: '2024-08-30',
    integrityRisk: 'Malware infection on multiple employee workstations.',
    riskDescription: 'Several workstations have been compromised by malware.',
    rootCause: ['Outdated antivirus software and lack of regular system updates.'],
    proposedMitigation: ['Update antivirus software and enforce regular system updates.']
  }
];

export default IdentifiedRisksdata;

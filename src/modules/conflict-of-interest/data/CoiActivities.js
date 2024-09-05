const CoiActivitiesData = [
  {
    id: 1,
    activityName: 'Annual Financial Audit',
    activityReferenceNumber: 'ACT-2024-001',
    coiReferenceNumber: 'COI-2024-001',
    activityDescription: "Audit of the company's financial statements for the fiscal year 2023.",
    totalInvitees: 15,
    totalResponses: 13,
    totalPermitted: 12,
    actualParticipated: 12,
    activityStatus: 'closed',
    activityDate: '2024-01-15',
    uraTeamLeader: 'Wamoto',
    personInvolved: 'Kitto',
    declarants: [
      {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        fullName: 'John Doe',
        department: 'Finance',
        coiDeclarationStatus: 'not conflicted',
        permissionToParticipate: true,
        responseDate: '2024-01-15'
      },
      {
        id: 2,
        firstName: 'Jane',
        lastName: 'Smith',
        fullName: 'Jane Smith',
        department: 'Audit',
        coiDeclarationStatus: 'conflicted',
        permissionToParticipate: false,
        responseDate: '2024-01-15'
      }
    ]
  },
  {
    id: 2,
    activityName: 'Supplier Contract Review',
    activityReferenceNumber: 'ACT-2024-002',
    coiReferenceNumber: 'COI-2024-002',
    activityDescription:
      'Contrary to popular belief, Lorem Ipsum is not simply random text. It has roots in a piece of classical Latin literature from 45 BC, making it over 2000 years old. Richard McClintock, a Latin professor at Hampden-Sydney College in Virginia, looked up one of the more obscure Latin words, consectetur, from a Lorem Ipsum passage, and going through the cites of the word in classical literature, discovered the undoubtable source. Lorem Ipsum comes from sections 1.10.32 and 1.10.33 of "de Finibus Bonorum et Malorum" (The Extremes of Good and Evil) by Cicero, written in 45 BC. This book is a treatise on the theory of ethics, very popular during the Renaissance. The first line of Lorem Ipsum, "Lorem ipsum dolor sit amet..", comes from a line in section 1.10.32.',
    totalInvitees: 10,
    totalResponses: 8,
    totalPermitted: 8,
    actualParticipated: 7,
    activityStatus: 'inprogress',
    activityDate: '2024-03-05',
    uraTeamLeader: 'DMario',
    personInvolved: 'Ramona',
    declarants: [
      {
        id: 1,
        firstName: 'Jimmt',
        lastName: 'Donet',
        fullName: 'Jimmy Donet',
        department: 'IT',
        coiStatus: 'conflicted',
        permissionToParticipate: true,
        responseDate: '2024-01-15'
      },
      {
        id: 2,
        firstName: 'Janice',
        lastName: 'Sonnia',
        fullName: 'Janice Sonnia',
        department: 'Audit',
        coiStatus: 'conflicted',
        permissionToParticipate: false,
        responseDate: '2024-01-15'
      }
    ]
  },
  {
    id: 3,
    activityName: 'Employee Code of Conduct Training',
    activityReferenceNumber: 'ACT-2024-003',
    coiReferenceNumber: 'COI-2024-003',
    activityDescription: 'Mandatory training on the updated employee code of conduct, including conflict of interest guidelines.',
    totalInvitees: 200,
    totalResponses: 180,
    totalPermitted: 180,
    actualParticipated: 175,
    activityStatus: 'closed',
    activityDate: '2024-04-12',
    uraTeamLeader: 'Kyeyune',
    personInvolved: 'GwagwaLada',
    declarants: [
      {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        fullName: 'John Doe',
        department: 'Finance',
        coiStatus: 'not conflicted',
        permissionToParticipate: false,
        responseDate: '2024-01-15'
      },
      {
        id: 2,
        firstName: 'Jane',
        lastName: 'Smith',
        fullName: 'Jane Smith',
        department: 'Audit',
        coiStatus: 'conflicted',
        permissionToParticipate: false,
        responseDate: '2024-01-15'
      }
    ]
  },
  {
    id: 4,
    activityName: 'Quarterly Ethics Committee Meeting',
    activityReferenceNumber: 'ACT-2024-004',
    coiReferenceNumber: 'COI-2024-004',
    activityDescription: 'Regular meeting to discuss ongoing ethics and conflict of interest issues.',
    totalInvitees: 20,
    totalResponses: 18,
    totalPermitted: 18,
    actualParticipated: 18,
    activityStatus: 'open',
    activityDate: '2024-09-22',
    uraTeamLeader: 'Nakato',
    personInvolved: 'Kemi',
    declarants: [
      {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        fullName: 'John Doe',
        department: 'Finance',
        coiDeclarationStatus: 'conflicted',
        permissionToParticipate: true,
        responseDate: '2024-01-15'
      },
      {
        id: 2,
        firstName: 'Jane',
        lastName: 'Smith',
        fullName: 'Jane Smith',
        department: 'Audit',
        coiDeclarationStatus: 'conflicted',
        permissionToParticipate: true,
        responseDate: '2024-01-15'
      }
    ]
  },
  {
    id: 5,
    activityName: 'Vendor Selection Process',
    activityReferenceNumber: 'ACT-2024-005',
    coiReferenceNumber: 'COI-2024-005',
    activityDescription: 'Evaluation and selection of new vendors for the upcoming project.',
    totalInvitees: 8,
    totalResponses: 8,
    totalPermitted: 8,
    actualParticipated: 8,
    activityStatus: 'inprogress',
    activityDate: '2024-08-30',
    uraTeamLeader: 'OJ Simps',
    personInvolved: 'Roady',
    declarants: [
      {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        fullName: 'John Doe',
        department: 'Finance',
        coiDeclarationStatus: 'not conflicted',
        permissionToParticipate: true,
        responseDate: '2024-01-15'
      },
      {
        id: 2,
        firstName: 'Jane',
        lastName: 'Smith',
        fullName: 'Jane Smith',
        department: 'Audit',
        coiDeclarationStatus: 'conflicted',
        permissionToParticipate: true,
        responseDate: '2024-01-15'
      }
    ]
  }
];

export default CoiActivitiesData;

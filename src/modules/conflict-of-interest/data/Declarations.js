const data = [
  {
    id: 1,
    activity: 'Meeting with team',
    activityDate: '2024-08-20',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-declared',
    permittedToParticite: '',
    participated: '',
    responseDate: '',
    activityStatus: 'open'
  },
  {
    id: 2,
    activity: 'Project review',
    activityDate: '2024-08-18',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'conflicted',
    permittedToParticite: 'no',
    participated: 'no',
    responseDate: '2024-08-18',
    activityStatus: 'closed'
  },
  {
    id: 3,
    activity: 'Client call',
    activityDate: '2024-08-17',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-conflicted',
    permittedToParticite: 'yes',
    participated: 'no',
    responseDate: '2024-08-17',
    activityStatus: 'in-Progress'
  },
  {
    id: 4,
    activity: 'Annual review',
    activityDate: '2024-08-16',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'conflicted',
    permittedToParticite: 'yes',
    participated: 'yes',
    responseDate: '2024-08-16',
    activityStatus: 'closed'
  },
  {
    id: 5,
    activity: 'Team-building exercise',
    activityDate: '2024-08-15',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-declared',
    permittedToParticite: '',
    participated: '',
    responseDate: '',
    activityStatus: 'open'
  },
  {
    id: 6,
    activity: 'Strategy meeting',
    activityDate: '2024-08-14',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-conflicted',
    permittedToParticite: 'yes',
    participated: 'yes',
    responseDate: '2024-08-14',
    activityStatus: 'closed'
  },
  {
    id: 7,
    activity: 'Quarterly planning',
    activityDate: '2024-08-13',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'conflicted',
    permittedToParticite: 'no',
    participated: 'no',
    responseDate: '2024-08-13',
    activityStatus: 'closed'
  },
  {
    id: 8,
    activity: 'Budget review',
    activityDate: '2024-08-12',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-declared',
    permittedToParticite: '',
    participated: '',
    responseDate: '',
    activityStatus: 'open'
  },
  {
    id: 9,
    activity: 'Workshops planning',
    activityDate: '2024-08-11',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-conflicted',
    permittedToParticite: 'yes',
    participated: 'no',
    responseDate: '2024-08-11',
    activityStatus: 'in-Progress'
  },
  {
    id: 10,
    activity: 'System upgrade',
    activityDate: '2024-08-10',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'conflicted',
    permittedToParticite: 'no',
    participated: 'no',
    responseDate: '2024-08-10',
    activityStatus: 'closed'
  },
  {
    id: 11,
    activity: 'Performance review',
    activityDate: '2024-08-09',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-declared',
    permittedToParticite: '',
    participated: '',
    responseDate: '',
    activityStatus: 'open'
  },
  {
    id: 12,
    activity: 'Client presentation',
    activityDate: '2024-08-08',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-conflicted',
    permittedToParticite: 'yes',
    participated: 'no',
    responseDate: '2024-08-08',
    activityStatus: 'in-Progress'
  },
  {
    id: 13,
    activity: 'Software training',
    activityDate: '2024-08-07',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'conflicted',
    permittedToParticite: 'yes',
    participated: 'no',
    responseDate: '2024-08-07',
    activityStatus: 'in-Progress'
  },
  {
    id: 14,
    activity: 'Team lunch',
    activityDate: '2024-08-06',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-declared',
    permittedToParticite: '',
    participated: '',
    responseDate: '',
    activityStatus: 'open'
  },
  {
    id: 15,
    activity: 'Annual audit',
    activityDate: '2024-08-05',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-conflicted',
    permittedToParticite: 'yes',
    participated: 'yes',
    responseDate: '2024-08-05',
    activityStatus: 'closed'
  },
  {
    id: 16,
    activity: 'Marketing review',
    activityDate: '2024-08-04',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'conflicted',
    permittedToParticite: '',
    participated: '',
    responseDate: '2024-08-04',
    activityStatus: 'open'
  },
  {
    id: 17,
    activity: 'Product launch',
    activityDate: '2024-08-03',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-declared',
    permittedToParticite: '',
    participated: '',
    responseDate: '',
    activityStatus: 'open'
  },
  {
    id: 18,
    activity: 'Sales strategy',
    activityDate: '2024-08-02',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-conflicted',
    permittedToParticite: 'yes',
    participated: 'no',
    responseDate: '2024-08-02',
    activityStatus: 'in-Progress'
  },
  {
    id: 19,
    activity: 'Company retreat',
    activityDate: '2024-08-01',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'conflicted',
    permittedToParticite: '',
    participated: '',
    responseDate: '2024-08-01',
    activityStatus: 'open'
  },
  {
    id: 20,
    activity: 'Department briefing',
    activityDate: '2024-07-31',
    declarantsName: 'JWT User',
    department: 'ITID',
    coiStatus: 'not-declared',
    permittedToParticite: '',
    participated: '',
    responseDate: '',
    activityStatus: 'open'
  }
];

console.log(data);

const response = {
  data: data
};
export default response;

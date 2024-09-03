import React, { useMemo, useState } from 'react';
import CoiDeclarationsTable from '../sections/tables/CoiDeclarationsTable';
import MainCard from 'components/MainCard';
import { Box } from '@mui/system';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';

import Chip from '@mui/material/Chip';
import { Button } from '@mui/material';
import MenuOutlined from '@ant-design/icons/MenuOutlined';
import { NavLink } from 'react-router-dom';
// import DetailsIcon from '@mui/icons-material/Details';

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div role="tabpanel" hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function CoiDeclarations() {
  const [activeTab, setActiveTab] = useState(0);

  const data = [
    {
      activity: 'Meeting with team',
      activityDate: '2024-08-20',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Project review',
      activityDate: '2024-08-18',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',
      participated: 'no',
      responseDate: '2024-08-18'
    },
    {
      activity: 'Client call',
      activityDate: '2024-08-17',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-17'
    },
    {
      activity: 'Annual review',
      activityDate: '2024-08-16',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'conflicted',
      permittedToParticite: 'yes',
      participated: 'yes',
      responseDate: '2024-08-16'
    },
    {
      activity: 'Team-building exercise',
      activityDate: '2024-08-15',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Strategy meeting',
      activityDate: '2024-08-14',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'yes',
      responseDate: '2024-08-14'
    },
    {
      activity: 'Quarterly planning',
      activityDate: '2024-08-13',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',
      participated: 'no',
      responseDate: '2024-08-13'
    },
    {
      activity: 'Budget review',
      activityDate: '2024-08-12',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Workshops planning',
      activityDate: '2024-08-11',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-11'
    },
    {
      activity: 'System upgrade',
      activityDate: '2024-08-10',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',
      participated: 'no',
      responseDate: '2024-08-10'
    },
    {
      activity: 'Performance review',
      activityDate: '2024-08-09',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Client presentation',
      activityDate: '2024-08-08',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-08'
    },
    {
      activity: 'Software training',
      activityDate: '2024-08-07',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-07'
    },
    {
      activity: 'Team lunch',
      activityDate: '2024-08-06',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Annual audit',
      activityDate: '2024-08-05',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'yes',
      responseDate: '2024-08-05'
    },
    {
      activity: 'Marketing review',
      activityDate: '2024-08-04',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',
      participated: 'no',
      responseDate: '2024-08-04'
    },
    {
      activity: 'Product launch',
      activityDate: '2024-08-03',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Sales strategy',
      activityDate: '2024-08-02',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-02'
    },
    {
      activity: 'Company retreat',
      activityDate: '2024-08-01',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-01'
    },
    {
      activity: 'Department briefing',
      activityDate: '2024-07-31',
      declarantsName: 'JWT User',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    }
  ];

  console.log(data);

  const columns = useMemo(
    () => [
      {
        header: 'Activity Date',
        accessorKey: 'activityDate'
      },
      {
        header: 'Activity',
        accessorKey: 'activity'
      },
      {
        header: 'Declarants Name',
        accessorKey: 'declarantsName'
      },
      {
        header: 'Department',
        accessorKey: 'department'
      },
      {
        header: 'Response Status',
        accessorKey: 'coiStatus',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'not-declared':
              return <Chip color="error" label="Not Declared" size="small" variant="light" />;
            case 'not-conflicted':
              return <Chip color="success" label="Not Conflicted" size="small" variant="light" />;
            case 'conflicted':
            default:
              return <Chip color="info" label="Conflicted" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Permitted To Particite',
        accessorKey: 'permittedToParticite',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'no':
              return <Chip color="error" label="Not Permitted" size="small" variant="light" />;
            case 'yes':
              return <Chip color="success" label="Permitted" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Participated',
        accessorKey: 'participated',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'no':
              return <Chip color="error" label="Not Particited" size="small" variant="light" />;
            case 'yes':
              return <Chip color="success" label="Particited" size="small" variant="light" />;
          }
        }
      },

      {
        header: 'Action',
        accessorKey: 'index',
        cell: (cell) => {
          return (
            <NavLink to={'/conflict-of-interest/declarant-details/' + cell.getValue()}>
              <Button variant="outlined" size="extraSmall" color="primary" endIcon={<MenuOutlined />}>
                Details
              </Button>
            </NavLink>
          );
        }
      }
    ],
    []
  );

  const groups = [
    {
      status: 'Not Declared',
      data: data.filter((item) => item.coiStatus === 'not-declared'),
      columns: columns
    },
    {
      status: 'Declared',
      data: data.filter((item) => item.coiStatus !== 'not-declared'),
      columns: columns
    }
  ];

  return (
    <div>
      <MainCard content={false}>
        <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>
          <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
            {groups.map((item, index) => (
              <Tab
                key={index}
                label={item.status}
                value={index}
                icon={
                  <Chip
                    label={item.data?.length}
                    color={item.status === 'Not Declared' ? 'warning' : 'success'}
                    variant="light"
                    size="small"
                  />
                }
                iconPosition="end"
              />
            ))}
          </Tabs>
        </Box>
        {activeTab === 0 && (
          <CustomTabPanel>
            <CoiDeclarationsTable data={groups[0]['data']} columns={columns} />
          </CustomTabPanel>
        )}
        {activeTab === 1 && (
          <CustomTabPanel>
            <CoiDeclarationsTable data={groups[1]['data']} columns={columns} />
          </CustomTabPanel>
        )}
      </MainCard>
    </div>
  );
}

export default CoiDeclarations;

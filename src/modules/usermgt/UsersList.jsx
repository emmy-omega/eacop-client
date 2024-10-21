import React, { useState } from 'react';
import MainCard from 'components/MainCard';
import { Box } from '@mui/system';
// import DetailsIcon from '@mui/icons-material/Details';
import UsersTable from './tables/UsersTable';
import { Tab, Tabs } from '@mui/material';

function UsersList() {
  const [numberOfUserChanges, setNumberOfUserChanges] = useState([]);

  const [activeTab, setActiveTab] = useState(1);

  return (
    <div>
      <MainCard content={false}>
        <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>
          <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tab
              key={1}
              label={' Active Users '}
              value={1}
              // icon={<Chip label={'0'} color={'primary'} variant="dark" size="small" />}
              iconPosition="end"
            />
            <Tab
              key={0}
              label={' Disabled Users '}
              value={0}
              // icon={<Chip label={'0'} color={'primary'} variant="dark" size="small" />}
              iconPosition="end"
            />
          </Tabs>
        </Box>
        {activeTab === 0 && (
          <UsersTable
            isActive={false}
            setNumberOfUserChanges={setNumberOfUserChanges}
            numberOfUserChanges={numberOfUserChanges}
          ></UsersTable>
        )}
        {activeTab === 1 && (
          <UsersTable
            isActive={true}
            setNumberOfUserChanges={setNumberOfUserChanges}
            numberOfUserChanges={numberOfUserChanges}
          ></UsersTable>
        )}
      </MainCard>
    </div>
  );
}

export default UsersList;

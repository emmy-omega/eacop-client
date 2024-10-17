import React, { useEffect, useMemo, useState } from 'react';
import MainCard from 'components/MainCard';
import { Box } from '@mui/system';
// import DetailsIcon from '@mui/icons-material/Details';
import UsersTable from './tables/UsersTable';
import UserMgtApis from './UserMgtApis';
import Loader from 'components/Loader';
import { Chip, Tab, Tabs } from '@mui/material';

function UsersList() {
  const [activeUsers, setActiveUsers] = useState([]);
  const [disabledUsers, setDisabledUsers] = useState([]);

  const [numberOfUserChanges, setNumberOfUserChanges] = useState([]);

  const [usersLoading, setUsersLoading] = useState(true);

  const [disabledUsersLoading, setDisabledUsersLoading] = useState(true);

  const [activeTab, setActiveTab] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isActive: true, pageSize: 1000 };
        const result = await UserMgtApis.getUsersList(data, controller.signal);
        setUsersLoading(false);

        console.log(' result ', result);
        setActiveUsers(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
          setUsersLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, [numberOfUserChanges]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isActive: false };
        const result = await UserMgtApis.getUsersList(data, controller.signal);
        setDisabledUsersLoading(false);
        setDisabledUsers(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
          setDisabledUsersLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, [numberOfUserChanges]);

  return (
    <div>
      {usersLoading && <Loader></Loader>}

      {!usersLoading && (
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
            {activeTab === 0 && <UsersTable data={disabledUsers} setNumberOfUserChanges={setNumberOfUserChanges}></UsersTable>}
            {activeTab === 1 && <UsersTable data={activeUsers} setNumberOfUserChanges={setNumberOfUserChanges}></UsersTable>}
          </MainCard>
        </div>
      )}

      {/* {!usersLoading && (
        <MainCard content={false}>
          <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>Users List</Box>
          <UsersTable data={data} setNumberOfUserChanges={setNumberOfUserChanges}></UsersTable>
        </MainCard>
      )} */}
    </div>
  );
}

export default UsersList;

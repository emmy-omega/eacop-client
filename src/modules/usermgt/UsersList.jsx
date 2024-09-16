import React, { useEffect, useMemo, useState } from 'react';
import MainCard from 'components/MainCard';
import { Box } from '@mui/system';
// import DetailsIcon from '@mui/icons-material/Details';
import UsersTable from './tables/UsersTable';
import UserMgtApis from './UserMgtApis';
import Loader from 'components/Loader';

function UsersList() {
  const [data, setData] = useState([]);

  const [usersLoading, setUsersLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false };
        const result = await UserMgtApis.getUsersList(data, controller.signal);
        setUsersLoading(false);

        console.log(' result ', result);
        setData(result);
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
  }, []);

  return (
    <div>
      {usersLoading && <Loader></Loader>}
      {!usersLoading && (
        <MainCard content={false}>
          <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>Users List</Box>
          <UsersTable data={data}></UsersTable>
        </MainCard>
      )}
    </div>
  );
}

export default UsersList;

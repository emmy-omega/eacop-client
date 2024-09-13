import React, { useEffect, useMemo, useState } from 'react';
import MainCard from 'components/MainCard';
import { Box } from '@mui/system';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';

import Chip from '@mui/material/Chip';
import { Button } from '@mui/material';
import MenuOutlined from '@ant-design/icons/MenuOutlined';
import { NavLink } from 'react-router-dom';
// import DetailsIcon from '@mui/icons-material/Details';
import UsersTable from './tables/UsersTable';
import UserMgtApis from './UserMgtApis';

function UsersList() {
  const [data, setData] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false };
        const result = await UserMgtApis.getUsersList(data, controller.signal);

        console.log(' result ', result);
        setData(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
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
      <MainCard content={false}>
        <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>Users List</Box>
        <UsersTable data={data}></UsersTable>
      </MainCard>
    </div>
  );
}

export default UsersList;

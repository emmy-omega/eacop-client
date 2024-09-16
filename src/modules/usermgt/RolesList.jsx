import React, { useEffect, useMemo, useState } from 'react';
import MainCard from 'components/MainCard';
import { Box } from '@mui/system';
// import Tabs from '@mui/material/Tabs';
// import Tab from '@mui/material/Tab';
// import Chip from '@mui/material/Chip';
import { Button, Stack } from '@mui/material';
import MenuOutlined from '@ant-design/icons/MenuOutlined';
import { NavLink } from 'react-router-dom';
// import DetailsIcon from '@mui/icons-material/Details';
import UserMgtApis from './UserMgtApis';
import RolesTable from './tables/RolesTable';
import { PlusOutlined } from '@ant-design/icons';

function RolesList() {
  const [data, setData] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false };
        const result = await UserMgtApis.getRolesList(data, controller.signal);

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

  const columns = useMemo(
    () => [
      {
        header: 'Role Name',
        accessorKey: 'name', // Access the 'name' of each role
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'No role name') // Handle empty name field
      },
      {
        header: 'Action',
        accessorKey: 'id', // Access the 'id' for linking to role details
        cell: (cell) => {
          return (
            <NavLink to={'/usermgt/roles/' + cell.getValue()}>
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

  return (
    <div>
      <MainCard content={false}>
        {/* <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>Roles List</Box> */}
        <Box sx={{ position: 'relative', p: 2.5, pb: 0, width: '100%', marginBottom: 5 }}>
          <Stack direction="row" spacing={2} sx={{ position: 'absolute', top: 8, right: 8 }}>
            <NavLink to="/usermgt/roles/register_role">
              <Button variant="contained" size="small" color="primary">
                <PlusOutlined />
                Add Role
              </Button>
            </NavLink>
            {/* <Button variant="outlined" color="secondary">
              Export
            </Button> */}
          </Stack>
          {/* Role List Table */}
        </Box>
        <RolesTable data={data} columns={columns}></RolesTable>
      </MainCard>
    </div>
  );
}

export default RolesList;

import React, { useEffect, useMemo, useState } from 'react';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableCell from '@mui/material/TableCell';
import Box from '@mui/material/Box';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Stack from '@mui/material/Stack';
import { Button, Chip, Tab, Tabs } from '@mui/material';
import { DebouncedInput, TablePagination } from 'components/third-party/react-table';
import { useUserContext } from 'contexts/UserContext';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender
} from '@tanstack/react-table';
import ScrollX from 'components/ScrollX';
import { Download, Edit } from '@mui/icons-material';
import MainCard from 'components/MainCard';
import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';
import { Link } from 'react-router-dom';


export default function AuctionUsersTable() {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [users, setUsers] = useState([]);
  const handleCsvExport = () => {
    const csvData = [['Email', 'FirstName', 'LastName'], ...users.map((user) => [user.email, user.firstName, user.lastName])];
    const csvContent = `data:text/csv;charset=utf-8,${csvData.map((e) => e.join(',')).join('\n')}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'auction_users_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // const { users } = useUserContext();
  //fetch all procurement users from keycloak
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = () => {
      AuctionUserMgtApis.fetchAllUsers({ pageSize: 1000 }).then((result) => {
        setUsers(result.data);
      });
    };
    fetchData();
    return () => {
      controller.abort();
    };
  }, []);
  const columns = useMemo(
    () => [
      { header: 'FirstName', accessorKey: 'firstName' },
      { header: 'LastName', accessorKey: 'lastName' },
      { header: 'userName', accessorKey: 'username' },
      { header: 'Email', accessorKey: 'email' },
      {
        header: 'Assigned Roles',
        accessorKey: 'roles',
        cell: (cell) => cell.row.original.roles?.join(', ') || 'No roles assigned'
      },
      // {
      //   header: 'Action',
      //   accessorKey: 'id',
      //   cell: () => {
      //     return (
      //       <Button
      //         variant="outlined"
      //         size="small"
      //         sx={{
      //           fontSize: '0.75rem',
      //           padding: '2px 4px',
      //           minWidth: 'auto'
      //         }}
      //         color="primary"
      //       >
      //         Assign New Roles &nbsp;
      //         <Edit />
      //       </Button>
      //     );
      //   }
      // }
      {
        header: 'Action',
        accessorKey: 'id',
        cell: ({ row }) => (
          <div>
            <Link
              to="/usermgt/manage-user"
              state={{ user: row.original }} // Pass user data via state
              style={{ color: 'blue' }}
            >
              Manage
            </Link>
          </div>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: users,
    columns,
    state: {
      globalFilter,
      sorting
    },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  return (
    <MainCard content={false}>
      {/* Tabs Section */}
      <Stack spacing={2}>
        <Tabs value={activeTab} onChange={(event, newValue) => setActiveTab(newValue)}>
          <Tab
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>All Users</span>
                <Chip label={users.length} color="info" size="small" />
              </Stack>
            }
          />
        </Tabs>
      </Stack>
      <br />
      {/* Search and Download Section */}
      <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ padding: 2 }}>
        <DebouncedInput
          value={globalFilter ?? ''}
          onFilterChange={(value) => setGlobalFilter(String(value))}
          placeholder={`Search ${users.length} Users...`}
        />
        <Button variant="contained" color="primary" onClick={handleCsvExport}>
          Download
          <Download />
        </Button>
      </Stack>
      <Stack spacing={2}>
        <ScrollX>
          <Stack>
            <TableContainer>
              <Table>
                <TableHead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableCell
                          key={header.id}
                          {...header.column.columnDef.meta}
                          onClick={header.column.getToggleSortingHandler()}
                          style={{ cursor: 'pointer' }}
                        >
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getIsSorted() === 'asc' ? ' 🔼' : header.column.getIsSorted() === 'desc' ? ' 🔽' : ''}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableHead>
                <TableBody>
                  {table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} {...cell.column.columnDef.meta}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Divider />
            <Box sx={{ p: 2 }}>
              <TablePagination
                {...{
                  setPageSize: table.setPageSize,
                  setPageIndex: table.setPageIndex,
                  getState: table.getState,
                  getPageCount: table.getPageCount
                }}
              />
            </Box>
          </Stack>
        </ScrollX>
      </Stack>
    </MainCard>
  );
}

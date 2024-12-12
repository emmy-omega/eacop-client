import React, { useMemo, useState } from 'react';
import {
  Divider,
  Table,
  TableBody,
  TableContainer,
  TableCell,
  Box,
  TableHead,
  TableRow,
  Stack,
  Button,
  Chip,
  Tabs,
  Tab
} from '@mui/material';
import { DebouncedInput, TablePagination } from 'components/third-party/react-table';
import UserListData from 'modules/pdu-auction-admin/data/userListData';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender
} from '@tanstack/react-table';
import ScrollX from 'components/ScrollX';
import { Download } from '@mui/icons-material';
import MainCard from 'components/MainCard';
import { DeleteFilled } from '@ant-design/icons';
import DeactivateUserModal from '../modals/DeactivateUserModal';

export default function ManageUsersTable() {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deactivateIsOpen, setDeactivateIsOpen] = useState(false);
  const [userList, setUserList] = useState(UserListData);
  const [activeTab, setActiveTab] = useState(0); // 0: All Users, 1: Deactivated Users

  const handleCsvExport = () => {
    const csvData = [
      ['Display Name', 'Department', 'Division', 'Section', 'Rank', 'Email'],
      ...userList.map((user) => [user.DisplayName, user.Department, user.Division, user.Section, user.Rank, user.Email])
    ];
    const csvContent = `data:text/csv;charset=utf-8,${csvData.map((e) => e.join(',')).join('\n')}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'auction_users_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const handleDeactivateUser = (user) => {
    setSelectedRow(user);
    setDeactivateIsOpen(true);
  };

  const confirmDeactivation = () => {
    if (selectedRow) {
      const updatedList = userList.map((user) => (user.Email === selectedRow.Email ? { ...user, isActiveStatus: false } : user));
      setUserList(updatedList);
    }
    setDeactivateIsOpen(false);
  };
  const allUsersCount = userList.length;
  const deactivatedUsersCount = userList.filter((user) => !user.isActiveStatus).length;
  const filteredUsers = useMemo(() => {
    return activeTab === 0
      ? userList // All users
      : userList.filter((user) => !user.isActiveStatus); // Deactivated users
  }, [activeTab, userList]);

  const columns = useMemo(
    () => [
      { header: 'Display Name', accessorKey: 'DisplayName' },
      { header: 'Department', accessorKey: 'Department' },
      { header: 'Division', accessorKey: 'Division' },
      { header: 'Section', accessorKey: 'Section' },
      { header: 'Rank', accessorKey: 'Rank' },
      { header: 'Email', accessorKey: 'Email' },
      {
        header: 'Active Status',
        accessorKey: 'isActiveStatus',
        cell: (cell) =>
          cell.getValue() ? (
            <Chip color="success" label="Active" size="small" variant="light" />
          ) : (
            <Chip color="error" label="Inactive" size="small" variant="light" />
          )
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          const rowValues = cell.row.original;
          return (
            <Button variant="outlined" size="small" color="error" onClick={() => handleDeactivateUser(rowValues)}>
              Deactivate User &nbsp;
              <DeleteFilled />
            </Button>
          );
        }
      }
    ],
    []
  );

  const table = useReactTable({
    data: filteredUsers,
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
                <Chip label={allUsersCount} color="success" size="small" />
              </Stack>
            }
          />
          <Tab
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>Deactivated Users</span>
                <Chip label={deactivatedUsersCount} color="info" size="small" />
              </Stack>
            }
          />
        </Tabs>
      </Stack>
      <br />
      <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ padding: 2 }}>
        <DebouncedInput
          value={globalFilter ?? ''}
          onFilterChange={(value) => setGlobalFilter(String(value))}
          placeholder={`Search ${filteredUsers.length} Users...`}
        />
        <Button variant="contained" color="primary" onClick={handleCsvExport}>
          Download
          <Download />
        </Button>
      </Stack>

      <Stack spacing={2}>
        <ScrollX>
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
        </ScrollX>
      </Stack>

      <DeactivateUserModal
        open={deactivateIsOpen}
        handleClose={() => setDeactivateIsOpen(false)}
        confirmDeactivation={confirmDeactivation}
      />
    </MainCard>
  );
}

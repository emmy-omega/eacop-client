import React, { useMemo, useState } from 'react';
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
import UserList from 'modules/pdu-auction-admin/data/userListData';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender
} from '@tanstack/react-table';
import ScrollX from 'components/ScrollX';
import RolesAssignmentModal from '../modals/RolesAssignmentModal';
import MainCard from 'components/MainCard';
import { Download, GroupAdd } from '@mui/icons-material';

export default function AssignRoleTable({ addUser }) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  // CSV Export function
  const handleCsvExport = () => {
    const csvData = [
      ['Display Name', 'Department', 'Division', 'Section', 'Rank', 'Email'], // Header row
      ...UserList.map((user) => [user.DisplayName, user.Department, user.Division, user.Section, user.Rank, user.Email])
    ];
    const csvContent = `data:text/csv;charset=utf-8,${csvData.map((e) => e.join(',')).join('\n')}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'user_roles_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = useMemo(
    () => [
      { header: 'Display Name', accessorKey: 'DisplayName' },
      { header: 'Department', accessorKey: 'Department' },
      { header: 'Division', accessorKey: 'Division' },
      { header: 'Section', accessorKey: 'Section' },
      { header: 'Rank', accessorKey: 'Rank' },
      { header: 'Email', accessorKey: 'Email' },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          const rowValues = cell.row.original;
          return (
            <Button
              variant="outlined"
              size="small"
              sx={{
                fontSize: '0.75rem',
                padding: '2px 4px',
                minWidth: 'auto'
              }}
              color="primary"
              onClick={() => handleClickOpen(rowValues)}
            >
              Assign Role &nbsp;
              <GroupAdd />
            </Button>
          );
        }
      }
    ],
    []
  );

  const handleClickOpen = (rowValues) => {
    setSelectedUser(rowValues);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedUser(null);
  };

  const table = useReactTable({
    data: UserList,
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
                <Chip label={UserList.length} color="info" size="small" />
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
          placeholder={`Search ${UserList.length} Users...`}
        />
        <Button variant="contained" color="primary" onClick={handleCsvExport}>
          Download
          <Download />
        </Button>
      </Stack>

      {/* Table Section */}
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

      {/* Modal for Role Assignment */}
      {selectedUser && (
        <RolesAssignmentModal
          addUser={addUser}
          userDetails={selectedUser}
          open={isModalOpen}
          onClose={handleCloseModal}
          setNumberOfUserChanges={() => {}}
        />
      )}
    </MainCard>
  );
}

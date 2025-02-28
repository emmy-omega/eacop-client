import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Chip,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Alert,
  Paper,
  Typography
} from '@mui/material';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import { Download } from '@mui/icons-material';

// Third-party / Custom components
import { DebouncedInput, TablePagination } from 'components/third-party/react-table';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
// React Router
import { Link } from 'react-router-dom';

// Your custom API
import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';
import { UserAddOutlined } from '@ant-design/icons';
import CreateNewUserModal from '../modals/CreateNewUserModal';

export default function AuctionUsersTable() {
  // -------------------- States --------------------
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const handleModalOpen = () => setModalOpen(true);
  const handleModalClose = () => setModalOpen(false);
  // Store fetched users
  const [users, setUsers] = useState([]);

  // For roles management
  const [allRoles, setAllRoles] = useState([]); // All available roles from server
  const [selectedUser, setSelectedUser] = useState(null);
  const [userRoles, setUserRoles] = useState([]); // Roles for the currently selected user
  const [openRoleModal, setOpenRoleModal] = useState(false);
  // Snackbar (Alert) states
  const [snackOpen, setSnackOpen] = useState(false);
  const [snackMessage, setSnackMessage] = useState('');
  const [snackSeverity, setSnackSeverity] = useState('success');

  // -------------------- Effects --------------------
  // 1. Fetch All Users on Component Mount
  const reloadUsers = useCallback(async () => {
    try {
      const result = await AuctionUserMgtApis.fetchGroupedUsers({ pageSize: 10000 });
      const filteredUsers = Array.from(
        result.data
          .reduce((map, user) => {
            if (!map.has(user.username)) {
              map.set(user.username, { ...user });
            } else {
              map.get(user.username).groups = Array.from(new Set([...map.get(user.username).groups, ...user.groups]));
            }
            return map;
          }, new Map())
          .values()
      );
      setUsers(filteredUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  }, []);

  useEffect(() => {
    reloadUsers();
  }, [reloadUsers]);

  // 2. Fetch All Available Roles on Component Mount
  useEffect(() => {
    let controller = new AbortController();
    AuctionUserMgtApis.fetchAvailableRoles({}, controller.signal)
      .then((result) => {
        setAllRoles(result.data || []);
      })
      .catch((error) => console.error('Failed to fetch roles:', error));

    return () => {
      controller.abort();
    };
  }, []);

  // -------------------- Table Setup --------------------
  const columns = useMemo(
    () => [
      {
        header: 'Display Name',
        accessorKey: 'firstName',
        cell: ({ row }) => `${row.original.firstName} ${row.original.lastName}`
      },
      { header: 'User Name', accessorKey: 'username' },
      { header: 'Email', accessorKey: 'email' },
      {
        header: 'Groups',
        accessorKey: 'groups',
        cell: ({ row }) => {
          return row.original.groups?.length ? row.original.groups.join(', ') : 'N/A';
        }
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: ({ row }) => {
          const user = row.original;
          return (
            <Stack direction="row" spacing={1}>
              <Link to="/usermgt/manage-user" state={{ user }} style={{ textDecoration: 'none' }}>
                <Button variant="outlined" size="small">
                  Manage
                </Button>
              </Link>
            </Stack>
          );
        }
      }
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

  const handleCsvExport = () => {
    const csvData = [
      ['Email', 'FirstName', 'LastName', 'Roles'],
      ...users.map((user) => [user.email, user.firstName, user.lastName, user.roles])
    ];
    const csvContent = `data:text/csv;charset=utf-8,${csvData.map((rowArr) => rowArr.join(',')).join('\n')}`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'auction_users_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCloseRoleModal = () => {
    setOpenRoleModal(false);
    setSelectedUser(null);
    setUserRoles([]);
  };

  // 3. Toggle a role in the user's role list
  const handleToggleRole = (role, checked) => {
    if (checked) {
      // Add role
      setUserRoles((prev) => [...prev, role]);
    } else {
      // Remove role
      setUserRoles((prev) => prev.filter((r) => r !== role));
    }
  };

  // 4. Save updated roles to backend
  const handleSaveRoles = async () => {
    if (!selectedUser) return;
    try {
      const payload = {
        userName: selectedUser.username,
        roles: userRoles
      };
      await AuctionUserMgtApis.updateUserRoles(payload);
      setSnackMessage('Roles updated successfully');
      setSnackSeverity('success');
      setSnackOpen(true);

      // Close Modal
      handleCloseRoleModal();

      // Reload users to reflect new roles
      reloadUsers();
    } catch (error) {
      console.error('Failed to update roles:', error);
      setSnackMessage('Failed to update roles');
      setSnackSeverity('error');
      setSnackOpen(true);
    }
  };

  // 5. Close Snack
  const handleCloseSnack = () => {
    setSnackOpen(false);
  };
  return (
    <>
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },

          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',

          background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          // Slight hover effect for a dynamic feel
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        {/* Left Side Content */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            User Management Dashboard
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Manage Users. Simplify Access. Strengthen Security.
          </Typography>
        </Box>

        {/* Right Side Image or Icon */}
        <Box
          sx={{
            width: '40%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="90" />
        </Box>
      </Paper>
      <MainCard content={false}>
        {/* Tabs Section */}
        <Stack spacing={1}>
          <Tabs value={activeTab} onChange={(event, newValue) => setActiveTab(newValue)}>
            <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>All Users</span>
                  <Chip label={users.length} color="info" size="small" />
                </Stack>
              }
            />
            {/* <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>Deactivated Users</span>
                  <Chip label="0" color="info" size="small" />
                </Stack>
              }
              disabled // Placeholder tab; implement if needed
            /> */}
          </Tabs>
        </Stack>

        <br />

        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
          <DebouncedInput
            value={globalFilter ?? ''}
            onFilterChange={(value) => setGlobalFilter(String(value))}
            placeholder={`Search ${users.length} Users...`}
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button variant="contained" color="success" size="small" startIcon={<UserAddOutlined />} onClick={handleModalOpen}>
              Create New User
            </Button>
            <Button variant="contained" color="primary" onClick={handleCsvExport}>
              Download
              <Download sx={{ ml: 1 }} />
            </Button>
          </Box>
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
                            onClick={header.column.getToggleSortingHandler()}
                            style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}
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
                          <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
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

      {/* -------------------- Manage Roles Modal -------------------- */}
      <CreateNewUserModal open={modalOpen} handleClose={handleModalClose} />
      {/* <Dialog open={openRoleModal} onClose={handleCloseRoleModal} maxWidth="sm" fullWidth>
        <DialogTitle>Manage Roles for {selectedUser?.username}</DialogTitle>
        <DialogContent dividers>
          {allRoles?.length === 0 && <p style={{ fontStyle: 'italic' }}>No available roles found.</p>}

          {allRoles?.map((role) => {
            const checked = userRoles.includes(role);
            return (
              <FormControlLabel
                key={role}
                control={<Checkbox checked={checked} onChange={(e) => handleToggleRole(role, e.target.checked)} color="primary" />}
                label={role}
              />
            );
          })}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRoleModal}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveRoles}>
            Save
          </Button>
        </DialogActions>
      </Dialog> */}

      {/* -------------------- Snackbar for Alerts -------------------- */}
      <Snackbar open={snackOpen} autoHideDuration={3000} onClose={handleCloseSnack} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleCloseSnack} severity={snackSeverity} sx={{ width: '100%' }} variant="filled">
          {snackMessage}
        </Alert>
      </Snackbar>
    </>
  );
}

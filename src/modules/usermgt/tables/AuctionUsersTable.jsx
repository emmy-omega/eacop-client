import React, { useEffect, useMemo, useState, useCallback } from 'react';

// Material-UI components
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
  Alert
} from '@mui/material';

// Icons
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

// ----------------------------------------------------------------------

export default function AuctionUsersTable() {
  // -------------------- States --------------------
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

  // Store fetched users
  const [users, setUsers] = useState([]);

  // For roles management
  const [allRoles, setAllRoles] = useState([]); // All available roles from server
  const [selectedUser, setSelectedUser] = useState(null);
  const [userRoles, setUserRoles] = useState([]); // Roles for the currently selected user
  const [openRoleModal, setOpenRoleModal] = useState(false);
  const [userGroups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  // Snackbar (Alert) states
  const [snackOpen, setSnackOpen] = useState(false);
  const [snackMessage, setSnackMessage] = useState('');
  const [snackSeverity, setSnackSeverity] = useState('success');

  // -------------------- Effects --------------------
  // 1. Fetch All Users on Component Mount
  const reloadUsers = useCallback(async () => {
    try {
      // Adjust your query or parameters as needed
      const result = await AuctionUserMgtApis.fetchAllUsers({ pageSize: 1000 });
      // The API might return { data: [...]} or just [...]
      // We'll assume result.data is the actual array
      setUsers(result.data);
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
        // If the API returns { data: ["role1", "role2", ...] }
        // adjust accordingly. We'll assume result.data is the array
        setAllRoles(result.data || []);
      })
      .catch((error) => console.error('Failed to fetch roles:', error));

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const fetchUserGroups = async () => {
      if (users.length === 0) return;
      setLoading(true);
      try {
        let controller = new AbortController();

        // Fetch groups for all users concurrently
        const groupPromises = users.map(async (user) => {
          if (!user.username) return null;
          const result = await AuctionUserMgtApis.fetchGroupsByUsername(user.username, controller.signal);
          return { username: user.username, groups: result.data || [] };
        });

        const groupResults = await Promise.all(groupPromises);

        // Create a mapping of username -> groups
        const userGroupsMap = groupResults.reduce((acc, item) => {
          if (item) acc[item.username] = item.groups;
          return acc;
        }, {});

        // Update users to include their respective groups
        setUsers((prevUsers) =>
          prevUsers.map((user) => ({
            ...user,
            groups: userGroupsMap[user.username] || []
          }))
        );
      } catch (error) {
        console.error('Failed to fetch user groups:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserGroups();
  }, [users]); // Trigger when users change

  // -------------------- Table Setup --------------------
  const columns = useMemo(
    () => [
      { header: 'First Name', accessorKey: 'firstName' },
      { header: 'Last Name', accessorKey: 'lastName' },
      { header: 'User Name', accessorKey: 'username' },
      { header: 'Email', accessorKey: 'email' },
      {
        header: 'Assigned User Groups',
        accessorKey: 'groups',
        cell: ({ row }) => {
          const user = row.original;
          return user.groups && user.groups.length > 0 ? user.groups.join(', ') : 'No Groups Available';
        }
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: ({ row }) => {
          const user = row.original;
          return (
            <Stack direction="row" spacing={1}>
              {/* Example link to another Manage User page */}
              <Link
                to="/usermgt/manage-user"
                state={{ user }} // Pass user data via state
                style={{ textDecoration: 'none' }}
              >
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

  // -------------------- Handlers --------------------
  // 1. CSV Export
  const handleCsvExport = () => {
    // Basic CSV generation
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

  // -------------------- Render --------------------
  return (
    <>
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
            <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>Deactivated Users</span>
                  <Chip label="0" color="info" size="small" />
                </Stack>
              }
              disabled // Placeholder tab; implement if needed
            />
          </Tabs>
        </Stack>

        <br />

        {/* Search and Download Section */}
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
          <DebouncedInput
            value={globalFilter ?? ''}
            onFilterChange={(value) => setGlobalFilter(String(value))}
            placeholder={`Search ${users.length} Users...`}
          />
          <Button variant="contained" color="primary" onClick={handleCsvExport}>
            Download
            <Download sx={{ ml: 1 }} />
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
      <Dialog open={openRoleModal} onClose={handleCloseRoleModal} maxWidth="sm" fullWidth>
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
      </Dialog>

      {/* -------------------- Snackbar for Alerts -------------------- */}
      <Snackbar open={snackOpen} autoHideDuration={3000} onClose={handleCloseSnack} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleCloseSnack} severity={snackSeverity} sx={{ width: '100%' }} variant="filled">
          {snackMessage}
        </Alert>
      </Snackbar>
    </>
  );
}

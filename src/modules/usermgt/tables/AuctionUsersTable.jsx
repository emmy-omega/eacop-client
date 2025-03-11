import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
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
  Typography,
  Dialog,
  DialogContent,
  DialogActions,
  Avatar,
  DialogTitle,
  CircularProgress
} from '@mui/material';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import { Download } from '@mui/icons-material';
import { red } from '@mui/material/colors';
const redColor = red[500];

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
import { Link } from 'react-router-dom';

import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';
import { DeleteFilled, InfoCircleFilled, UserAddOutlined } from '@ant-design/icons';
import CreateNewUserModal from '../modals/CreateNewUserModal';
import SuccessMessageModal from '../modals/SuccessMessageModal';
import LoadingScreen from 'components/LoadingScreen';
export default function AuctionUsersTable() {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [successmodalOpen, setSuccessModalOpen] = useState(false);
  const [disablemodalOpen, setDisableModalOpen] = useState(false);
  const handleDisableFn = () => setDisableModalOpen(false);
  const handleSuccessModalClose = () => setSuccessModalOpen(false);
  const handleModalOpen = () => setModalOpen(true);
  const handleModalClose = () => setModalOpen(false);
  const [confirmSubmissionModal, setConfirmSubmissionModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [disabledUsers, setDisabledUsers] = useState([]);
  const [allRoles, setAllRoles] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userRoles, setUserRoles] = useState([]);
  const [openRoleModal, setOpenRoleModal] = useState(false);

  const [snackOpen, setSnackOpen] = useState(false);
  const [snackMessage, setSnackMessage] = useState('');
  const [snackSeverity, setSnackSeverity] = useState('success');
  const [selectedRow, setSelectedRow] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const handleDisableUser = (user) => {
    setSelectedRow(user);
    setConfirmSubmissionModal(true);
  };
  const handleEnableUser = async (user) => {
    try {
      setSelectedRow(user);
      await AuctionUserMgtApis.enableUser(user?.username);
      setSuccessModalOpen(true);
    } catch (error) {
      console.error('Error Activating  User:', error);
    }
  };

  const handleConfirmSubmission = async () => {
    setConfirmSubmissionModal(false);
    try {
      await AuctionUserMgtApis.disableUser(selectedRow.username);
      setSnackMessage('User Disabled Successfully');
      setSnackSeverity('success');
      setSnackOpen(true);
      setDisableModalOpen(true);
      // window.location.reload();
    } catch (error) {
      console.error('Error disabling User:', error);
    }
  };
  const reloadUsers = useCallback(async () => {
    try {
      const result = await AuctionUserMgtApis.fetchGroupedUsers();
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
      let enabledUsers = filteredUsers.filter((user) => user.enabled === true);
      let disabledUsers = filteredUsers.filter((user) => user.enabled === false);
      setUsers(enabledUsers);
      setIsLoading(false);
      setDisabledUsers(disabledUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  }, []);

  useEffect(() => {
    reloadUsers();
  }, [reloadUsers]);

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
              {user.enabled === true ? (
                <Button variant="outlined" size="small" color="error" onClick={() => handleDisableUser(user)}>
                  Disable User
                </Button>
              ) : (
                <Button variant="contained" size="small" color="primary" onClick={() => handleEnableUser(user)}>
                  Enable User
                  <UserAddOutlined />
                </Button>
              )}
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

  const disabledUserTable = useReactTable({
    data: disabledUsers,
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

  const handleToggleRole = (role, checked) => {
    if (checked) {
      setUserRoles((prev) => [...prev, role]);
    } else {
      setUserRoles((prev) => prev.filter((r) => r !== role));
    }
  };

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

  const handleCloseSnack = () => {
    setSnackOpen(false);
  };
  const auctionManager = users.find((user) => user.groups.includes('Auction Managers'));
  return (
    <>
      <br />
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

          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            User Management Dashboard
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Manage Users. Simplify Access. Strengthen Security.
          </Typography>
        </Box>

        <Box
          sx={{
            width: '5%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="70" />
        </Box>
      </Paper>
      {isLoading ? (
        <LoadingScreen />
      ) : (
        <Box>
          {!auctionManager && (
            <Alert severity={'warning'} sx={{ background: redColor }}>
              <Typography variant="subtitle1">{'Appoint New Auction Manager'}</Typography>
            </Alert>
          )}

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
                      <span>Disabled Users</span>
                      <Chip label={disabledUsers.length} color="info" size="small" />
                    </Stack>
                  }
                />
              </Tabs>
            </Stack>

            <br />
            {activeTab === 0 && (
              <>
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
              </>
            )}
            {activeTab === 1 && (
              <>
                <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
                  <DebouncedInput
                    value={globalFilter ?? ''}
                    onFilterChange={(value) => setGlobalFilter(String(value))}
                    placeholder={`Search ${disabledUsers.length} Users...`}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button variant="contained" color="primary" onClick={handleCsvExport}>
                      Download
                      <Download sx={{ ml: 1 }} />
                    </Button>
                  </Box>
                </Stack>
              </>
            )}

            {activeTab === 0 && (
              <>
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
              </>
            )}
            {activeTab === 1 && (
              <>
                <Stack spacing={2}>
                  <ScrollX>
                    <Stack>
                      <TableContainer>
                        <Table>
                          <TableHead>
                            {disabledUserTable.getHeaderGroups().map((headerGroup) => (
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
                            {disabledUserTable.getRowModel().rows.map((row) => (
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
                            setPageSize: disabledUserTable.setPageSize,
                            setPageIndex: disabledUserTable.setPageIndex,
                            getState: disabledUserTable.getState,
                            getPageCount: disabledUserTable.getPageCount
                          }}
                        />
                      </Box>
                    </Stack>
                  </ScrollX>
                </Stack>
              </>
            )}
          </MainCard>

          {/* -------------------- Manage Roles Modal -------------------- */}
          <CreateNewUserModal open={modalOpen} handleClose={handleModalClose} />
          <Dialog
            open={confirmSubmissionModal}
            onClose={() => setConfirmSubmissionModal(false)}
            keepMounted
            maxWidth="xs"
            aria-labelledby="column-delete-title"
            aria-describedby="column-delete-description"
          >
            <DialogContent sx={{ mt: 2, my: 1 }}>
              <Stack alignItems="center" spacing={3.5}>
                <Avatar color="error" sx={{ width: 100, height: 100, fontSize: '2rem' }}>
                  <InfoCircleFilled />
                </Avatar>

                <Stack spacing={2}>
                  <Typography variant="h4" align="center" color="red">
                    You are about to disable {selectedRow?.firstName} {selectedRow?.lastName} from this system. This action cannot be
                    undone!
                  </Typography>
                </Stack>

                <DialogActions sx={{ justifyContent: 'center', gap: 2 }}>
                  <Button onClick={handleConfirmSubmission} color="success" variant="contained">
                    Yes, Proceed
                  </Button>
                  <Button onClick={() => setConfirmSubmissionModal(false)} color="error" variant="contained">
                    Cancel
                  </Button>
                </DialogActions>
              </Stack>
            </DialogContent>
          </Dialog>

          {/* -------------------- Snackbar for Alerts -------------------- */}
          <Snackbar
            open={snackOpen}
            autoHideDuration={3000}
            onClose={handleCloseSnack}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Alert onClose={handleCloseSnack} severity={snackSeverity} sx={{ width: '100%' }} variant="filled">
              {snackMessage}
            </Alert>
          </Snackbar>
          <SuccessMessageModal
            open={successmodalOpen}
            handleClose={handleSuccessModalClose}
            message="User Activated Successfully"
            btnLabel="Ok"
          />
          <SuccessMessageModal open={disablemodalOpen} handleClose={handleDisableFn} message="User Disabled Successfully" btnLabel="Ok" />
        </Box>
      )}
    </>
  );
}

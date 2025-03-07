import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { openSnackbar } from '../../../api/snackbar';
import { Paper, Typography, Grid, Divider, Button, FormControlLabel, Checkbox, Box, Tooltip } from '@mui/material';
import { AccountCircle, Email, VpnKey, ArrowBackIosNewOutlined } from '@mui/icons-material';
import useAuth from 'hooks/useAuth';
import { UserAddOutlined } from '@ant-design/icons';
import AppointNewAuctionManagerModal from '../modals/AppointNewAuctionManagerModal';

function UserManagementForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useAuth();
  const user = location.state?.user;
  const [userData] = useState(user || {});
  const [roles, setRoles] = useState([]);
  const [groupedUsers, setGroupedUsers] = useState([]);
  const [groups, setUserGroups] = useState([]);
  const [userGroups, setGroups] = useState([]);
  const [userRoles, setUserRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const loggedInUser = state.user;
  const [modalOpen, setModalOpen] = useState(false);
  const handleModalClose = () => setModalOpen(false);
  const [isUpdated, setIsUpdated] = useState(false);
  const validationSchema = yup.object({
    userRoles: yup.array().min(1, 'At least one role must be selected')
  });

  useEffect(() => {
    const fetchRolesAndUserData = async () => {
      setLoading(true);
      try {
        await AuctionUserMgtApis.fetchAvailableRoles({ pageSize: 1000 }).then((result) => {
          setRoles(result.data);
        });
        if (user) {
          setUserRoles(user.roles || []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRolesAndUserData();
  }, [user]);

  useEffect(() => {
    const fetchUserGroupData = async () => {
      setLoading(true);
      try {
        await AuctionUserMgtApis.fetchAvailableGroups({ pageSize: 1000 }).then((result) => {
          setUserGroups(result.data);
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserGroupData();
  }, []);

  useEffect(() => {
    const getUserGroupByuserName = async () => {
      setLoading(true);
      try {
        await AuctionUserMgtApis.fetchGroupsByUsername(user?.username).then((result) => {
          setGroups(result.data);
        });
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    getUserGroupByuserName();
  }, [user?.username]);

  useEffect(() => {
    const fetchGroupedUsers = async () => {
      setLoading(true);
      try {
        await AuctionUserMgtApis.fetchGroupedUsers({ pageSize: 1000 }).then((result) => {
          setGroupedUsers(result.data);
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGroupedUsers();
  }, [user]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      username: userData.username,
      groups: userGroups.map((group) => group.id) || []
    },
    validationSchema,
    onSubmit: async (data, { setSubmitting }) => {
      setSubmitting(true);
      try {
        const formattedData = {
          data: {
            username: data.username,
            groups: data.groups
          }
        };

        let response = await AuctionUserMgtApis.updateUserGroups(formattedData);
        if (response.header.response_code === 202 || response.header.response_code === 200) {
          openSnackbar({
            open: true,
            message: 'User Groups Updated Successfully',
            variant: 'alert',
            alert: {
              severity: 'success',
              color: 'success',
              sx: { padding: '30px' }
            }
          });
        } else if (response.header.response_code === 403) {
          const auctionManager = groupedUsers.find((user) => user.groups.includes('Auction Managers'));
          openSnackbar({
            open: true,
            message: (
              <>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'red' }}>
                  Only One Auction Manager Can be Set Up At a time.
                  <br />
                  Current Auction Manager is: {auctionManager ? `${auctionManager.firstName} ${auctionManager.lastName}` : 'Not Assigned'}
                </Typography>
              </>
            ),
            variant: 'alert',
            alert: {
              severity: 'warning',
              sx: { padding: '30px', backgroundColor: '#FFF5F5' }
            }
          });
        } else {
          throw new Error();
        }
      } catch (error) {
        let message = '';

        if (error?.response?.data?.message) {
          message = error.response.data.message;
        } else if (error?.response?.data) {
          message = JSON.stringify(error.response.data);
        } else if (typeof error === 'string') {
          message = error;
        } else {
          // message = 'Only one Auction Manager can be set up at a time.';
        }
        openSnackbar({
          open: true,
          message: message,
          variant: 'alert',
          alert: { color: 'error' }
        });

        console.error('API Error:', error);
      }
    }
  });

  const goToUsersList = () => {
    navigate('/usermgt/users_list');
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!user) {
    return (
      <div>
        <p>No user data available. Redirecting...</p>
        {setTimeout(() => navigate('/'), 3000)}
      </div>
    );
  }

  const existingAuctionManager = groupedUsers?.some((user) => user.groups?.some((group) => group.name === 'Auction Managers'));

  const isCurrentUserAuctionManager = formik.values.groups?.some(
    (groupId) => groups?.find((g) => g.id === groupId)?.name === 'Auction Managers'
  );
  const userAuctionManager = userGroups?.some((g) => g.name === 'Auction Managers');

  const showAppointButton = !existingAuctionManager && !isCurrentUserAuctionManager && userAuctionManager;

  return (
    <div>
      <Grid
        container
        justifyContent="center"
        alignItems="center"
        style={{
          minHeight: '60vh',
          backgroundColor: '#f4f6f8',
          padding: 20
        }}
      >
        <Grid item xs={12} sm={8} md={8}>
          <Paper
            elevation={6}
            style={{
              padding: 20,
              borderRadius: 8,
              backgroundColor: '#ffffff',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              width: '120%',
              margin: 'auto'
            }}
          >
            <Button
              variant="outlined"
              color="primary"
              startIcon={<ArrowBackIosNewOutlined />}
              onClick={goToUsersList}
              style={{ marginBottom: '20px' }}
            >
              Back
            </Button>

            <Grid container spacing={2}>
              <Grid item xs={10} md={10}>
                <Typography variant="h2" gutterBottom align="center">
                  User profile
                </Typography>
              </Grid>
              <Grid item xs={12} md={12}>
                <Divider style={{ margin: '20px 0' }} />
              </Grid>

              {/* Left Side: User Details */}
              <Grid item xs={12} md={5}>
                <Paper
                  elevation={3}
                  sx={{
                    padding: '16px',
                    borderRadius: '10px',
                    backgroundColor: '#ffffff',
                    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'scale(1.02)',
                      boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.15)'
                    }
                  }}
                >
                  <Grid container spacing={2} alignItems="center">
                    {/* First Name */}
                    <Grid item xs={12}>
                      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#333' }}>
                        <AccountCircle fontSize="medium" sx={{ color: '#000000' }} />
                        <strong>First Name:</strong> {user.firstName}
                      </Typography>
                    </Grid>

                    {/* Last Name */}
                    <Grid item xs={12}>
                      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#333' }}>
                        <AccountCircle fontSize="medium" sx={{ color: '#000000' }} />
                        <strong>Last Name:</strong> {user.lastName}
                      </Typography>
                    </Grid>

                    {/* Username */}
                    <Grid item xs={12}>
                      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#333' }}>
                        <VpnKey fontSize="medium" sx={{ color: '#000000' }} />
                        <strong>Username:</strong> {user.username}
                      </Typography>
                    </Grid>

                    {/* Email */}
                    <Grid item xs={12}>
                      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#333' }}>
                        <Email fontSize="medium" sx={{ color: '#000000' }} />
                        <strong>Email:</strong> {user.email}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              {/* Vertical Divider */}
              <Grid item xs={12} md={1} style={{ borderLeft: '2px solid #ccc', height: 'auto', margin: '0 20px' }} />

              {/* Right Side: Roles */}
              <Grid item xs={12} md={5}>
                <form onSubmit={formik.handleSubmit}>
                  <div>
                    <h2>User Groups</h2>
                    {groups.length === 0 ? (
                      <p>No Groups Available</p>
                    ) : (
                      groups.map((group) => (
                        <div key={group.id}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                value={group.id}
                                name="groups"
                                checked={formik.values.groups.includes(group.id)}
                                sx={{
                                  color: '#1976d2',
                                  '&.Mui-checked': {
                                    color: '#1565c0'
                                  },
                                  '&:hover': {
                                    backgroundColor: 'rgba(25, 118, 210, 0.1)',
                                    borderRadius: '4px'
                                  },
                                  transition: 'all 0.3s ease-in-out'
                                }}
                                onChange={formik.handleChange}
                                disabled={
                                  loggedInUser.username === formik.values.username && userGroups.some((g) => g.name === 'Administrators')
                                }
                              />
                            }
                            label={
                              <Typography
                                sx={{
                                  fontSize: '1rem',
                                  fontWeight: '500',
                                  color: '#333',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px'
                                }}
                              >
                                {group.name}
                              </Typography>
                            }
                            sx={{
                              width: '100%',
                              backgroundColor: '#f9f9f9',
                              borderRadius: '8px',
                              padding: '8px 12px',
                              margin: '5px 0',
                              boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                              transition: 'all 0.2s ease-in-out',
                              '&:hover': {
                                backgroundColor: '#f0f0f0',
                                transform: 'scale(1.02)'
                              }
                            }}
                          />
                        </div>
                      ))
                    )}
                  </div>
                  <br />
                  <p>
                    {loggedInUser.username === formik.values.username && userGroups.some((g) => g.name === 'Administrators') ? (
                      <Tooltip title="Administrators cannot modify their own group assignments" arrow>
                        <span>
                          <Button variant="contained" color="primary" startIcon={<UserAddOutlined />} disabled>
                            Update User Group
                          </Button>
                        </span>
                      </Tooltip>
                    ) : (
                      <Button
                        variant="contained"
                        color="primary"
                        type="submit"
                        startIcon={<UserAddOutlined />}
                        onClick={() => setIsUpdated(true)}
                      >
                        {formik.isSubmitting ? 'Submitting...' : 'Update User Group'}
                      </Button>
                    )}
                    &nbsp; &nbsp; &nbsp; &nbsp;
                    {showAppointButton && (
                      <>
                        <Button variant="contained" color="success" startIcon={<UserAddOutlined />} onClick={() => setModalOpen(true)}>
                          Appoint New Auction Manager
                        </Button>
                        <br />
                        <br />
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '24px',
                            background: 'linear-gradient(135deg, #fff1f1 30%, #ffe3e3 90%)',
                            borderRadius: '12px',
                            boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                            width: '100%',
                            maxWidth: '500px',
                            textAlign: 'center'
                          }}
                        >
                          <Typography
                            variant="h5"
                            sx={{
                              fontWeight: 'bold',
                              color: '#b71c1c',
                              marginBottom: '12px',
                              letterSpacing: '0.5px'
                            }}
                          >
                            No Auction Manager Available
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{
                              fontSize: '16px',
                              color: '#333',
                              maxWidth: '80%',
                              lineHeight: '1.5'
                            }}
                          >
                            Update User Groups, then appoint a new Auction Manager.
                          </Typography>
                        </Box>
                      </>
                    )}
                  </p>
                </form>
                <AppointNewAuctionManagerModal open={modalOpen} handleClose={handleModalClose} />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

export default UserManagementForm;

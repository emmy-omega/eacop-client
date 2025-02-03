import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { openSnackbar } from '../../../api/snackbar';
import { Paper, Typography, Grid, Divider, Button, FormControlLabel, Checkbox, Tooltip } from '@mui/material';
import { AccountCircle, Email, VpnKey, ArrowBackIosNewOutlined, SendOutlined } from '@mui/icons-material';
import DeactivateUserModal from '../modals/DeactivateUserModal';
import { UserAddOutlined } from '@ant-design/icons';

function UserManagementForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user;
  const [userData] = useState(user || {}); // Use user data if available, else empty object
  const [roles, setRoles] = useState([]); // List of all available roles
  const [groups, setUserGroups] = useState([]);
  const [userGroups, setGroups] = useState([]);
  const [userRoles, setUserRoles] = useState([]); // Roles assigned to the user
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deactivate, setDeactivate] = useState(false);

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
        setError(err.message); // Set error message if API call fails
      } finally {
        setLoading(false); // Stop loading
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

  const formik = useFormik({
    initialValues: {
      username: userData.username,
      groups: userGroups.map((group) => group.name) || []
    },
    validationSchema,
    onSubmit: async (data, { setSubmitting }) => {
      setSubmitting(true);
      try {
        const formattedData = {
          data: {
            username: data.username,
            groups: data.userGroups
          }
        };

        let response = await AuctionUserMgtApis.updateUserRoles(formattedData);
        if (response.header.response_code === 202 || response.header.response_code === 200) {
          openSnackbar({
            open: true,
            message: 'User roles updated successfully',
            variant: 'alert',
            alert: {
              severity: 'success',
              color: 'success',
              sx: { padding: '30px' }
            }
          });
          navigate(`/usermgt/users_list`);
        } else {
          throw new Error('Error occurred updating roles');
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
          message = 'An error occurred';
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

  const handleUserDeactivation = () => {
    setDeactivate(true);
  };

  const handleClose = () => {
    setDeactivate(false);
  };
  console.log('userGroupsuserGroups', userGroups);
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
              width: '120%', // 80% width
              margin: 'auto' // Center horizontally
            }}
          >
            {/* Back Navigation Button */}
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
                                value={group.name}
                                name="groups"
                                checked={formik.values.groups.includes(group.name)}
                                onChange={formik.handleChange}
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
                    <Button variant="contained" color="primary" type="submit" endIcon={<SendOutlined />}>
                      {formik.isSubmitting ? 'Submitting...' : 'Update Groups'}
                    </Button>
                    &nbsp; &nbsp; &nbsp;
                    <Button variant="outlined" color="success" startIcon={<UserAddOutlined />}>
                      Assign User To Group
                    </Button>
                    &nbsp; &nbsp; &nbsp;
                    <Tooltip title="Remove User From Group">
                      <Button variant="contained" color="error" onClick={handleUserDeactivation}>
                        Deactivate
                      </Button>
                    </Tooltip>
                  </p>
                </form>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        <DeactivateUserModal open={deactivate} handleClose={handleClose} userName={user.username} roleName={user.roles} />
      </Grid>
    </div>
  );
}

export default UserManagementForm;

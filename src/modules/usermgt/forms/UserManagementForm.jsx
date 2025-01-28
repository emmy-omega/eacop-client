import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { openSnackbar } from '../../../api/snackbar';
import { Paper, Typography, Grid, Divider, Button, FormControlLabel, Checkbox, Tooltip } from '@mui/material';
import { AccountCircle, Email, VpnKey, SendSharp, ArrowBackIosNewOutlined } from '@mui/icons-material';
import DeactivateUserModal from '../modals/DeactivateUserModal';

function UserManagementForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user;
  const [userData] = useState(user || {}); // Use user data if available, else empty object
  const [roles, setRoles] = useState([]); // List of all available roles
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

  const formik = useFormik({
    initialValues: {
      username: userData.username,
      roles: user ? user.roles : []
    },
    validationSchema,
    onSubmit: async (data, { setSubmitting }) => {
      setSubmitting(true);
      try {
        const formattedData = {
          data: {
            username: data.username,
            roles: data.roles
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
                <Grid container spacing={2} alignItems="center">
                  {/* First Name with Deactivate Button */}
                  <Grid item xs={8} md={8}>
                    <Typography variant="h6">
                      <AccountCircle fontSize="small" /> <strong>First Name:</strong> {user.firstName}
                    </Typography>
                  </Grid>
                  <Grid item xs={4} md={4} style={{ textAlign: 'right' }}>
                    {user.roles.length > 0 && (
                      <Tooltip title="Deactivate">
                        <Button variant="contained" color="error" size="small" onClick={handleUserDeactivation}>
                          Deactivate User
                        </Button>
                      </Tooltip>
                    )}
                  </Grid>

                  {/* Last Name */}
                  <Grid item xs={12} md={12}>
                    <Typography variant="h6">
                      <AccountCircle fontSize="small" /> <strong>Last Name:</strong> {user.lastName}
                    </Typography>
                  </Grid>

                  {/* Username */}
                  <Grid item xs={12} md={12}>
                    <Typography variant="h6">
                      <VpnKey fontSize="small" /> <strong>Username:</strong> {user.username}
                    </Typography>
                  </Grid>

                  {/* Email */}
                  <Grid item xs={12} md={12}>
                    <Typography variant="h6">
                      <Email fontSize="small" /> <strong>Email:</strong> {user.email}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>

              {/* Vertical Divider */}
              <Grid item xs={12} md={1} style={{ borderLeft: '2px solid #ccc', height: 'auto', margin: '0 20px' }} />

              {/* Right Side: Roles */}
              <Grid item xs={12} md={5}>
                <form onSubmit={formik.handleSubmit}>
                  <div>
                    <h2>Roles</h2>
                    {roles.length === 0 ? (
                      <p>No roles available</p>
                    ) : (
                      roles.map((role) => (
                        <div key={role.role}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                value={role.role}
                                name="roles"
                                checked={formik.values.roles.includes(role.role)}
                                onChange={formik.handleChange}
                              />
                            }
                            label={<Typography sx={{ fontSize: '1rem', fontWeight: 'medium' }}>{role.role}</Typography>}
                            onChange={formik.handleChange}
                          />
                        </div>
                      ))
                    )}
                  </div>
                  <p>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      endIcon={<SendSharp />}
                      style={{
                        padding: '10px 0',
                        fontWeight: 'bold',
                        backgroundColor: '#1976d2'
                      }}
                      type="submit"
                    >
                      {formik.isSubmitting ? 'Submitting...' : 'Update roles'}
                    </Button>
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

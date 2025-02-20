import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Grid,
  FormControlLabel,
  Checkbox,
  Typography,
  TextField,
  Autocomplete
} from '@mui/material';
import { openSnackbar } from 'api/snackbar';
import { UserAdSearchResults } from './UserAdSearchResults';
import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';
import { useNavigate } from 'react-router';

const newuserValidationSchema = Yup.object().shape({
  username: Yup.string().required('Username is required'),
  groups: Yup.array().min(1, 'Select at least one group')
});

function CreateNewUserModal({ open, handleClose }) {
  const [searchResult, setSearchResult] = useState();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [groups, setUserGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userGroups, setGroups] = useState([]);
  const navigate = useNavigate();
  const formik = useFormik({
    initialValues: {
      username: searchResult?.username || '',
      groups: userGroups.map((group) => group.id) || []
    },
    validationSchema: newuserValidationSchema,
    enableReinitialize: true,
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
            message: 'User Created Successfully',
            variant: 'alert',
            alert: {
              severity: 'success',
              color: 'success',
              sx: { padding: '30px' }
            }
          });
          window.location.reload();
          navigate(`/usermgt/users_list`);
        } else if (response.header.response_code === 403) {
          openSnackbar({
            open: true,
            message: 'Only one Auction Manager can be set up at a time.',
            variant: 'alert',
            alert: {
              severity: 'warning',
              color: 'severity',
              sx: { padding: '30px' }
            }
          });
        } else {
          throw new Error('Error occurred updating user groups');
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

  const handleCloseModal = () => {
    formik.resetForm();
    setSearchResult(null);
    handleClose();
  };
  useEffect(() => {
    const getUserGroupByuserName = async () => {
      setLoading(true);
      try {
        await AuctionUserMgtApis.fetchGroupsByUsername(searchResult?.username).then((result) => {
          setGroups(result.data);
        });
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    getUserGroupByuserName();
  }, [searchResult?.username]);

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
    let controller = new AbortController();
    AuctionUserMgtApis.fetchAllUsers(controller.signal)
      .then((result) => {
        setUsers(result.data || []);
      })
      .catch((error) => console.error('Failed to fetch users:', error));

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <Dialog
      open={open}
      onClose={(_, reason) => {
        if (reason !== 'backdropClick') handleClose();
      }}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle sx={{ fontWeight: 'bold', fontSize: '1.5rem' }}>Create New User Form</DialogTitle>
      <DialogContent>
        <Stack spacing={3}>
          <Grid container alignItems="center" spacing={2}>
            {/* Label on the left */}
            <Grid item>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                Select User Here: <span style={{ color: 'red' }}>*</span>
              </Typography>
            </Grid>

            {/* Autocomplete component */}
            <Grid item xs>
              <Autocomplete
                options={users}
                getOptionLabel={(option) => (option ? `${option.firstName}` : '')}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select User"
                    error={formik.touched.username && Boolean(formik.errors.username)}
                    helperText={formik.touched.username && formik.errors.username}
                  />
                )}
                onChange={(event, newValue) => {
                  setSearchResult(newValue);
                  formik.setFieldValue('username', newValue ? newValue.username : '');
                }}
                fullWidth
              />
            </Grid>
          </Grid>

          {/* Search Results */}
          {searchResult && <UserAdSearchResults searchResult={searchResult} searchType="User's" />}

          {/* User Groups */}
          <Grid container>
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#444' }}>
                Assign User Group
              </Typography>
              {groups.length === 0 ? (
                <Typography color="textSecondary">No Groups Available</Typography>
              ) : (
                <Stack spacing={1}>
                  {groups.map((group) => (
                    <FormControlLabel
                      key={group.id}
                      checked={formik.values.groups.includes(group.id)}
                      control={
                        <Checkbox
                          value={group.id}
                          name="groups"
                          onChange={formik.handleChange}
                          sx={{
                            color: '#1976d2',
                            '&.Mui-checked': { color: '#1565c0' },
                            '&:hover': { backgroundColor: 'rgba(25, 118, 210, 0.1)', borderRadius: '4px' },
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
                        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': { backgroundColor: '#f0f0f0', transform: 'scale(1.02)' }
                      }}
                    />
                  ))}
                </Stack>
              )}
              {formik.touched.groups && Boolean(formik.errors.groups) && (
                <Typography color="error" sx={{ mt: 1, fontSize: '0.875rem' }}>
                  {formik.errors.groups}
                </Typography>
              )}
            </Grid>
          </Grid>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleCloseModal} color="secondary">
          Cancel
        </Button>
        <Button
          variant="contained"
          type="button"
          onClick={() => {
            formik.handleSubmit();
          }}
          disabled={isSubmitting || !searchResult}
        >
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default CreateNewUserModal;

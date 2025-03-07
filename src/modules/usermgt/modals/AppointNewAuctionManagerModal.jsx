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
  Alert
} from '@mui/material';
import { openSnackbar } from 'api/snackbar';
import { UserAdSearchResults } from './UserAdSearchResults';
import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';
import { useNavigate } from 'react-router';
import CreateNewUserSearchBar from '../widgets/CreateNewUserSearchBar';
import SuccessMessageModal from './SuccessMessageModal';

const validationSchema = Yup.object().shape({
  groups: Yup.array().min(1, 'Select at least one group')
});

function AppointNewAuctionManagerModal({ open, handleClose }) {
  const [searchResult, setSearchResult] = useState();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [groups, setUserGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userGroups, setGroups] = useState([]);
  const [touchedSearch, setTouchedSearch] = useState(false);
  const [adSearchIsLoading, setAdSearchIsLoading] = useState(false);
  const [successmodalOpen, setSuccessModalOpen] = useState(false);
  const handleAppointments = () => setSuccessModalOpen(false);
  const [groupedUsers, setGroupedUsers] = useState([]);
  const [noOfNewUpdates, setNoOfNewUpdates] = useState(0);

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
  }, [noOfNewUpdates]);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      username: searchResult?.[0]?.username || [],
      groups: userGroups.map((group) => group.id) || []
    },
    validationSchema,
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
            message: 'Auction Manager Appointed Successfully',
            variant: 'alert',
            alert: {
              severity: 'success',
              color: 'success',
              sx: { padding: '30px' }
            }
          });
          setNoOfNewUpdates((_prev) => _prev + 1);
          setSuccessModalOpen(true);
          navigate(`/usermgt/users_list`);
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
        await AuctionUserMgtApis.fetchGroupsByUsername(searchResult?.[0]?.username).then((result) => {
          setGroups(result.data);
        });
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    getUserGroupByuserName();
  }, [searchResult?.[0]?.username]);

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
  const filteredGroups = groups.filter((group) => group.name === 'Auction Managers');

  return (
    <>
      <Dialog
        open={open}
        onClose={(_, reason) => {
          if (reason !== 'backdropClick') handleClose();
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 'bold', fontSize: '1.5rem' }}>
          <Alert icon={false} color="info">
            <Typography variant="subtitle1">{'Appoint New Auction Manager'}</Typography>
          </Alert>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3}>
            <Grid container alignItems="center" spacing={2}>
              <CreateNewUserSearchBar
                setSearchResult={(result) => {
                  setSearchResult(result);
                  formik.setFieldValue('username', searchResult?.[0].username);
                }}
                touchedSearch={touchedSearch}
                setTouchedSearch={setTouchedSearch}
                searchResult={searchResult}
                adSearchIsLoading={adSearchIsLoading}
                setAdSearchIsLoading={setAdSearchIsLoading}
                searchType={"User's"}
              />
              {/* Search Results */}
              {searchResult && <UserAdSearchResults searchResult={searchResult} searchType={"User's"} />}
            </Grid>

            {/* User Groups */}
            <Grid container>
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#444' }}>
                  User Group
                </Typography>
                {filteredGroups.length === 0 ? (
                  <Typography color="textSecondary">No Groups Available</Typography>
                ) : (
                  <Stack spacing={1}>
                    {filteredGroups.map((group) => (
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
          {/* <Button onClick={handleCloseModal} color="secondary">
            Cancel
          </Button> */}
          <Button
            variant="contained"
            type="button"
            onClick={() => {
              formik.handleSubmit();
            }}
            disabled={isSubmitting || !searchResult}
          >
            Appoint
          </Button>
        </DialogActions>
      </Dialog>
      <SuccessMessageModal
        open={successmodalOpen}
        handleClose={handleAppointments}
        message="Auction Manager Appointed Successfully"
        btnLabel="Ok"
      />
    </>
  );
}

export default AppointNewAuctionManagerModal;

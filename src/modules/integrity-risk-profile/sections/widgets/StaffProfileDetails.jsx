import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  List,
  ListItem,
  Tooltip,
  useTheme
} from '@mui/material';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';
import { ThemeDirection } from 'config';
import useMediaQuery from '@mui/material/useMediaQuery';
import { CloseOutlined, EditOutlined } from '@ant-design/icons';
import SimpleBar from 'components/third-party/SimpleBar';
import { PopupTransition } from 'components/@extended/Transitions';
import EditUserRiskProfileForm from '../forms/EditUserRiskProfileForm';
import { update, values } from 'lodash';
import { useFormik } from 'formik';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import { openSnackbar } from 'api/snackbar';
// material-ui

// project import
function StaffProfileDetails({ profile, open, onClose, setOpenModal }) {
  const theme = useTheme();
  const downSM = useMediaQuery(theme.breakpoints.down('sm'));
  const [showStaffDetails, setShowStaffDetails] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const updateUserRiskProfile = (values) => {
    let formData = { ...values, isDeleted: false };
    IntegrityRiskProfileApis.updateUserRiskProfile(formData).then(() => {
      openSnackbar({
        open: true,
        message: 'Risk Profile Updated Successfully',
        variant: 'alert',
        alert: {
          color: 'success'
        }
      });
      window.location.reload();
    });
  };
  const formik = useFormik({
    initialValues: profile,
    enableReinitialize: true,
    validationSchema,
    onSubmit: (values) => {
      updateUserRiskProfile(values);
    }
  });
  return (
    <>
      <MainCard border={false} content={false} sx={{ bgcolor: 'primary.lighter', position: 'relative' }}>
        <Box
          sx={{
            position: 'absolute',
            bottom: -7,
            left: 0,
            zIndex: 1,
            ...(theme.direction === ThemeDirection.RTL && { transform: 'rotate(180deg)', top: -7, bottom: 'unset' })
          }}
        >
          {/* <UserProfileBackLeft /> */}
        </Box>
        <Grid container justifyContent="space-between" alignItems="center" sx={{ position: 'relative', zIndex: 5 }}>
          <Grid item>
            <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center">
              <Box sx={{ ml: { xs: 0, sm: 1 } }}>{/* <ProfileRadialChart /> */}</Box>
              <Stack spacing={0.75}>
                <Typography variant="h5">Welcome {profile?.submittedByName}</Typography>
                <Typography variant="body2" color="secondary">
                  {profile?.staffRank}
                </Typography>
              </Stack>
            </Stack>
          </Grid>
          <br />
          <Grid item sx={{ mx: { xs: 2, sm: 3 }, my: { xs: 1, sm: 0 }, mb: { xs: 2, sm: 0 } }} xs={downSM ? 12 : 'auto'}>
            <Button variant="contained" onClick={setOpenModal} size="small">
              {/* {showStaffDetails ? 'Hide ' : 'View Details'} */}
              View Details
            </Button>
            {showStaffDetails && (
              <>
                <Dialog
                  open={open}
                  TransitionComponent={PopupTransition}
                  keepMounted
                  onClose={onClose}
                  aria-describedby="alert-dialog-slide-description"
                  sx={{ '& .MuiDialog-paper': { width: 1024, maxWidth: 1, m: { xs: 1.75, sm: 2.5, md: 4 } } }}
                >
                  <DialogTitle sx={{ px: { xs: 2, sm: 3, md: 5 }, py: 2 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Typography variant="h3">Staff Profile Details</Typography>
                      <Stack direction="row" spacing={2}>
                        <Tooltip title="Edit">
                          <Button
                            variant="outlined"
                            color="secondary"
                            onClick={() => {
                              setIsEditMode((_prev) => !_prev);
                            }}
                          >
                            Edit <EditOutlined />
                          </Button>
                        </Tooltip>
                        <Tooltip title="Close">
                          <Button variant="outlined" color="warning" onClick={onClose}>
                            Close &nbsp; <CloseOutlined />
                          </Button>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </DialogTitle>
                  <Box id="PopupPrint" sx={{ px: { xs: 2, sm: 3, md: 5 }, py: 1 }}>
                    <DialogContent mt={2}>
                      {!isEditMode && (
                        <>
                          <Grid container spacing={2}>
                            <Grid item xs={6}>
                              <Typography>
                                <b>Full Name:</b>
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>{profile.submittedByName}</Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>
                                <b>Rank:</b>
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>{profile.staffRank}</Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>
                                <b>Department:</b>
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>{profile.department}</Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>
                                <b>Division:</b>
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>{profile.division}</Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>
                                <b>Section:</b>
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>{profile.section}</Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>
                                <b>Line Supervisor&lsquo;s Name:</b>
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography>{profile.submittedToName}</Typography>
                            </Grid>
                          </Grid>
                        </>
                      )}
                      {isEditMode && (
                        <>
                          <EditUserRiskProfileForm formik={formik} profile={profile} updateUserRiskProfile={updateUserRiskProfile} />
                        </>
                      )}
                    </DialogContent>
                  </Box>
                </Dialog>
              </>
            )}
          </Grid>
        </Grid>
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            zIndex: 1,
            ...(theme.direction === ThemeDirection.RTL && { transform: 'rotate(180deg)', top: -10, bottom: 'unset' })
          }}
        >
          {/* <UserProfileBackRight /> */}
        </Box>
      </MainCard>
    </>
  );
}

export default StaffProfileDetails;

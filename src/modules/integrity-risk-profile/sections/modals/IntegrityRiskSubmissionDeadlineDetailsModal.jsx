import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';

import MainCard from 'components/MainCard';
import IconButton from 'components/@extended/IconButton';
import SimpleBar from 'components/third-party/SimpleBar';
import { PopupTransition } from 'components/@extended/Transitions';
import EditOutlined from '@ant-design/icons/EditOutlined';
import { format, parseISO } from 'date-fns';
import EditIntegrityRiskSubmissionDeadlineForm from '../forms/EditIntegrityRiskSubmissonDeadline';
import { useFormik } from 'formik';
import * as yup from 'yup';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import { openSnackbar } from 'api/snackbar';
import { CloseOutlined } from '@ant-design/icons';
import SuccessMessageModal from './SuccessMessageModal';
import FailMessageModal from './FailMessageModal';
import { differenceInHours, differenceInDays } from 'date-fns';
// ==============================|| Integrity Risk Submission Deadline Detail - CARD PREVIEW ||============================== //

export default function IntegrityRiskSubmissionDeadlineDetailsModal({ open, onClose, deadlineDetails }) {
  //, customer,  editCustomer
  const matchDownMD = useMediaQuery((theme) => theme.breakpoints.down('md'));
  // const [openAlert, setOpenAlert] = useState(false);
  const [submitStatus, setSubmitStatus] = useState();
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [rank, setRank] = useState('');

  const parseDateWithTimezone = (dateStr) => {
    // Convert the date string into a Date object
    const date = new Date(dateStr);

    // Adjust the time so it stays in the local timezone
    const offset = date.getTimezoneOffset() * 60000; // Convert minutes to milliseconds
    const localDate = new Date(date.getTime() - offset); // Adjust time to stay in local timezone

    // Return the ISO format (with local time)
    return localDate.toISOString().slice(0, 19); // Slice to remove milliseconds and "Z"
  };

  const calculateDuration = (start, end) => {
    if (!start || !end) return null;

    const startDate = new Date(start);
    const endDate = new Date(end);

    // Calculate the total difference in hours
    const totalHours = differenceInHours(endDate, startDate);

    // Get days and remaining hours
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;

    return { days, hours };
  };

  const duration = calculateDuration(deadlineDetails?.startDate, deadlineDetails?.deadLineDate);

  useEffect(() => {
    // Check if deadlineDetails is populated, and stop loading once it's available
    if (deadlineDetails) {
      setIsLoading(false);
    }
  }, [deadlineDetails]);

  const validationSchema = yup.object({
    deadLineDate: yup.date().required('Deadline Date is required').typeError('Invalid date format'), // In case the date format is incorrect
    startDate: yup.date().required('Start Date is required').typeError('Invalid date format') // In case the date format is incorrect
  });

  const handleShowSuccessModal = () => {
    setShowSuccessModal(true);
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
  };

  const handleShowFailModal = () => {
    setShowFailModal(true);
  };

  const handleCloseFailModal = () => {
    setShowFailModal(false);
  };

  const updateIntegrityRiskSubmissionDeadline = (values) => {
    const formData = {
      ...values,
      integrityRiskDeadLineId: deadlineDetails?.integrityRiskDeadLineId
    };

    IntegrityRiskProfileApis.updateIntegrityRiskSubmissionDeadline(formData)
      .then((result) => {
        handleShowSuccessModal();
        setRank(result.staffRank);
        openSnackbar({
          open: true,
          message: 'Integrity Risk Submission deadline update - Success',
          variant: 'alert',
          alert: {
            color: 'success'
          }
        });
        window.location.reload();
      })
      .catch((error) => {
        console.error('Error updating deadline:', error);
        handleShowFailModal();
        openSnackbar({
          open: true,
          message: 'Failed to update the Integrity Risk Submission deadline',
          variant: 'alert',
          alert: {
            color: 'error'
          }
        });
        setErrorMessage(error);
      });
  };

  const formik = useFormik({
    initialValues: {
      deadLineDate: '',
      startDate: '' // Handle the case where deadlineDetails is undefined
    },
    enableReinitialize: true, // This allows formik to update initial values if deadlineDetails change
    validationSchema,
    onSubmit: (values) => {
      // Submit only after validation
      let formData = { ...values };
      console.log(formData);
      formData.deadLineDate = parseDateWithTimezone(values.deadLineDate);

      formData.startDate = parseDateWithTimezone(values.startDate);

      console.log('formData ', formData);
      if (values.startDate && values.deadLineDate && values.startDate.getTime() >= values.deadLineDate.getTime()) {
        // Handle the validation error (e.g., show a message or return early)
        formik.setErrors({ deadLineDate: ' End Date can not be before the start date' });
        return;
      }
      console.log('after conversion  ', formData);
      updateIntegrityRiskSubmissionDeadline(formData);
    }
  });

  // const handleClose = () => {
  //   setOpenAlert(!openAlert);
  //   onClose();
  // };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  // const handleAlertClose = () => {
  //   setOpenAlert(!openAlert);
  //   handleMenuClose();
  // };

  // const handleMenuClose = () => {
  //   setAnchorEl(null);
  //   openMenu = Boolean(null);
  // };

  if (isLoading) {
    // add a loader
    return <Typography>Loading...</Typography>;
  }

  return (
    <>
      <Dialog
        open={open}
        TransitionComponent={PopupTransition}
        keepMounted
        onClose={onClose}
        aria-describedby="alert-dialog-slide-description"
        sx={{ '& .MuiDialog-paper': { width: 1024, maxWidth: 1, m: { xs: 1.75, sm: 2.5, md: 4 } } }}
      >
        <Box id="PopupPrint" sx={{ px: { xs: 2, sm: 3, md: 5 }, py: 1 }}>
          {!isEditMode && (
            <DialogTitle m={2}>
              <List>
                <ListItem
                  disablePadding
                  secondaryAction={
                    <>
                      <IconButton
                        edge="end"
                        aria-label="comments"
                        color="secondary"
                        onClick={handleMenuClick}
                        sx={{ display: 'block' }}
                      ></IconButton>
                      <Stack direction="row" alignItems="center" justifyContent="center" spacing={0} m={2}>
                        {!submitStatus && (
                          <>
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
                              &nbsp;
                            </Tooltip>
                            {/* <Tooltip title="Delete" onClick={() => setOpenAlert(true)}>
                              <Button variant="outlined" color="error">
                                Delete <DeleteOutlined />
                              </Button>
                              &nbsp;
                            </Tooltip>*/}
                          </>
                        )}

                        {!isEditMode && (
                          <Button variant="outlined" color="warning" onClick={onClose}>
                            Close &nbsp; <CloseOutlined />
                          </Button>
                        )}
                      </Stack>
                    </>
                  }
                ></ListItem>
              </List>
            </DialogTitle>
          )}
          <DialogContent mt={2}>
            {!isEditMode && (
              <SimpleBar sx={{ height: 'calc(100vh - 290px)' }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={12} xl={12}>
                    <Grid container spacing={2.25}>
                      <Grid item xs={12}>
                        <MainCard title="Integrity Risk Submission Details">
                          <List sx={{ py: 0 }}>
                            {/* Staff Rank Section */}
                            <ListItem divider>
                              <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                <Grid item xs={12}>
                                  <Stack spacing={1}>
                                    <Typography variant="h6" color="primary" fontWeight="bold">
                                      Staff Rank:
                                    </Typography>

                                    {/* StaffRank Value */}
                                    <Typography variant="h5" color="black" fontWeight="medium">
                                      {deadlineDetails?.staffRank}
                                    </Typography>
                                  </Stack>
                                </Grid>
                              </Grid>
                            </ListItem>

                            {/* Start Date Section */}
                            <ListItem divider>
                              <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                <Grid item xs={12} md={6}>
                                  <Stack spacing={1}>
                                    <Typography variant="h6" color="primary" fontWeight="bold">
                                      Start Date:
                                    </Typography>
                                    <Typography variant="body1" color="textPrimary">
                                      {deadlineDetails?.startDate
                                        ? format(new Date(deadlineDetails?.startDate), "dd/MM/yyyy 'at' hh:mm a")
                                        : ''}
                                    </Typography>
                                  </Stack>
                                </Grid>
                              </Grid>
                            </ListItem>

                            {/* Deadline Date Section */}
                            <ListItem divider>
                              <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                <Grid item xs={12} md={6}>
                                  <Stack spacing={1}>
                                    <Typography variant="h6" color="primary" fontWeight="bold">
                                      Deadline Date:
                                    </Typography>
                                    <Typography variant="body1" color="textPrimary">
                                      {deadlineDetails?.deadLineDate
                                        ? format(new Date(deadlineDetails?.deadLineDate), "dd/MM/yyyy 'at' hh:mm a")
                                        : ''}
                                    </Typography>
                                  </Stack>
                                </Grid>
                              </Grid>
                            </ListItem>
                            {/* Duration Section */}
                            {duration && (
                              <ListItem divider>
                                <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                  <Grid item xs={12} md={6}>
                                    <Stack spacing={1}>
                                      <Typography variant="h6" color="primary" fontWeight="bold">
                                        Submission Duration:
                                      </Typography>
                                      <Typography variant="body1" color="textPrimary">
                                        {duration.days} days and {duration.hours} hours
                                      </Typography>
                                    </Stack>
                                  </Grid>
                                </Grid>
                              </ListItem>
                            )}
                          </List>
                        </MainCard>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </SimpleBar>
            )}
            {isEditMode && (
              <EditIntegrityRiskSubmissionDeadlineForm
                formik={formik}
                deadlineDetails={deadlineDetails}
                updateIntegrityRiskSubmissionDeadline={updateIntegrityRiskSubmissionDeadline}
              ></EditIntegrityRiskSubmissionDeadlineForm>
            )}
          </DialogContent>

          <DialogActions mx={5}>
            {isEditMode && (
              <Button
                variant="contained"
                color="error"
                onClick={() => {
                  setIsEditMode((_prev) => !_prev);
                }}
              >
                Close Form
              </Button>
            )}

            {isEditMode && (
              <Button variant="contained" color="success" onClick={formik.handleSubmit}>
                Update Submission Deadline
              </Button>
            )}
          </DialogActions>
        </Box>
      </Dialog>

      {showSuccessModal && (
        <SuccessMessageModal
          open={showSuccessModal}
          handleClose={handleCloseSuccessModal}
          message={`${rank}'s submission deadline has been edited successfully`}
          btnLabel="Ok"
        />
      )}

      {showFailModal && (
        <FailMessageModal open={showFailModal} handleClose={handleCloseFailModal} message={errorMessage} btnLabel="Close" />
      )}

      {/* <DeleteIntegrityRiskModal id={deadlineDetails.integrityRiskId} open={openAlert} handleClose={handleClose} /> */}
      {/* <DeleteIntegrityRiskSubmissionDeadlineModal open={openAlert} handleClose={handleClose} /> */}
    </>
  );
}

IntegrityRiskSubmissionDeadlineDetailsModal.propTypes = {
  deadlineDetails: PropTypes.any,
  open: PropTypes.bool,
  onClose: PropTypes.func
};

import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
// import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Fade from '@mui/material/Fade';
import Grid from '@mui/material/Grid';
// import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
// import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';

// third-party
// import { PatternFormat } from 'react-number-format';
// import { PDFDownloadLink } from '@react-pdf/renderer';

// project import
// import AlertCustomerDelete from './AlertCustomerDelete';
// import ListCard from './exportpdf/ListCard';
// import ListSmallCard from './exportpdf/ListSmallCard';

import MainCard from 'components/MainCard';
// import Avatar from 'components/@extended/Avatar';
import IconButton from 'components/@extended/IconButton';
import SimpleBar from 'components/third-party/SimpleBar';
import { PopupTransition } from 'components/@extended/Transitions';
// import { getImageUrl, ImagePath } from 'utils/getImageUrl';

// assets
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
// import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
// import MoreOutlined from '@ant-design/icons/MoreOutlined';

import DeleteIntegrityRiskModal from './DeleteIntegrityRiskModal';
import EditIntegrityRiskForm from '../forms/EditIntegrityRiskForm';
import { useFormik } from 'formik';
import * as yup from 'yup';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import { openSnackbar } from 'api/snackbar';
import { CloseOutlined } from '@ant-design/icons';

// ==============================|| CUSTOMER - CARD PREVIEW ||============================== //

export default function TeamIntegrityRiskDetailsPreviewModal({ integrityRiskDetails, open, onClose, profile }) {
  //, customer,  editCustomer
  const matchDownMD = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const [openAlert, setOpenAlert] = useState(false);
  const [submitStatus, setSubmitStatus] = useState();

  useEffect(() => {
    if (profile) {
      IntegrityRiskProfileApis.getIntegrityRiskProfile(profile?.integrityRiskProfileId).then((result) => {
        const status = result.isSubmitted;
        setSubmitStatus(status);
      });
    } else {
      console.log('No profile yet!!!!');
    }
  }, []);

  // .............................
  const [isEditMode, setIsEditMode] = useState(false);

  const validationSchema = yup.object({
    integrityRiskFunctionalArea: yup.string().required('Functional Area is required'),
    integrityRiskIdentified: yup.string().required('Integrity Risk is required'),
    integrityRiskDesc: yup.string().required('Description is required'),
    integrityRiskRootCause: yup
      .array()
      .of(yup.string().min(10, 'Too Short!').max(100, 'Too Long!').required('A root cause is required'))
      .min(1, 'At least one root cause is required')
      // .max(5, 'You can only have up to 5 tags')
      .required('A root cause are required'),
    integrityRiskMitigation: yup
      .array()
      .of(yup.string().min(10, 'Too Short!').max(100, 'Too Long!').required('A mitigation strategy is required'))
      .min(1, 'At least one mitigation strategy is required')
      // .max(5, 'You can only have up to 5 tags')
      .required('Mitigation strategies are required')
  });

  const updateIntegrityRisk = (values) => {
    let formData = { ...values };
    formData.integrityRiskRootCause = JSON.stringify(values.integrityRiskRootCause);
    formData.integrityRiskMitigation = JSON.stringify(values.integrityRiskMitigation);
    IntegrityRiskProfileApis.updateIntegrityRisk(formData).then(() => {
      openSnackbar({
        open: true,
        message: 'Integrity Risk Identified - Success',
        variant: 'alert',

        alert: {
          color: 'success'
        }
      });
      window.location.reload();
    });
  };

  const formData = {
    ...integrityRiskDetails,
    integrityRiskRootCause: JSON.parse(integrityRiskDetails.integrityRiskRootCause),
    integrityRiskMitigation: JSON.parse(integrityRiskDetails.integrityRiskMitigation)
  };
  const formik = useFormik({
    initialValues: formData,
    enableReinitialize: true,
    validationSchema,
    onSubmit: (values) => {
      updateIntegrityRisk(values);
    }
  });
  // ....................................

  const handleClose = () => {
    setOpenAlert(!openAlert);
    onClose();
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
    handleMenuClose();
  };

  const handleMenuClose = () => {
    try {
      setAnchorEl(null);
    } catch (error) {
      console.log(' error ', error);
    }
    openMenu = Boolean(null);
  };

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
                            {/* <Tooltip title="Edit">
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
                            <Tooltip title="Delete" onClick={() => setOpenAlert(true)}>
                              <Button variant="outlined" color="error">
                                Delete <DeleteOutlined />
                              </Button>
                              &nbsp;
                            </Tooltip> */}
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
                        <MainCard title="Integrity Risk Details">
                          <List sx={{ py: 0 }}>
                            <ListItem divider>
                              <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                <Grid item xs={12} md={6}>
                                  <Stack spacing={0.5}>
                                    <Typography color="secondary">Functional Area:</Typography>
                                    <Typography>{integrityRiskDetails.integrityRiskFunctionalArea}</Typography>
                                  </Stack>
                                </Grid>
                              </Grid>
                            </ListItem>
                            <ListItem divider>
                              <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                <Grid item xs={12} md={6}>
                                  <Stack spacing={0.5}>
                                    <Typography color="secondary">Risk Identified:</Typography>
                                    <Typography>{integrityRiskDetails.integrityRiskIdentified}</Typography>
                                  </Stack>
                                </Grid>
                              </Grid>
                            </ListItem>
                            <ListItem divider>
                              <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                <Grid item xs={12} md={6}>
                                  <Stack spacing={0.5}>
                                    <Typography color="secondary">Risk Description:</Typography>
                                    <Typography>{integrityRiskDetails.integrityRiskDesc}</Typography>
                                  </Stack>
                                </Grid>
                              </Grid>
                            </ListItem>
                            <ListItem divider>
                              <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                <Grid item xs={12} md={6}>
                                  <Stack spacing={0.5}>
                                    <Typography color="secondary">Root Cause:</Typography>
                                    <Typography>{JSON.parse(integrityRiskDetails.integrityRiskRootCause).join(', ')}</Typography>
                                  </Stack>
                                </Grid>
                              </Grid>
                            </ListItem>
                            <ListItem>
                              <Grid container spacing={matchDownMD ? 0.5 : 3}>
                                <Grid item xs={12} md={6}>
                                  <Stack spacing={0.5}>
                                    <Typography color="secondary">Mitigation:</Typography>
                                    <Typography>{JSON.parse(integrityRiskDetails.integrityRiskMitigation).join(', ')}</Typography>
                                  </Stack>
                                </Grid>
                              </Grid>
                            </ListItem>
                          </List>
                        </MainCard>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </SimpleBar>
            )}
            {isEditMode && (
              <EditIntegrityRiskForm
                formik={formik}
                integrityRiskDetails={integrityRiskDetails}
                updateIntegrityRisk={updateIntegrityRisk}
              ></EditIntegrityRiskForm>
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
                Update Risk
              </Button>
            )}
          </DialogActions>
        </Box>
      </Dialog>
      <DeleteIntegrityRiskModal id={integrityRiskDetails.integrityRiskId} open={openAlert} handleClose={handleClose} />
    </>
  );
}

// IntegrityRiskDetailsPreviewModal.propTypes = {
//   customer: PropTypes.any,
//   open: PropTypes.bool,
//   onClose: PropTypes.func,
//   editCustomer: PropTypes.func
// };

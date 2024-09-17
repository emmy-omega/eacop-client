import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
// import Avatar from 'components/@extended/Avatar';
import IconButton from 'components/@extended/IconButton';
import { PopupTransition } from 'components/@extended/Transitions';

// assets
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import { useFormik } from 'formik';
import * as yup from 'yup';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import { openSnackbar } from 'api/snackbar';
import { ArrowLeftOutlined, CloseOutlined } from '@ant-design/icons';
import UserDetailsCard from '../widgets/UserDetailsCard';
import { Chip, Typography } from '@mui/material';
import { display } from '@mui/system';
import EditUserForm from '../widgets/EdituserForm';

// ==============================|| CUSTOMER - CARD PREVIEW ||============================== //

export default function UserDetailsModal({ userDetails, open, onClose, setNumberOfUserChanges }) {
  //, customer,  editCustomer
  const [openAlert, setOpenAlert] = useState(false);
  const [submitStatus, setSubmitStatus] = useState();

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
    ...userDetails
  };
  const formik = useFormik({
    initialValues: formData,
    enableReinitialize: true,
    validationSchema,
    onSubmit: (values) => {
      updateIntegrityRisk(values);
    }
  });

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
    setAnchorEl(null);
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
          {true && (
            <DialogTitle m={2}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                {/* Left Section: Back Arrow and User Name */}
                <Box display="block" alignItems="center">
                  <Typography variant="h3" component="span" sx={{ mr: 2, display: 'block' }}>
                    {isEditMode ? 'Edit User Details' : 'User Details'}
                  </Typography>
                  {/* User Name */}
                  <Typography variant="h5" component="span" sx={{ mr: 2 }}>
                    {userDetails?.displayName} ({userDetails?.userName})
                  </Typography>

                  {/* Active Status Pill */}
                  <Chip
                    label={userDetails?.isActive ? 'Active' : 'Inactive'}
                    color={userDetails?.isActive ? 'success' : 'error'}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.75rem', height: '20px' }}
                  />
                </Box>

                {/* Action Buttons */}
                <Box spacing={0} m={0}>
                  <Stack direction="row" alignItems="center" justifyContent="center" spacing={0} m={0}>
                    <Tooltip title="Edit">
                      <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        onClick={() => {
                          setIsEditMode((_prev) => !_prev);
                        }}
                        sx={{ mr: 1 }}
                      >
                        Edit <EditOutlined />
                      </Button>{' '}
                    </Tooltip>
                    {/* <Button
                      variant="contained"
                      size="small"
                      color="secondary"
                      onClick={() => {}} // Additional action button (optional)
                    >
                      Another Action
                    </Button> */}
                    <Tooltip title="Delete" onClick={() => setOpenAlert(true)}>
                      <Button variant="outlined" size="small" color="error">
                        Delete <DeleteOutlined />
                      </Button>
                      &nbsp;
                    </Tooltip>
                    <IconButton variant="outlined" color="warning" size="small" onClick={onClose}>
                      <CloseOutlined />
                    </IconButton>
                  </Stack>
                </Box>
              </Box>
            </DialogTitle>
          )}
          <DialogContent
            sx={{ display: 'flex', flexDirection: 'column', height: '100%' }} // Ensure DialogContent fills the available space
          >
            {!isEditMode && (
              <UserDetailsCard
                userDetails={userDetails}
                sx={{ flexGrow: 1 }} // Make UserDetailsCard fill the DialogContent
              />
            )}
            {isEditMode && (
              <EditUserForm
                setNumberOfUserChanges={setNumberOfUserChanges}
                userDetails={userDetails}
                sx={{ flexGrow: 1 }} // Make UserDetailsCard fill the DialogContent
              />
            )}
          </DialogContent>

          <DialogActions mx={5}></DialogActions>
        </Box>
      </Dialog>
      {/* <DeleteIntegrityRiskModal id={userDetails?.integrityRiskId} open={openAlert} handleClose={handleClose} /> */}
    </>
  );
}

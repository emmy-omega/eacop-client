import { useState } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { Checkbox, FormControlLabel, Button, Typography, Tooltip, Divider, Grid, Stack } from '@mui/material';
import Roles from 'modules/pdu-auction-admin/data/roles';
import { UserSwitchOutlined } from '@ant-design/icons';
import SuccessMessageModal from './SuccessMessageModal';
import FailMessageModal from './FailMessageModal';
import MainCard from 'components/MainCard';
import { useFormik } from 'formik';
import * as yup from 'yup';

export default function RolesAssignmentModal({ addUser, userDetails, open, onClose }) {
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [user, setUsers] = useState();
  const validationSchema = yup.object({
    userRoles: yup.array().min(1, 'At least one role must be selected')
  });

  const handleAddUser = () => {
    addUser(userDetails);
  };

  const formik = useFormik({
    initialValues: {
      userRoles: []
    },
    validationSchema,
    onSubmit: (values) => {
      const updatedUserList = { ...user, roles: values.userRoles };
      setUsers(updatedUserList);
      handleAddUser();
      handleShowSuccessModal();
    }
  });

  const handleRole = (role) => {
    const currentRoles = formik.values.userRoles;
    const updatedRoles = currentRoles.includes(role) ? currentRoles.filter((r) => r !== role) : [...currentRoles, role];

    formik.setFieldValue('userRoles', updatedRoles);
  };

  const handleShowSuccessModal = () => {
    setShowSuccessModal(true);
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
  };

  // const handleShowFailModal = () => {
  //   setShowFailModal(true);
  // };

  const handleCloseFailModal = () => {
    setShowFailModal(false);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        aria-labelledby="roles-assignment-dialog"
        sx={{
          '& .MuiDialog-paper': {
            width: '500px',
            maxWidth: '100%',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <DialogTitle sx={{ padding: 0 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            sx={{
              backgroundColor: 'white',
              color: 'white',
              padding: '16px 24px',
              borderRadius: '10px 10px 0 0'
            }}
          >
            <Typography variant="h6" component="span" color="black">
              <b>User Details</b>
              <br />
              <Typography color="black">
                {userDetails.Rank}: &nbsp; &nbsp;
                {userDetails.DisplayName}
              </Typography>
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            paddingY: 3
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              color: 'black',
              textAlign: 'left',
              fontWeight: 'bold',
              fontSize: '1rem'
            }}
          >
            Select Roles:
          </Typography>
          <MainCard content={false} sx={{ '& .MuiInputLabel-root': { fontSize: '0.875rem' } }}>
            <form noValidate onSubmit={formik.handleSubmit}>
              <Divider />
              <Box sx={{ p: 2.5 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={12}>
                    <Stack spacing={1}>
                      {Roles.map((role) => (
                        <FormControlLabel
                          key={role.key}
                          control={<Checkbox checked={formik.values.userRoles.includes(role.key)} onChange={() => handleRole(role.key)} />}
                          label={<Typography sx={{ fontSize: '1rem', fontWeight: 'medium' }}>{role.label}</Typography>}
                          onChange={(e) =>
                            formik.setFieldValue(
                              'userRoles',
                              e.target.value.split(',').map((role) => role.trim())
                            )
                          }
                        />
                      ))}
                    </Stack>
                    {formik.errors.userRoles && (
                      <Typography color="error" sx={{ fontSize: '0.875rem', marginTop: '8px' }}>
                        {formik.errors.userRoles}
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </Box>
              <Divider />
              <DialogActions
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  padding: '16px 24px',
                  backgroundColor: 'white',
                  borderRadius: '0 0 10px 10px'
                }}
              >
                <Tooltip title="Cancel">
                  <Button
                    onClick={onClose}
                    color="error"
                    variant="outlined"
                    sx={{
                      borderRadius: '20px',
                      paddingX: 2
                    }}
                  >
                    Cancel
                  </Button>
                </Tooltip>

                <Tooltip title="Assign Roles">
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="small"
                    sx={{
                      borderRadius: '20px',
                      paddingX: 2
                    }}
                  >
                    <span>Assign</span>&nbsp; <UserSwitchOutlined />
                  </Button>
                </Tooltip>
              </DialogActions>
            </form>
          </MainCard>
        </DialogContent>
      </Dialog>

      {showSuccessModal && (
        <SuccessMessageModal open={showSuccessModal} handleClose={handleCloseModal} message={`Roles Added Successfully`} btnLabel="Ok" />
      )}
      {showFailModal && (
        <FailMessageModal open={showFailModal} handleClose={handleCloseFailModal} message="Failure to add roles" btnLabel="Close" />
      )}
    </>
  );
}

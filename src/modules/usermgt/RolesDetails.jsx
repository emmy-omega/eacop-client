import {
  Grid,
  Box,
  Typography,
  IconButton,
  Button,
  List,
  ListItem,
  Stack,
  Divider,
  InputLabel,
  FormControl,
  Autocomplete,
  TextField,
  Chip,
  FormHelperText,
  CircularProgress,
  Tooltip
} from '@mui/material';
import { ArrowLeftOutlined, CloseOutlined, DeleteOutlined, EditFilled } from '@ant-design/icons';
import MainCard from 'components/MainCard';
import { useNavigate, useParams } from 'react-router';
import { useEffect, useState } from 'react';
import UserMgtApis from './UserMgtApis';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { openSnackbar } from 'api/snackbar';
import DeleteRoleModal from './DeleteRoleModal';

const RolesDetails = () => {
  const navigate = useNavigate();

  const [claims, setClaims] = useState([]);

  const [isEditMode, setIsEditMode] = useState(false);

  const [allClaims, setAllClaims] = useState([]);

  const [role, setRole] = useState({});

  const [deleteAlertIsOpen, setDeleteAlertIsOpen] = useState(false);

  const { id } = useParams();

  const handleClose = () => {
    setDeleteAlertIsOpen(false);
  };

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false };
        const result = await UserMgtApis.getRolesList(data, controller.signal);

        const roleDetails = result.find((role) => {
          return role.id === id;
        });

        setRole(roleDetails);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const getClaims = async () => {
      try {
        let data = { roleId: id };
        const result = await UserMgtApis.getRoleClaims(data, controller.signal);
        setClaims(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
        }
      }
    };

    getClaims();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const getAllClaims = async () => {
      try {
        let data = {};
        const result = await UserMgtApis.getAllRoleClaims(data, controller.signal);

        setAllClaims(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
        }
      }
    };

    getAllClaims();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, []);

  return (
    <Grid container spacing={0} sx={{ height: '100vh', width: '100%' }}>
      <DeleteRoleModal open={deleteAlertIsOpen} handleClose={handleClose} roleDetails={role}></DeleteRoleModal>
      {/* Full-width Role Card */}
      <Grid item xs={12}>
        <MainCard
          title={
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h4" component="span">
                <IconButton
                  color="primary"
                  onClick={() => navigate('/usermgt/roles')} // Replace with your actual navigation method
                  size="small"
                >
                  <ArrowLeftOutlined />
                </IconButton>
                Role Details
              </Typography>
              <Box display="flex" alignItems="center">
                {!isEditMode && (
                  <Tooltip title="Delete" onClick={() => setDeleteAlertIsOpen(true)}>
                    <Button variant="outlined" size="small" color="error">
                      Delete <DeleteOutlined />
                    </Button>
                    &nbsp;
                  </Tooltip>
                )}
                <Button
                  variant="outlined"
                  color="primary"
                  size="small"
                  onClick={() => {
                    setIsEditMode((_prevIsEditMode) => !_prevIsEditMode);
                  }}
                >
                  {!isEditMode ? (
                    <>
                      Edit <EditFilled />
                    </>
                  ) : (
                    ' Cancel Edit '
                  )}
                </Button>
              </Box>
            </Box>
          }
          sx={{ padding: 3 }} // Add padding for better spacing
        >
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            {role?.name}
          </Typography>

          {!isEditMode && (
            <Stack spacing={2} sx={{ width: '100%' }}>
              <Typography variant="subtitle1" color="textSecondary">
                Claims:
              </Typography>
              <List>
                {claims.map((claim, claimIndex) => (
                  <ListItem key={claimIndex} sx={{ border: '1px solid #e0e0e0', borderRadius: '4px', mb: 1 }}>
                    <Typography variant="body1">{claim?.claimValue}</Typography>
                  </ListItem>
                ))}
              </List>
            </Stack>
          )}
          {isEditMode && <UpdateClaimsForm role={role} allClaims={allClaims} claims={claims}></UpdateClaimsForm>}
        </MainCard>
      </Grid>
    </Grid>
  );
};

const UpdateClaimsForm = ({ role, allClaims, claims }) => {
  const formik = useFormik({
    initialValues: {
      role: role?.name,
      claims: claims.map((claimData) => {
        return claimData.claimValue;
      })
    },
    validationSchema: Yup.object().shape({
      role: Yup.string().required('Role is Required')
    }),
    onSubmit: async (values, { setErrors, setStatus, setSubmitting, resetForm }) => {
      try {
        let apiData = { ...values };
        apiData.roleclaims = values.claims;

        let response = await UserMgtApis.addRoleClaims(apiData);

        if (response === true) {
          openSnackbar({
            open: true,
            message: 'Role claims  updated successfully',
            variant: 'alert',
            alert: {
              color: 'success',
              severity: 'success',
              sx: {
                padding: '30px'
              }
            }
          }); // Added closing brace here
        } else {
          throw new Error('Error occurred updating role claims'); // Use Error for better handling
        }

        setSubmitting(false);
      } catch (err) {
        openSnackbar({
          open: true,
          message: err.errorMessage || err.message || 'An unexpected error occurred', // Fallback for error message
          variant: 'alert',
          alert: {
            color: 'error'
          }
        });
        setStatus({ success: false });
        setErrors({ submit: err.errorMessage || 'Submission failed' }); // Set a default message if none is provided
        setSubmitting(false);
      }
    }
  });

  const { errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue } = formik;
  console.log(' formik', formik);
  return (
    <form noValidate onSubmit={handleSubmit}>
      <Divider />
      <Box mt={5}>
        <InputLabel htmlFor="sectionId-select">
          <b>Select New Claims</b>
        </InputLabel>
        <FormControl
          fullWidth
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'grey.400',
              p: 1,
              '&:hover': {
                borderColor: 'primary.main'
              },
              '&.Mui-focused': {
                borderColor: 'primary.main'
              }
            }
          }}
        >
          <Autocomplete
            multiple
            id="claims-autocomplete"
            options={allClaims}
            getOptionLabel={(option) => option}
            value={values.claims}
            onChange={(event, newValue) => {
              console.log(' new value ', newValue);
              const validSelection = newValue.map((selectedClaim) => allClaims.find((claimValue) => claimValue === selectedClaim));
              setFieldValue('claims', validSelection);
            }}
            isOptionEqualToValue={(opt, claim) => {
              console.log(' option ', opt, ' values', claim);
              return opt === claim?.claimValue;
            }}
            renderInput={(params) => <TextField {...params} name="roles" placeholder="Add Roles" />}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  {...getTagProps({ index })}
                  key={index}
                  label={option}
                  deleteIcon={<CloseOutlined style={{ fontSize: '0.75rem' }} />}
                  sx={{ color: 'text.primary' }}
                />
              ))
            }
            sx={{
              '& .MuiOutlinedInput-root': {
                p: 0,
                '& .MuiAutocomplete-tag': {
                  m: 1
                },
                '& fieldset': {
                  display: 'none'
                },
                '& .MuiAutocomplete-endAdornment': {
                  display: 'none'
                },
                '& .MuiAutocomplete-popupIndicator': {
                  display: 'none'
                }
              }
            }}
          />
        </FormControl>
      </Box>
      <Box sx={{ p: 2.5 }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            {' '}
            {formik.touched && errors.submit && (
              <FormHelperText error sx={{ mt: 2 }}>
                {errors.submit}
              </FormHelperText>
            )}
          </Grid>
          <Grid item xs={12} sm={6}>
            <Button type="submit" fullWidth variant="contained" color="primary" disabled={isSubmitting}>
              Save Changes
              {isSubmitting && <CircularProgress size="1rem" sx={{ ml: 2 }} />}
            </Button>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Button type="reset" fullWidth variant="outlined" color="secondary" onClick={() => formik.resetForm()}>
              Reset Form
            </Button>
          </Grid>
        </Grid>
      </Box>
    </form>
  );
};

export default RolesDetails;

import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
// material-ui components
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import { Autocomplete, Chip, CircularProgress } from '@mui/material';
import { CloseOutlined } from '@ant-design/icons';
import MainCard from 'components/MainCard';
import UserMgtApis from '../UserMgtApis';
import { openSnackbar } from 'api/snackbar';

export default function CreateRoleForm() {
  const [claimsLoading, setClaimsLoading] = useState(false);

  const [allClaims, setAllClaims] = useState([]);

  const formik = useFormik({
    initialValues: {
      role: '',
      roleClaims: []
    },
    validationSchema: Yup.object().shape({
      role: Yup.string().required('Role is required'),
      roleClaims: Yup.array()
        .of(Yup.string().required('Each claim must be a valid string')) // Validate each element in the array
        .min(1, 'At least one role claim is required') // Require at least one item in the array
        .required('Role claims are required') // Ensure the array itself is required
    }),
    onSubmit: async (values, { setErrors, setStatus, setSubmitting, resetForm }) => {
      try {
        let apiData = { ...values };

        console.log(' apiData ', apiData);
        let response = await UserMgtApis.addRoleClaims(apiData);

        if (response) {
          openSnackbar({
            open: true,
            message: 'Role Create Successfully', // Fallback for error message
            variant: 'alert',
            alert: {
              severity: 'success',
              color: 'success',
              sx: { padding: '30px' }
            }
          });
        } else {
          throw new Error('Error occurred creating role'); // Use Error for better handling
        }

        setSubmitting(false);
      } catch (err) {
        openSnackbar({
          open: true,
          message: err.errorMessage || err.message || 'An unexpected error occurred', // Fallback for error message
          variant: 'alert',
          alert: {
            severity: 'error',
            color: 'error',
            sx: { padding: '30px' }
          }
        });
        setStatus({ success: false });
        setErrors({ submit: err.errorMessage || 'Submission failed' }); // Set a default message if none is provided
        setSubmitting(false);
      }
    }
  });

  useEffect(() => {
    const controller = new AbortController();
    setClaimsLoading(true);
    const fetchData = async () => {
      try {
        let data = {};
        const result = await UserMgtApis.getAllRoleClaims(data, { signal: controller.signal });
        setClaimsLoading(false);
        setAllClaims(result);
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

  const { errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue } = formik;

  return (
    <MainCard content={false} title="Create New Role" sx={{ '& .MuiInputLabel-root': { fontSize: '0.875rem' } }}>
      <form noValidate onSubmit={handleSubmit}>
        <Divider />
        <Box sx={{ p: 2.5 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Stack spacing={1}>
                <InputLabel htmlFor="role-input">Role</InputLabel>
                <FormControl fullWidth>
                  <TextField
                    id="role-input"
                    value={values.role}
                    onChange={handleChange}
                    name="role"
                    onBlur={handleBlur}
                    size="small"
                    variant="outlined"
                    placeholder="Enter Role"
                  />
                </FormControl>
                {touched.role && errors.role && <FormHelperText error>{errors.role}</FormHelperText>}
              </Stack>
            </Grid>
          </Grid>
        </Box>
        <Divider />
        <Box sx={{ p: 2.5 }}>
          <InputLabel htmlFor="sectionId-select">
            <b>Select New Claims</b>{' '}
            <Box p={0} m={0}>
              {claimsLoading && <CircularProgress size={15} />}
            </Box>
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
              name="roleCalims"
              value={values.roleClaims}
              onBlur={formik.handleBlur}
              onChange={(event, newValue) => {
                console.log(' new value ', newValue);
                const validSelection = newValue.map((selectedClaim) => allClaims.find((claimValue) => claimValue === selectedClaim));
                setFieldValue('roleClaims', validSelection);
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
          {errors.roleClaims && <FormHelperText error>{errors.roleClaims}</FormHelperText>}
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
                Submit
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
    </MainCard>
  );
}

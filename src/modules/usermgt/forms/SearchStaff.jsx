import React, { useEffect } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { CloseOutlined, SearchOutlined } from '@ant-design/icons';
import FormControl from '@mui/material/FormControl';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import { CircularProgress, Grid, Input, InputLabel, Typography } from '@mui/material';
import axiosServices from 'utils/axios';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import { openSnackbar } from 'api/snackbar';

function SearchStaff({ setSearchResult, setTouchedSearch, searchResult, setAdSearchIsLoading, adSearchIsLoading }) {
  let adSearchAbortController; // Declare a variable to hold the AbortController

  const formik = useFormik({
    initialValues: {
      search: ''
    },
    validationSchema: Yup.object({
      search: Yup.string().required('Field is required').max(20, 'Must be 20 characters or less')
    }),
    onSubmit: (values) => {
      if (adSearchAbortController) {
        adSearchAbortController.abort(); // Abort the previous request
      }
      // Create a new AbortController for the new request
      adSearchAbortController = new AbortController();
      const { signal } = adSearchAbortController; // Get the signal to attach to the request
      setAdSearchIsLoading(true);
      IntegrityRiskProfileApis.fetchAdUserData(values.search, { signal })
        .then((result) => {
          setSearchResult(result.data);
          setAdSearchIsLoading(false);
        })
        .catch((error) => {
          if (error.name !== 'AbortError') {
            setAdSearchIsLoading(false);
            openSnackbar({
              open: true,
              message: 'Username not found in Active Directory',
              variant: 'alert',
              anchorOrigin: { vertical: 'top', horizontal: 'right' },
              alert: {
                color: 'error',
                icon: null
              }
            });
          }
        });
    }
  });

  const handleClearSearchResults = () => {
    setSearchResult(null);
    formik.setFieldValue('search', '');
    setTouchedSearch(false);
  };

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        {/* Search Input and Button on the Same Line */}
        <Grid item xs={12} pb={2}>
          <Grid container spacing={2} alignItems="center">
            {/* Input Label */}
            <Grid item xs={3}>
              <InputLabel>
                Enter Staff Username: <span style={{ color: 'red' }}>*</span>
              </InputLabel>
            </Grid>

            {/* Input Field */}
            <Grid item xs={5}>
              <FormControl fullWidth>
                <Input
                  placeholder="Enter Username and Search..."
                  aria-label="Search"
                  name="search"
                  type="text"
                  onChange={(event) => {
                    formik.handleChange(event);
                    setSearchResult(null);
                  }}
                  onBlur={(event) => {
                    setTouchedSearch(true);
                    formik.handleBlur(event);
                  }}
                  value={formik.values.search}
                />
              </FormControl>
              {/* Error Message */}
              {formik.touched.search && formik.errors.search && (
                <FormHelperText error sx={{ pl: 1.75 }}>
                  {formik.errors.search}
                </FormHelperText>
              )}
            </Grid>

            {/* Search Button */}
            <Grid item xs={1}>
              {!searchResult && (
                <Button variant="contained" type="submit" disabled={adSearchIsLoading} fullWidth>
                  {adSearchIsLoading ? <CircularProgress size={20} /> : <SearchOutlined size={20} />}
                </Button>
              )}
              {searchResult && (
                <Button color="error" variant="contained" type="submit" fullWidth onClick={handleClearSearchResults}>
                  <CloseOutlined size={30} />
                </Button>
              )}
            </Grid>
          </Grid>
        </Grid>
      </form>
    </>
  );
}

export default SearchStaff;

export const SearchStaffResult = ({ searchResult }) => {
  return (
    <>
      <Grid container pb={2}>
        <Grid item xs={12} sm={4} px={1}>
          <Typography variant="body1">
            <strong>Name:</strong> {searchResult?.displayName}
          </Typography>
        </Grid>

        <Grid item xs={12} sm={4} px={1}>
          <Typography variant="body1">
            <strong> Title:</strong> {searchResult?.title}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={4} px={1}>
          <Typography variant="body1">
            <strong>Staff Id:</strong> {searchResult?.staffId}
          </Typography>
        </Grid>
      </Grid>
    </>
  );
};

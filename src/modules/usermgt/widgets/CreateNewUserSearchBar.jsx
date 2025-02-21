import React from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { CloseOutlined, SearchOutlined } from '@ant-design/icons';
import FormControl from '@mui/material/FormControl';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import { CircularProgress, Grid, Input, InputLabel } from '@mui/material';
import { openSnackbar } from 'api/snackbar';
import AuctionUserMgtApis from '../apis/AuctionUserMgtApis';

function CreateNewUserSearchBar({ setSearchResult, setTouchedSearch, searchResult, adSearchIsLoading, searchType }) {
  const formik = useFormik({
    initialValues: {
      search: ''
    },
    validationSchema: Yup.object({
      search: Yup.string().required('Field is required').max(20, 'Must be 20 characters or less')
    }),
    onSubmit: (values) => {
      AuctionUserMgtApis.fetchAllUsers(values.search)
        .then((result) => {
          setSearchResult(result.data);
        })
        .catch((error) => {
          if (error.name !== 'AbortError') {
            openSnackbar({
              open: true,
              message: 'Username not found in Active Directory',
              variant: 'alert',
              anchorOrigin: { vertical: 'top', horizontal: 'center' },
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
      {/* Search Input and Button on the Same Line */}
      <Grid item xs={12} pb={2}>
        <Grid container spacing={2} alignItems="center">
          {/* Input Label */}
          <Grid item xs={3}>
            <InputLabel>
              <b>
                {`Enter ${searchType} Username:`} <span style={{ color: 'red' }}>*</span>
              </b>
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
              <Button variant="contained" type="button" disabled={adSearchIsLoading} fullWidth onClick={formik.submitForm}>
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
    </>
  );
}

export default CreateNewUserSearchBar;

import React from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { SearchOutlined } from '@ant-design/icons';
import FormControl from '@mui/material/FormControl';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import { Grid, Input, InputLabel } from '@mui/material';
import Stack from '@mui/material/Stack';
import axiosServices from 'utils/axios';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';

function SearchBar({ setSearchResult, setTouchedSearch }) {
  const formik = useFormik({
    initialValues: {
      search: ''
    },
    validationSchema: Yup.object({
      search: Yup.string().required('Field is required').max(20, 'Must be 20 characters or less')
    }),
    onSubmit: (values) => {
      IntegrityRiskProfileApis.fetchAdUserData(axiosServices, values.search)
        .then((result) => {
          setSearchResult(result.data);
        })
        .catch(() => {
          alert('Account does not exist in the dummy data, Please create Account first');
        });
    }
  });

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={2}>
          {/* Search Input */}
          <Grid item xs={12} sm={12}>
            <Stack spacing={1}>
              <InputLabel> Enter Supervisor Username: </InputLabel>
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
              {formik.touched.search && formik.errors.search && (
                <FormHelperText error sx={{ pl: 1.75 }}>
                  {formik.errors.search}
                </FormHelperText>
              )}
              {/* Submit Button */}
              <Grid item xs={12}>
                <Stack direction="row" justifyContent="flex-end">
                  <Button variant="contained" size="small" type="submit">
                    <SearchOutlined size={50} />
                  </Button>
                </Stack>
              </Grid>
            </Stack>
          </Grid>
        </Grid>
      </form>
    </>
  );
}

export default SearchBar;

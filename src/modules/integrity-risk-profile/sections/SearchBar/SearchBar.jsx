import React from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { CloseOutlined, SearchOutlined } from '@ant-design/icons';
import FormControl from '@mui/material/FormControl';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import { Grid, Input, InputLabel } from '@mui/material';
import axiosServices from 'utils/axios';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';

function SearchBar({ setSearchResult, setTouchedSearch, searchResult }) {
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
              <InputLabel>Enter Supervisor Username:</InputLabel>
            </Grid>

            {/* Input Field */}
            <Grid item xs={3}>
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
            <Grid>
              {!searchResult && (
                <Button variant="contained" size="small" type="submit" fullWidth>
                  <SearchOutlined size={30} />
                </Button>
              )}
              {searchResult && (
                <Button color="error" variant="contained" size="small" type="submit" fullWidth onClick={handleClearSearchResults}>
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

export default SearchBar;

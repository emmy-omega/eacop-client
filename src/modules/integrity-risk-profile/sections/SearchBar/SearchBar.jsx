import React from 'react';
import * as Yup from 'yup';
import { useFormik, Form } from 'formik';
import { SearchOutlined } from '@ant-design/icons';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import OutlinedInput from '@mui/material/OutlinedInput';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import InputAdornment from '@mui/material/InputAdornment';
import { Grid, InputLabel, ListItemText, MenuItem, Typography } from '@mui/material';
import Stack from '@mui/material/Stack';
import Select from '@mui/material/Select';

function SearchBar({ setResult, setSearchResult }) {
  const dummyData = [
    { username: 'john_doe', name: 'John Doe' },
    { username: 'jane_smith', name: 'Jane Smith' },
    { username: 'alice_jones', name: 'Alice Jones' },
    { username: 'timmy_turner', name: 'Timmy Turner' }
  ];
  const formik = useFormik({
    initialValues: {
      search: ''
    },
    validationSchema: Yup.object({
      search: Yup.string().required('Field is required').max(20, 'Must be 20 characters or less')
    }),
    onSubmit: (values) => {
      const result = dummyData.filter((user) => user.username.includes(values.search));
      if (result.length > 0) {
        setResult(result);
        setSearchResult(result);
      } else {
        Alerts('Account does not exist in the dummy data, Please create Account first', formik);
      }
    }
  });

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={1}>
          <Grid>
            <Stack spacing={1}>
              <FormControl fullWidth>
                <OutlinedInput
                  placeholder="Enter Username and Search..."
                  aria-label="Search"
                  name="search"
                  type="text"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.search}
                  endAdornment={
                    <InputAdornment position="end">
                      <Button variant="contained" size="small">
                        <SearchOutlined size={50} />
                      </Button>
                    </InputAdornment>
                  }
                />
                {formik.touched.search && formik.errors.search && (
                  <FormHelperText error sx={{ pl: 1.75 }}>
                    {formik.errors.search}
                  </FormHelperText>
                )}
              </FormControl>
            </Stack>
          </Grid>
        </Grid>
      </form>
    </>
  );
}

export default SearchBar;

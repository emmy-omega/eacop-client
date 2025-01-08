import React from "react";
import Grid from '@mui/material/Grid';
import { ArrowBackIosNewOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {

  const navigate = useNavigate();

  const goToPlansList = () => {
    navigate('/dashboard');
  };

  return (
    <Grid container>
      <Button
        variant="outlined"
        color="primary"
        startIcon={<ArrowBackIosNewOutlined />}
        onClick={goToPlansList}
        style={{ marginBottom: '20px' }}
      >
        Back
      </Button>
      <Grid sm={12} md={12}>
        <h1>403 - Unauthorized Access</h1>
      </Grid>

    </Grid>
  );
};

export default Unauthorized;

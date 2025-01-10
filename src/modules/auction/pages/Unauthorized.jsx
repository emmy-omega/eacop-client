import React from "react";
import Grid from "@mui/material/Grid";
import { ArrowBackIosNewOutlined } from "@mui/icons-material";
import { Button, Card, CardContent, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

const Unauthorized = () => {
  const navigate = useNavigate();

  const goToPlansList = () => {
    navigate("/dashboard");
  };

  return (
    <Grid
      container
      alignItems="left"
      justifyContent="left"
      style={{ height: "40vh", backgroundColor: "#f5f5f5" }}
    >
      <Card style={{ padding: "20px", maxWidth: "800px", textAlign: "center" }}>
        <CardContent>
          <Typography variant="h4" color="error" gutterBottom>
            403 - Unauthorized
          </Typography>
          <Typography variant="body1" color="textSecondary" gutterBottom>
            You do not have permission to access this page. Please check your
            credentials or return to the dashboard.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<ArrowBackIosNewOutlined />}
            onClick={goToPlansList}
            style={{ marginTop: "20px" }}
          >
            Back to Dashboard
          </Button>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default Unauthorized;

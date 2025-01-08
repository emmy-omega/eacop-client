import React from 'react';
import { Card, CardContent, Typography, Grid } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';
import DescriptionIcon from '@mui/icons-material/Description';
import TagIcon from '@mui/icons-material/Tag';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { Box } from '@mui/system';
import Button from '@mui/material/Button';
import { ArrowBackIosNew } from '@mui/icons-material';

const ResultDetailsComponent = ({ result, onBack }) => {

  console.log(result);
  const getIcon = (key) => {
    switch (key) {
      case 'assetCategory':
        return <CategoryIcon />;
      case 'assetDescription':
        return <DescriptionIcon />;
      case 'assetNumber':
        return <TagIcon />;
      case 'department':
        return <AccountBoxIcon />;
      case 'instanceId':
        return <TagIcon />;
      case 'location':
        return <LocationOnIcon />;
      case 'tagNumber':
        return <TagIcon />;
      default:
        return null;
    }
  };

  if (!result) return null;

  return (
    <div>
      <Button onClick={onBack} style={{ marginBottom: '20px' }} startIcon={<ArrowBackIosNew />}>
        Back to Results
      </Button>
      {/*<h2>{result.assetNumber}</h2>*/}
      {/*<p>{result.assetDescription}</p>*/}
      {/*<p>{result.department}</p>*/}
      {/*<p>{result.location}</p>*/}
      {/*<p>*/}
      {/*  <strong>URL:</strong>{' '}*/}
      {/*  /!*<a href={result.url} target="_blank" rel="noopener noreferrer">*!/*/}
      {/*  /!*  {result.url}*!/*/}
      {/*  /!*</a>*!/*/}
      {/*</p>*/}
      {/* Add more fields as needed based on the API response */}
      <Card sx={{ margin: 'auto', boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom align="center">
            Asset Information
          </Typography>
          <Box>
            <Grid container spacing={2} justifyContent="center">
              <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <CategoryIcon sx={{ mr: 1 }} />
                <Typography variant="body1"><strong>Category:</strong> {result.assetCategory}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <DescriptionIcon sx={{ mr: 1 }} />
                <Typography variant="body1"><strong>Description:</strong> {result.assetDescription}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <TagIcon sx={{ mr: 1 }} />
                <Typography variant="body1"><strong>Asset Number:</strong> {result.assetNumber}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <AccountBoxIcon sx={{ mr: 1 }} />
                <Typography variant="body1"><strong>Department:</strong> {result.department}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <LocationOnIcon sx={{ mr: 1 }} />
                <Typography variant="body1"><strong>Location:</strong> {result.location}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <TagIcon sx={{ mr: 1 }} />
                <Typography variant="body1"><strong>Tag Number:</strong> {result.tagNumber}</Typography>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultDetailsComponent;

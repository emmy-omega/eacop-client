import { Grid, Box, Typography, IconButton, Button, Chip, List, ListItem, Stack, LinearProgress } from '@mui/material';
import { ArrowLeftOutlined } from '@ant-design/icons';
import MainCard from 'components/MainCard';
import { useNavigate, useParams } from 'react-router';
import UserMgtApis from './UserMgtApis';
import { useEffect, useState } from 'react';

const UserDetails = () => {
  return (
    <>
      {userDetailsLoading && (
        <>
          <Box sx={{ position: 'fixed', top: 0, left: 0, zIndex: 2001, width: '100%' }}>
            <LinearProgress color="primary" />
          </Box>
        </>
      )}
      {!userDetailsLoading && <></>}
    </>
  );
};

export default UserDetails;

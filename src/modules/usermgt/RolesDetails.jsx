import { Grid, Box, Typography, IconButton, Button, List, ListItem, Stack } from '@mui/material';
import { ArrowLeftOutlined, EditFilled } from '@ant-design/icons';
import MainCard from 'components/MainCard';
import { useNavigate, useParams } from 'react-router';
import { useEffect, useState } from 'react';
import UserMgtApis from './UserMgtApis';

const RolesDetails = () => {
  const navigate = useNavigate();

  const [claims, setClaims] = useState([]);

  const [role, setRole] = useState({});

  const { id } = useParams();

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        let data = { isDeleted: false };
        const result = await UserMgtApis.getRolesList(data, controller.signal);

        const roleDetails = result.find((role) => {
          return role.id === id;
        });

        setRole(roleDetails);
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

  useEffect(() => {
    const controller = new AbortController();
    const getClaims = async () => {
      try {
        let data = { roleId: id };
        const result = await UserMgtApis.getRoleClaims(data, controller.signal);
        setClaims(result);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
        }
      }
    };

    getClaims();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, []);

  return (
    <Grid container spacing={0} sx={{ height: '100vh', width: '100%' }}>
      {/* Full-width Role Card */}
      <Grid item xs={12}>
        <MainCard
          title={
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h4" component="span">
                <IconButton
                  color="primary"
                  onClick={() => navigate('/usermgt/roles')} // Replace with your actual navigation method
                  size="small"
                >
                  <ArrowLeftOutlined />
                </IconButton>
                Role Details
              </Typography>
              <Box display="flex" alignItems="center">
                <Button variant="outline" color="primary" size="small" onClick={() => {}}>
                  Edit Role <EditFilled />
                </Button>
              </Box>
            </Box>
          }
          sx={{ padding: 3 }} // Add padding for better spacing
        >
          <Stack spacing={2} sx={{ width: '100%' }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              {role?.name}
            </Typography>
            <Typography variant="subtitle1" color="textSecondary">
              Claims:
            </Typography>
            <List>
              {claims.map((claim, claimIndex) => (
                <ListItem key={claimIndex} sx={{ border: '1px solid #e0e0e0', borderRadius: '4px', mb: 1 }}>
                  <Typography variant="body1">{claim?.claimValue}</Typography>
                </ListItem>
              ))}
            </List>
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default RolesDetails;

import React from 'react';
import { Grid, Box, Typography, IconButton, Button, Chip, List, ListItem, Stack, LinearProgress } from '@mui/material';
import { ArrowLeftOutlined } from '@ant-design/icons';
import MainCard from 'components/MainCard';
import { useNavigate, useParams } from 'react-router';
import { useEffect, useState } from 'react';

export default function UserDetailsCard({ userDetails }) {
  return (
    <Grid item xs={12}>
      <Grid container spacing={3}>
        {/* User Information Card */}
        <Grid item xs={12}>
          <MainCard>
            {/* About Me Section */}
            <List sx={{ py: 0 }}>
              <ListItem>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={0.5}>
                      <Typography color="secondary">Department</Typography>
                      <Typography>{userDetails?.department}</Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={0.5}>
                      <Typography color="secondary">Division</Typography>
                      <Typography>{userDetails?.division}</Typography>
                    </Stack>
                  </Grid>
                </Grid>
              </ListItem>
              <ListItem>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={0.5}>
                      <Typography color="secondary">Staff ID</Typography>
                      <Typography>{userDetails?.staffId}</Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={0.5}>
                      <Typography color="secondary">Email</Typography>
                      <Typography>{userDetails?.email}</Typography>
                    </Stack>
                  </Grid>
                </Grid>
              </ListItem>
              <ListItem>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={0.5}>
                      <Typography color="secondary">Phone Number</Typography>
                      <Typography>{userDetails?.phoneNumber || 'N/A'}</Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={0.5}>
                      <Typography color="secondary">Created At</Typography>
                      <Typography>{new Date(userDetails?.createdAt).toLocaleDateString()}</Typography>
                    </Stack>
                  </Grid>
                </Grid>
              </ListItem>
            </List>
          </MainCard>
        </Grid>

        {/* Roles Card */}
        <Grid item xs={12}>
          <MainCard title="Assigned Roles">
            <List sx={{ py: 0 }}>
              {userDetails?.assignedRoles?.length > 0 ? (
                userDetails?.assignedRoles.map((role, index) => (
                  <ListItem key={index}>
                    <Typography>{role}</Typography>
                  </ListItem>
                ))
              ) : (
                <ListItem>
                  <Typography>No roles assigned</Typography>
                </ListItem>
              )}
            </List>
          </MainCard>
        </Grid>
      </Grid>
    </Grid>
  );
}

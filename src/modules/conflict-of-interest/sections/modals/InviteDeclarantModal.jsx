import React, { useState } from 'react';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { DebouncedInput } from 'components/third-party/react-table';
import { Form, Formik } from 'formik';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import MainCard from 'components/MainCard';

function InviteDeclarantModal() {
  const [globalSearch, setGlobalSearch] = useState('');
  return (
    <MainCard>
      <Formik
        onSubmit={(values) => {
          console.log(values);
        }}
      >
        <Form>
          <DialogTitle sx={{ textAlign: 'center' }}>Invite Participant</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 5 }}>
            <Grid container justifyContent="center">
              <Grid item sx={12} md={2}>
                <DebouncedInput
                  value={globalSearch ?? ''}
                  onFilterChange={(value) => setGlobalSearch(String(value))}
                  placeholder="Search Staff..."
                />
              </Grid>
            </Grid>
          </DialogContent>
        </Form>
      </Formik>
    </MainCard>
  );
}

export default InviteDeclarantModal;

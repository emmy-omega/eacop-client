import { Grid, List, ListItem, ListItemText } from '@mui/material';
import MainCard from 'components/MainCard';
import Stack from '@mui/material/Stack';
// import React, { useState } from 'react';
import React, { useState } from 'react';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';

//project imports

import IntegrityRiskIdentificationForm from './forms/IntegrityRiskIdentificationForm';
import DeleteIntegrityRiskModal from './modals/DeleteIntegrityRiskModal';
import IdentifiedRisksdata from '../data/IdentifiedRisks';
// import CloseCoiActivityModal from '../sections/modals/CloseCoiActivityModal';

function IntegrityDetail({ integrityRiskDetails }) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [deleteIntegrityRiskItemId, setDeleteIntegrityRiskItemId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [data, setData] = useState(IdentifiedRisksdata);
  const handleDelete = () => {
    setDeleteIntegrityRiskItemId(integrityRiskDetails.id);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setDeleteIntegrityRiskItemId(null);
  };

  const confirmDelete = () => {
    if (deleteIntegrityRiskItemId !== null) {
      const updatedData = data.filter((item) => item.id !== deleteIntegrityRiskItemId);
      setData(updatedData);
      handleClose();
    }
  };
  console.log('iddddddddd', deleteIntegrityRiskItemId);
  // const navigation = useNavigate();
  return (
    <MainCard>
      <Stack spacing={1}>
        <Stack direction="row" justifyContent="flex-end" spacing={0}>
          <Box sx={{ flexGrow: 1 }}>
            <Button
              variant="outlined"
              onClick={() => {
                setIsEditMode((prevState) => !prevState);
              }}
            >
              {isEditMode ? 'Close Form' : 'Edit Risk'}
            </Button>
            &nbsp;
          </Box>
          <Box sx={{ flexGrow: 0 }}>
            <Button variant="contained" color="error" onClick={() => handleDelete(integrityRiskDetails.id)}>
              Delete Integrity Risk
            </Button>
            &nbsp;
            <Button
              variant="contained"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              Close Activity
            </Button>
          </Box>
        </Stack>
        <Grid item xs={12}>
          {!isEditMode && (
            <MainCard title={integrityRiskDetails?.integrityRisk}>
              <Grid container spacing={0}>
                <Grid item xs={12} sm={12}>
                  <Stack spacing={0}>
                    <Typography variant="h5">Functional Area:</Typography>
                    <Typography color="secondary">{integrityRiskDetails?.functionalArea}</Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={12}>
                  <Stack spacing={0}>
                    <Typography variant="h5">Identification Date:</Typography>
                    <Typography color="secondary">{integrityRiskDetails?.identificationDate}</Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={12}>
                  <Stack spacing={0}>
                    <Typography variant="h5">Integrity Risk:</Typography>
                    <Typography color="secondary">{integrityRiskDetails?.integrityRisk}</Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={12}>
                  <Stack spacing={0}>
                    <Typography variant="h5">Risk Description:</Typography>
                    <Typography color="secondary">{integrityRiskDetails?.riskDescription}</Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={12}>
                  <Stack spacing={0}>
                    <Typography variant="h5">Root Cause:</Typography>
                    <List disablePadding>
                      {integrityRiskDetails?.rootCauses.map((cause, index) => (
                        <ListItem disablePadding key={index} style={{ listStyleType: 'disc' }}>
                          <ListItemText secondary={cause} />
                        </ListItem>
                      ))}
                    </List>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={12}>
                  <Stack spacing={0}>
                    <Typography variant="h5">Proposed Mitigation:</Typography>
                    <List disablePadding>
                      {integrityRiskDetails?.proposedMitigations.map((mitigation, index) => (
                        <ListItem disablePadding key={index} style={{ listStyleType: 'disc' }}>
                          <ListItemText secondary={mitigation} />
                        </ListItem>
                      ))}
                    </List>
                  </Stack>
                </Grid>
              </Grid>
            </MainCard>
          )}
        </Grid>
      </Stack>
      {deleteIntegrityRiskItemId !== null && (
        <DeleteIntegrityRiskModal id={deleteIntegrityRiskItemId} open={isModalOpen} handleClose={handleClose} onDelete={confirmDelete} />
      )}
      {isEditMode && <IntegrityRiskIdentificationForm integrityRiskDetails={integrityRiskDetails} />}
      <Grid item xs={12}>
        <Divider sx={{ borderWidth: 5 }} />
      </Grid>
      {/* <CloseCoiActivityModal id={id} activityName={activityData?.activityName} open={open} handleClose={handleClose} /> */}
    </MainCard>
  );
}

export default IntegrityDetail;

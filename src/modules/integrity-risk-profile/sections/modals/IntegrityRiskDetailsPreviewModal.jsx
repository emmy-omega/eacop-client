import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
// import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Fade from '@mui/material/Fade';
import Grid from '@mui/material/Grid';
// import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
// import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';

// third-party
// import { PatternFormat } from 'react-number-format';
// import { PDFDownloadLink } from '@react-pdf/renderer';

// project import
// import AlertCustomerDelete from './AlertCustomerDelete';
// import ListCard from './exportpdf/ListCard';
// import ListSmallCard from './exportpdf/ListSmallCard';

import MainCard from 'components/MainCard';
// import Avatar from 'components/@extended/Avatar';
import IconButton from 'components/@extended/IconButton';
import SimpleBar from 'components/third-party/SimpleBar';
import { PopupTransition } from 'components/@extended/Transitions';
// import { getImageUrl, ImagePath } from 'utils/getImageUrl';

// assets
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
// import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
// import MoreOutlined from '@ant-design/icons/MoreOutlined';

import DeleteIntegrityRiskModal from './DeleteIntegrityRiskModal';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';

// ==============================|| CUSTOMER - CARD PREVIEW ||============================== //

export default function IntegrityRiskDetailsPreviewModal({ integrityRiskDetails, open, onClose, profile }) {
  //, customer,  editCustomer
  const matchDownMD = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const [openAlert, setOpenAlert] = useState(false);
  const [submitStatus, setSubmitStatus] = useState();

  useEffect(() => {
    if (profile) {
      IntegrityRiskProfileApis.getIntegrityRiskProfile(profile?.integrityRiskProfileId).then((result) => {
        const status = result.isSubmitted;
        setSubmitStatus(status);
      });
    } else {
      console.log('No profile yet!!!!');
    }
  }, []);

  console.log('submit status is here', submitStatus);

  const handleClose = () => {
    setOpenAlert(!openAlert);
    onClose();
  };

  const [anchorEl, setAnchorEl] = useState(null);
  let openMenu = Boolean(anchorEl);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
    handleMenuClose();
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    openMenu = Boolean(null);
  };
  console.log('hera are the details statement', integrityRiskDetails);

  return (
    <>
      <Dialog
        open={open}
        TransitionComponent={PopupTransition}
        keepMounted
        onClose={onClose}
        aria-describedby="alert-dialog-slide-description"
        sx={{ '& .MuiDialog-paper': { width: 1024, maxWidth: 1, m: { xs: 1.75, sm: 2.5, md: 4 } } }}
      >
        <Box id="PopupPrint" sx={{ px: { xs: 2, sm: 3, md: 5 }, py: 1 }}>
          <DialogTitle sx={{ px: 0 }}>
            <List sx={{ width: 1, p: 0 }}>
              <ListItem
                disablePadding
                secondaryAction={
                  <>
                    {/* <IconButton
                      edge="end"
                      aria-label="comments"
                      color="secondary"
                      onClick={handleMenuClick}
                      sx={{ display: { xs: 'block', sm: 'none' } }}
                    >

                    </IconButton> */}
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="center"
                      spacing={0}
                      sx={{ display: { xs: 'none', sm: 'flex' } }}
                    >
                      {/* <PDFDownloadLink document={<ListCard customer={customer} />} fileName={`Customer-${customer.name}.pdf`}>
                        <Tooltip title="Export">
                          <IconButton color="secondary">
                            <DownloadOutlined />
                          </IconButton>
                        </Tooltip>
                      </PDFDownloadLink> */}
                      <Tooltip title="Edit">
                        <IconButton color="secondary">
                          <EditOutlined />
                        </IconButton>
                      </Tooltip>
                      {!submitStatus && (
                        <Tooltip title="Delete" onClick={handleAlertClose}>
                          {/* handleAlertClose */}
                          <IconButton color="error">
                            <DeleteOutlined />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </>
                }
              >
                {/* <ListItemAvatar sx={{ mr: 0.75 }}>
                  <Avatar
                    alt={customer.name}
                    size="lg"
                    src={getImageUrl(`avatar-${!customer.avatar ? 1 : customer.avatar}.png`, ImagePath.USERS)}
                  />
                </ListItemAvatar> */}
                {/* <ListItemText
                  primary={<Typography variant="h5">{customer.name}</Typography>}
                  secondary={<Typography color="secondary">{customer.role}</Typography>}
                /> */}
              </ListItem>
            </List>
          </DialogTitle>
          <Menu
            id="fade-menu"
            MenuListProps={{
              'aria-labelledby': 'fade-button'
            }}
            anchorEl={anchorEl}
            open={openMenu}
            onClose={handleMenuClose}
            TransitionComponent={Fade}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right'
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right'
            }}
          >
            <MenuItem sx={{ a: { textDecoration: 'none', color: 'inherit' } }}>
              {/* <PDFDownloadLink document={<ListSmallCard customer={customer} />} fileName={`Customer-${customer.name}.pdf`}>
                Export PDF
              </PDFDownloadLink> */}
            </MenuItem>
            <MenuItem>Edit</MenuItem>
            <MenuItem onClick={handleAlertClose}>Delete</MenuItem>
          </Menu>
          <DialogContent dividers sx={{ px: 0 }}>
            <SimpleBar sx={{ height: 'calc(100vh - 290px)' }}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={12} xl={12}>
                  <Grid container spacing={2.25}>
                    <Grid item xs={12}>
                      <MainCard title="Integrity Risk Details">
                        <List sx={{ py: 0 }}>
                          <ListItem divider>
                            <Grid container spacing={matchDownMD ? 0.5 : 3}>
                              <Grid item xs={12} md={6}>
                                <Stack spacing={0.5}>
                                  <Typography color="secondary">Functional Area:</Typography>
                                  <Typography>{integrityRiskDetails.integrityRiskFunctionalArea}</Typography>
                                </Stack>
                              </Grid>
                            </Grid>
                          </ListItem>
                          <ListItem divider>
                            <Grid container spacing={matchDownMD ? 0.5 : 3}>
                              <Grid item xs={12} md={6}>
                                <Stack spacing={0.5}>
                                  <Typography color="secondary">Risk Identified:</Typography>
                                  <Typography>{integrityRiskDetails.integrityRiskIdentified}</Typography>
                                </Stack>
                              </Grid>
                            </Grid>
                          </ListItem>
                          <ListItem divider>
                            <Grid container spacing={matchDownMD ? 0.5 : 3}>
                              <Grid item xs={12} md={6}>
                                <Stack spacing={0.5}>
                                  <Typography color="secondary">Risk Description:</Typography>
                                  <Typography>{integrityRiskDetails.integrityRiskDesc}</Typography>
                                </Stack>
                              </Grid>
                            </Grid>
                          </ListItem>
                          <ListItem divider>
                            <Grid container spacing={matchDownMD ? 0.5 : 3}>
                              <Grid item xs={12} md={6}>
                                <Stack spacing={0.5}>
                                  <Typography color="secondary">Root Cause:</Typography>
                                  <Typography>{JSON.parse(integrityRiskDetails.integrityRiskRootCause).join(', ')}</Typography>
                                </Stack>
                              </Grid>
                            </Grid>
                          </ListItem>
                          <ListItem>
                            <Grid container spacing={matchDownMD ? 0.5 : 3}>
                              <Grid item xs={12} md={6}>
                                <Stack spacing={0.5}>
                                  <Typography color="secondary">Mitigation:</Typography>
                                  <Typography>{JSON.parse(integrityRiskDetails.integrityRiskMitigation).join(', ')}</Typography>
                                </Stack>
                              </Grid>
                            </Grid>
                          </ListItem>
                        </List>
                      </MainCard>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </SimpleBar>
          </DialogContent>

          <DialogActions>
            <Button color="error" onClick={onClose}>
              Close
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
      <DeleteIntegrityRiskModal id={integrityRiskDetails.integrityRiskId} open={openAlert} handleClose={handleClose} />
    </>
  );
}

// IntegrityRiskDetailsPreviewModal.propTypes = {
//   customer: PropTypes.any,
//   open: PropTypes.bool,
//   onClose: PropTypes.func,
//   editCustomer: PropTypes.func
// };

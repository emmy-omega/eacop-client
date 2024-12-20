import React from 'react';
// material-ui
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
// third-party
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Box, Dialog, DialogContent, DialogTitle, Grid, TextField, Tooltip } from '@mui/material';
import { CloseOutlined, EditOutlined } from '@ant-design/icons';
import { PopupTransition } from 'components/@extended/Transitions';
import PropTypes from 'prop-types';
import { useState } from 'react';
import { openSnackbar } from 'api/snackbar';
import { InputLabel, Select, MenuItem } from '@mui/material';
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import SuccessMessageModal from 'modules/integrity-risk-profile/sections/modals/SuccessMessageModal';
import { useNavigate } from 'react-router';

function UpdateAuctionPlanForm({ open, handleCloseModal, AuctionPlanDetails }) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isResponse, setIsResponse] = useState(false);
  const navigate = useNavigate();
  const financialYears = ['2023-2024', '2024-2025', '2025-2026'];
  const handleResponse = () => {
    setIsResponse(true);
  };
  const handleUpdateClosure = () => {
    setIsResponse(false);
  };

  const validationSchema = yup.object({
    description: yup.string().required('Description is required'),
    financialYear: yup.string().required('Financial year is required'),
    startDate: yup.date().required('Start date is required'),
    viewDate: yup.date().required('View date is required'),
    bidDate: yup.date().required('Bid date is required'),
    closeDate: yup.date().required('Close date is required'),
    year: yup.date().required('Year is required')
  });
  function formatDateToLocal(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  }
  const updatedFormData = { ...AuctionPlanDetails };
  const formik = useFormik({
    initialValues: updatedFormData,
    validationSchema: validationSchema,
    enableReinitialize: true,
    onSubmit: (data) => {
      setIsSubmitting(true);
      const formattedData = {
        data: {
          ...data,
          startDate: formatDateToLocal(data.startDate),
          viewDate: formatDateToLocal(data.viewDate),
          bidDate: formatDateToLocal(data.bidDate),
          closeDate: formatDateToLocal(data.closeDate),
          year: formatDateToLocal(data.year)
        }
      };
      AuctionPlanApis.updateAuctionPlan(formattedData)
        .then(() => {
          handleResponse();
          window.location.reload();
          navigate(`/auction-management/auction-plans`);
        })
        .catch((error) => {
          let message = 'An error occurred';
          if (error?.response?.data) {
            message = error.response.data;
          }

          openSnackbar({
            open: true,
            message: message,
            variant: 'alert',
            alert: {
              color: 'error'
            }
          });
        })
        .finally(() => {
          setIsSubmitting(false);
          setIsSubmitted(true);
          setIsEditMode(true);
        });
    }
  });

  return (
    <>
      <Dialog
        open={open}
        TransitionComponent={PopupTransition}
        keepMounted
        onClose={handleCloseModal}
        sx={{
          '& .MuiDialog-paper': {
            width: 1024,
            maxWidth: 1,
            m: { xs: 1.75, sm: 2.5, md: 4 }
          }
        }}
      >
        <DialogTitle>
          <Stack direction="row" justifyContent="flex-end" spacing={0}>
            <Box sx={{ flexGrow: 0 }}>
              {!isSubmitted && (
                <Tooltip title="Edit Auction Plan">
                  <Button
                    variant="contained"
                    sx={{
                      backgroundColor: isEditMode ? 'red' : 'blue',
                      '&:hover': {
                        backgroundColor: isEditMode ? 'darkred' : 'darkblue'
                      }
                    }}
                    onClick={() => setIsEditMode(!isEditMode)}
                  >
                    {isEditMode ? 'Cancel' : 'Edit'} <EditOutlined />
                  </Button>
                </Tooltip>
              )}
            </Box>
            &nbsp; &nbsp;
            <Tooltip title="Close">
              <Button variant="outlined" color="warning" onClick={handleCloseModal}>
                Close &nbsp; <CloseOutlined />
              </Button>
            </Tooltip>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ px: { xs: 2, sm: 3, md: 5 }, py: 1 }}>
            <MainCard title="Edit Auction Plan">
              <form onSubmit={formik.handleSubmit}>
                <Box sx={{ p: 3 }}>
                  <Grid container spacing={3}>
                    <Grid item xs={6}>
                      <Stack spacing={2}>
                        <InputLabel htmlFor="financialYear">
                          <b>Select Financial Year:</b>
                        </InputLabel>
                        <Select
                          fullWidth
                          name="financialYear"
                          value={formik.values.financialYear}
                          onChange={formik.handleChange}
                          error={formik.touched.financialYear && Boolean(formik.errors.financialYear)}
                          helperText={formik.touched.financialYear && formik.errors.financialYear}
                          disabled={!isEditMode}
                        >
                          <MenuItem value="">
                            <em>Select Financial Year</em>
                          </MenuItem>
                          {financialYears.map((year) => (
                            <MenuItem key={year} value={year}>
                              {year}
                            </MenuItem>
                          ))}
                        </Select>
                      </Stack>
                    </Grid>
                    <Grid item xs={6}>
                      <Stack spacing={2}>
                        <InputLabel htmlFor="startDate">
                          <b>Start Date:</b>
                        </InputLabel>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DatePicker
                            label="Start Date"
                            inputFormat="dd/MM/yyyy" // Custom format
                            value={formik.values.startDate ? new Date(formik.values.startDate) : null}
                            name="startDate"
                            minDate={new Date()}
                            onChange={(date) => formik.setFieldValue('startDate', date)}
                            error={formik.touched.startDate && Boolean(formik.errors.startDate)}
                            helperText={formik.touched.startDate && formik.errors.startDate}
                            disabled={!isEditMode}
                          />
                        </LocalizationProvider>
                      </Stack>
                    </Grid>
                    <Grid item xs={6}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="viewDate">
                          <b>View Date:</b>
                        </InputLabel>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DatePicker
                            label="View Date"
                            inputFormat="dd/MM/yyyy"
                            value={formik.values.viewDate ? new Date(formik.values.viewDate) : null}
                            name="viewDate"
                            minDate={new Date()}
                            onChange={(date) => formik.setFieldValue('viewDate', date)}
                            error={formik.touched.viewDate && Boolean(formik.errors.viewDate)}
                            helperText={formik.touched.viewDate && formik.errors.viewDate}
                            disabled={!isEditMode}
                          />
                        </LocalizationProvider>
                      </Stack>
                    </Grid>

                    <Grid item xs={6}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="bidDate">
                          <b>Bid Date:</b>
                        </InputLabel>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DatePicker
                            label="View Date"
                            inputFormat="dd/MM/yyyy" // Custom format
                            value={formik.values.bidDate ? new Date(formik.values.bidDate) : null}
                            name="bidDate"
                            minDate={new Date()}
                            onChange={(date) => formik.setFieldValue('bidDate', date)}
                            error={formik.touched.bidDate && Boolean(formik.errors.bidDate)}
                            helperText={formik.touched.bidDate && formik.errors.bidDate}
                            disabled={!isEditMode}
                          />
                        </LocalizationProvider>
                      </Stack>
                    </Grid>
                    <Grid item xs={6}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="CloseDate">
                          <b>Close Date:</b>
                        </InputLabel>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DatePicker
                            label="Close Date"
                            inputFormat="dd/MM/yyyy"
                            value={formik.values.closeDate ? new Date(formik.values.closeDate) : null}
                            name="closeDate"
                            minDate={new Date()}
                            onChange={(date) => formik.setFieldValue('closeDate', date)}
                            error={formik.touched.closeDate && Boolean(formik.errors.closeDate)}
                            helperText={formik.touched.closeDate && formik.errors.closeDate}
                            disabled={!isEditMode}
                          />
                        </LocalizationProvider>
                      </Stack>
                    </Grid>
                    <Grid item xs={6}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="Year">
                          <b>Year:</b>
                        </InputLabel>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DatePicker
                            label="Year"
                            inputFormat="dd/MM/yyyy"
                            value={formik.values.year ? new Date(formik.values.year) : null}
                            name="year"
                            minDate={new Date()}
                            onChange={(date) => formik.setFieldValue('year', date)}
                            error={formik.touched.year && Boolean(formik.errors.year)}
                            helperText={formik.touched.year && formik.errors.year}
                            disabled={!isEditMode}
                          />
                        </LocalizationProvider>
                      </Stack>
                    </Grid>
                    <Grid item xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="coiActivityDescription">
                          <b>Auction Description:</b>
                        </InputLabel>
                        <TextField
                          fullWidth
                          id="description"
                          name="description"
                          placeholder="Enter Auction Description"
                          type="text"
                          multiline
                          rows={4}
                          value={formik.values.description}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          error={formik.touched.description && Boolean(formik.errors.description)}
                          helperText={formik.touched.description && formik.errors.description}
                          disabled={!isEditMode}
                        />
                      </Stack>
                    </Grid>
                    <Grid item xs={12}>
                      <Stack direction="row" justifyContent="flex-end">
                        {!isSubmitted && (
                          <AnimateButton>
                            <Button variant="contained" type="submit" disabled={!isEditMode || isSubmitting}>
                              Update
                            </Button>
                          </AnimateButton>
                        )}
                      </Stack>
                    </Grid>
                  </Grid>
                </Box>
              </form>
            </MainCard>
          </Box>
        </DialogContent>
      </Dialog>
      <SuccessMessageModal
        open={isResponse}
        handleClose={handleUpdateClosure}
        message={`Auction Plan Updated Successfully`}
        btnLabel="OK"
      />
    </>
  );
}

UpdateAuctionPlanForm.propTypes = {
  open: PropTypes.bool,
  handleCloseModal: PropTypes.func,
  AuctionPlanDetails: PropTypes.object
};
export default UpdateAuctionPlanForm;

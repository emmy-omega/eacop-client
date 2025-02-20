import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import FileSaver from 'file-saver';
import Papa from 'papaparse';
import { UploadFile, CloudUpload, WarningAmber } from '@mui/icons-material';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import AssetsPreview from '../pages/AssetsPreview';

const AssetsBulkUploadForm = () => {
  // State for storing parsed CSV data
  const [data, setData] = useState([]);
  // State for handling errors
  const [error, setError] = useState('');
  // State for toggling preview mode
  const [previewMode, setPreviewMode] = useState(false);
  // State for controlling the warning dialog
  const [openWarningModal, setOpenWarningModal] = useState(true);

  // Allowed file types
  const acceptedFileTypes = ['text/csv', 'application/vnd.ms-excel'];

  // Configure react-dropzone
  const { getRootProps, getInputProps } = useDropzone({
    accept: acceptedFileTypes,
    onDrop: (acceptedFiles) => {
      setError('');
      const file = acceptedFiles[0];

      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          const fileContent = reader.result;

          Papa.parse(fileContent, {
            header: true,
            skipEmptyLines: true,
            complete: (result) => {
              if (result.errors.length > 0) {
                setError(
                  'Error parsing file. Please ensure the file is properly formatted.'
                );
              } else {
                // Validate mandatory fields in the CSV
                const mandatoryFields = [
                  'Subject of Disposal',
                  'Department',
                  'Financial year',
                  'Disposal RefNo',
                  'Serial Number',
                  'Asset Type',
                  'Asset Code',
                  'Asset Description',
                  'Quantity',
                  'Currency',
                  'Reserve Price',
                  'Location'
                ];

                const missingFields = mandatoryFields.filter(
                  (field) => !result.meta.fields.includes(field)
                );

                if (missingFields.length > 0) {
                  setError(
                    `Missing mandatory fields: ${missingFields.join(', ')}`
                  );
                } else {
                  setData(result.data);
                }
              }
            },
            error: (error) => {
              console.error('Error parsing CSV:', error);
              setError(
                'Error parsing file. Please ensure the file is properly formatted.'
              );
            }
          });
        };
        reader.readAsText(file);
      }
    },
    onDropRejected: () => {
      setError('Unsupported file type. Please upload a CSV or Excel file.');
    }
  });
  const downloadTemplate = async () => {
    try {
      // Fetch the file from the public folder (or another endpoint)
      const response = await fetch('/src/assets/documents/Assets_Template.csv');
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const blob = await response.blob();
      // Save the file using FileSaver, with the desired filename
      FileSaver.saveAs(blob, 'Assets_Template.csv');
    } catch (error) {
      console.error('Error downloading the template:', error);
    }
  };
  // Handle preview mode activation
  const handleUpload = () => {
    if (data.length === 0) {
      setError('No data to submit.');
      return;
    }
    setPreviewMode(true);
  };

  // Render the preview mode if toggled on
  if (previewMode) {
    return <AssetsPreview assets={data} />;
  }

  return (
    <>
      {/* Warning Dialog that appears on page load */}
      <Dialog
        open={openWarningModal}
        onClose={() => setOpenWarningModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
          <WarningAmber
            sx={{ color: 'warning.main', marginRight: 1 }}
            fontSize="large"
          />
          <Typography variant="h6" component="div" fontWeight="bold">
            Important Notice
          </Typography>
        </DialogTitle>

        <DialogContent dividers>
          <Typography variant="body1" gutterBottom>
            You are required to use the <strong>standard CSV template</strong> to
            upload your assets data. If you do not have this CSV template:
          </Typography>
          <ul style={{ marginLeft: '20px' }}>
            <li>
              <Typography variant="body2">
                Please contact an <strong>Assets Manager</strong> to provide the
                correct file format.
              </Typography>
            </li>

            {/* <li>
              <Link
                component="button"
                variant="body2"
                onClick={downloadTemplate}
                sx={{ cursor: 'pointer', textDecoration: 'underline', color: 'primary.main' }}
              >
                Download the Excel Template Here
              </Link>{''} from our resources
            </li> */}
          </ul>
          <Typography variant="body2" color="textSecondary">
            If the format does not match exactly, the upload will not pass our
            validations and will fail.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'space-between', px: 3 }}>
          <Button
            onClick={() => setOpenWarningModal(false)}
            variant="contained"
            color="primary"
            startIcon={<CloudUpload />}
          >
            Proceed
          </Button>
        </DialogActions>
      </Dialog>

      {/* Main Bulk Upload Content */}
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },
          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #e3f2fd 0%, #90caf9 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, boxShadow 0.3s ease',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}
          >
            <UploadFile sx={{ mr: 1, color: 'primary.main' }} />
            Bulk Upload - Auction Assets
          </Typography>

          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Upload auction assets in bulk via CSV or Excel files. Ensure the
            format matches the required template.
          </Typography>
        </Box>

        <Box
          sx={{
            width: '40%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="90" />
        </Box>
      </Paper>

      <Paper
        sx={{
          p: 2,
          borderRadius: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: '5px',
            backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)'
          }
        }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h4" gutterBottom>
            Bulk Upload Auction Assets
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Upload a CSV file with the following mandatory fields only: Subject
            of Disposal, Department, Financial year, Disposal Reference Number,
            Serial Number, Asset Type, Asset Code, Asset Description, Quantity,
            Currency, Reserve Price, and Location.
          </Typography>

          {/* Dropzone Section */}
          <Box
            {...getRootProps()}
            sx={{
              border: '2px dashed #1976d2',
              borderRadius: '8px',
              p: 3,
              textAlign: 'center',
              cursor: 'pointer',
              mb: 3
            }}
          >
            <input {...getInputProps()} />
            <Typography variant="body1" color="textSecondary">
              Drag and drop a file here, or click to select a file
            </Typography>
            <Typography variant="caption" display="block">
              Accepted formats: CSV, Excel
            </Typography>

            {/* Upload Button */}
            <Button
              variant="contained"
              color="primary"
              sx={{
                mt: 2,
                textTransform: 'none',
                fontWeight: 'bold',
                borderRadius: '8px'
              }}
              startIcon={<CloudUpload />}
            >
              Upload CSV/Excel
            </Button>
          </Box>

          {/* Error Alert if any */}
          {error && <Alert severity="error">{error}</Alert>}

          {/* Preview of CSV Data */}
          {data.length > 0 && (
            <>
              <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Subject of Disposal</TableCell>
                      <TableCell>Department</TableCell>
                      <TableCell>Financial year</TableCell>
                      <TableCell>Disposal RefNo</TableCell>
                      <TableCell>Serial Number</TableCell>
                      <TableCell>Asset Type</TableCell>
                      <TableCell>Asset Code</TableCell>
                      <TableCell>Asset Description</TableCell>
                      <TableCell>Quantity</TableCell>
                      <TableCell>Currency</TableCell>
                      <TableCell>Reserve Price</TableCell>
                      <TableCell>Location</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          {row['Subject of Disposal'] || 'N/A'}
                        </TableCell>
                        <TableCell>{row['Department'] || 'N/A'}</TableCell>
                        <TableCell>{row['Financial year'] || 'N/A'}</TableCell>
                        <TableCell>{row['Disposal RefNo'] || 'N/A'}</TableCell>
                        <TableCell>
                          {row['Serial Number'] || 'N/A'}
                        </TableCell>
                        <TableCell>{row['Asset Type'] || 'N/A'}</TableCell>
                        <TableCell>{row['Asset Code'] || 'N/A'}</TableCell>
                        <TableCell>
                          {row['Asset Description'] || 'N/A'}
                        </TableCell>
                        <TableCell>{row['Quantity'] || 'N/A'}</TableCell>
                        <TableCell>{row['Currency'] || 'N/A'}</TableCell>
                        <TableCell>
                          {row['Reserve Price'] || 'N/A'}
                        </TableCell>
                        <TableCell>{row['Location'] || 'N/A'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Button
                variant="contained"
                color="primary"
                onClick={handleUpload}
                fullWidth
              >
                Submit Assets for Review
              </Button>
            </>
          )}
        </Box>
      </Paper>
    </>
  );
};

export default AssetsBulkUploadForm;

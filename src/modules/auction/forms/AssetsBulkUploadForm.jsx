// src/components/AssetsBulkUploadForm.js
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
  Alert
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';

import AssetsPreview from '../pages/AssetsPreview'; // Adjust the import path as needed

const AssetsBulkUploadForm = () => {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  const acceptedFileTypes = ['text/csv', 'application/vnd.ms-excel'];

  const { getRootProps, getInputProps } = useDropzone({
    accept: acceptedFileTypes,
    onDrop: (acceptedFiles) => {
      setError(''); // Reset errors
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
                setError('Error parsing file. Please ensure the file is properly formatted.');
              } else {
                // Validate mandatory fields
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

                const missingFields = mandatoryFields.filter(field => !result.meta.fields.includes(field));
                if (missingFields.length > 0) {
                  setError(`Missing mandatory fields: ${missingFields.join(', ')}`);
                } else {
                  setData(result.data);
                }
              }
            },
            error: (error) => {
              console.error('Error parsing CSV:', error);
              setError('Error parsing file. Please ensure the file is properly formatted.');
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

  const handleUpload = () => {
    if (data.length === 0) {
      setError('No data to submit.');
      return;
    }
    setPreviewMode(true);
  };

  return previewMode ? (
    <AssetsPreview assets={data} />
  ) : (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Bulk Upload Auction Assets
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        Upload a CSV file with the following mandatory fields only: Subject of Disposal, Department, Financial year, Disposal Reference
        Number, Serial Number, Asset Type, Asset Code, Asset Description, Quantity, Currency, Reserve Price, and Location.
      </Typography>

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
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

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
                    <TableCell>{row['Subject of Disposal'] || 'N/A'}</TableCell>
                    <TableCell>{row['Department'] || 'N/A'}</TableCell>
                    <TableCell>{row['Financial year'] || 'N/A'}</TableCell>
                    <TableCell>{row['Disposal RefNo'] || 'N/A'}</TableCell>
                    <TableCell>{row['Serial Number'] || 'N/A'}</TableCell>
                    <TableCell>{row['Asset Type'] || 'N/A'}</TableCell>
                    <TableCell>{row['Asset Code'] || 'N/A'}</TableCell>
                    <TableCell>{row['Asset Description'] || 'N/A'}</TableCell>
                    <TableCell>{row['Quantity'] || 'N/A'}</TableCell>
                    <TableCell>{row['Currency'] || 'N/A'}</TableCell>
                    <TableCell>{row['Reserve Price'] || 'N/A'}</TableCell>
                    <TableCell>{row['Location'] || 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Button variant="contained" color="primary" onClick={handleUpload} fullWidth>
            Submit Assets for Review
          </Button>
        </>
      )}
    </Box>
  );
};

export default AssetsBulkUploadForm;

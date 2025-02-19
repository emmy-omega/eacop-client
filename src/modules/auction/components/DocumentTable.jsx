import React from 'react';
import PropTypes from 'prop-types';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Button } from '@mui/material';
import { Delete, Visibility } from '@mui/icons-material';
import { Box } from '@mui/material';

const DocumentTable = ({ documentManagement, apiDocuments, attachmentInfo }) => {
  const { uploadedDocuments, handlePreview, handleDeleteClick } = documentManagement;

  return (
    <Box>
      <TableContainer component={Paper} sx={{ marginTop: '20px', marginBottom: '20px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <b>File Name</b>
              </TableCell>
              <TableCell>
                <b>Document Type</b>
              </TableCell>
              <TableCell>
                <b>Action</b>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {/* Uploaded Documents */}
            {(uploadedDocuments ?? []).map((doc, index) => (
              <TableRow key={`uploaded-${index}`}>
                <TableCell>{doc.file.name}</TableCell>
                <TableCell>{doc.type}</TableCell>
                <TableCell>
                  <IconButton edge="end" color="primary" onClick={() => handlePreview(doc)}>
                    <Visibility />
                  </IconButton>
                  <IconButton edge="end" color="error" onClick={() => handleDeleteClick(index)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}

            {/* API Retrieved Documents */}
            {(apiDocuments ?? []).map((doc, index) => (
              <TableRow key={`api-${index}`}>
                <TableCell>{doc.fileName}</TableCell>
                <TableCell>{doc.contentType}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" onClick={() => handlePreview(doc)}>
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {/* A Button to Upload Documents to the backend */}
      <Box sx={{ display: 'flex', gap: 2, mt: 4, mb: 4 }}>
        <Button
          onClick={() => {
            documentManagement.handleUploadToBackend(attachmentInfo);
          }}
          variant="contained"
          disabled={uploadedDocuments.length == 0}
        >
          Upload {uploadedDocuments.length > 1 ? 'Documents' : 'Document'}
        </Button>
      </Box>
    </Box>
  );
};

DocumentTable.propTypes = {
  documentManagement: PropTypes.shape({
    uploadedDocuments: PropTypes.array.isRequired,
    handlePreview: PropTypes.func.isRequired,
    handleDeleteClick: PropTypes.func.isRequired
  }).isRequired,
  apiDocuments: PropTypes.array.isRequired
};

export default DocumentTable;

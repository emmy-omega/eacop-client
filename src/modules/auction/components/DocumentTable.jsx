import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  Box,
  Typography
} from '@mui/material';
import { Delete, Visibility } from '@mui/icons-material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import ConfirmDialog from './ConfirmDialog';

const DocumentTable = ({ documentManagement, apiDocuments, attachmentInfo, user }) => {
  const { uploadedDocuments, handlePreview, handleDeleteClick } = documentManagement;
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const handleCancelConfirm = () => {
    setConfirmDialogOpen(false);
  };

  const handleSubmit = () => {
    setConfirmDialogOpen(true);
  };

  const handleConfirmAdd = () => {
    setConfirmDialogOpen(false);
    documentManagement.handleUploadToBackend(attachmentInfo);
  };
  return (
    <Box>
      {user.roles.includes('auction_manager') && (
        <Typography variant="h5" component="div" fontWeight="bold" sx={{ mb: 2, color: 'primary.main' }}>
          <UploadFileIcon sx={{ fontSize: 25, color: 'primary.main', mr: 1 }} />
          Documents
          <Box
            sx={{
              height: '2px',
              mt: 0.5,
              background: 'linear-gradient(to right, #1976d2, #42a5f5)'
            }}
          />
        </Typography>
      )}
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
      {user.roles.includes('handling_officer') && (
        <Box sx={{ display: 'flex', gap: 2, mt: 4, mb: 4 }}>
          <Button
            onClick={() => {
              handleSubmit();
            }}
            variant="contained"
            disabled={uploadedDocuments.length == 0}
          >
            Submit {uploadedDocuments.length > 1 ? 'Documents' : 'Document'}
          </Button>
        </Box>
      )}
      <ConfirmDialog
        title={uploadedDocuments.length > 1 ? 'Submit Documents' : 'Submit Document'}
        message={
          uploadedDocuments.length > 1
            ? '⚠️ Once you submit these documents, you will **not** be able to edit or change them.'
            : '⚠️ Once you submit this document, you will **not** be able to edit or change it.'
        }
        open={confirmDialogOpen}
        handleCancelConfirm={handleCancelConfirm}
        handleConfirmAdd={handleConfirmAdd}
      />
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

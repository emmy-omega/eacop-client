import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Button, TextField, MenuItem } from '@mui/material';
import { UploadFile } from '@mui/icons-material';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import UploadFileIcon from '@mui/icons-material/UploadFile';

const DOCUMENT_TYPES = ['Handover Certificate', 'Exit Note', 'Others'];

const DocumentUploadSection = ({ documentManagement, currentFile, selectedDocumentType }) => (
  <Box sx={{ marginTop: '10px' }}>
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <UploadFileIcon sx={{ fontSize: 25, color: 'primary.main', mr: 1 }} />
        <Typography variant="h5" fontWeight="bold" color="primary.main">
          Documents
        </Typography>
      </Box>
      <Box
        sx={{
          height: '2px',
          mt: 0.5,
          background: 'linear-gradient(to right, #1976d2, #42a5f5)'
        }}
      />
    </Box>
    <Button
      variant="contained"
      component="label"
      startIcon={<UploadFile />}
      sx={{ marginBottom: '8px', display: 'flex', justifyContent: 'flex-start' }}
    >
      Select File
      <input type="file" hidden onChange={documentManagement.handleFileUpload} />
    </Button>
    {currentFile && (
      <Typography variant="body2" sx={{ marginBottom: '10px', fontStyle: 'italic' }}>
        Selected File: {currentFile.name}
      </Typography>
    )}
    <TextField
      select
      label="Document Type"
      fullWidth
      value={selectedDocumentType}
      onChange={(e) => documentManagement.setSelectedDocumentType(e.target.value)}
      sx={{ marginBottom: '20px' }}
    >
      {DOCUMENT_TYPES.map((type) => (
        <MenuItem key={type} value={type}>
          {type}
        </MenuItem>
      ))}
    </TextField>

    {/* Add documents Button */}
    <Button
      variant="contained"
      onClick={documentManagement.handleAddDocument}
      disabled={currentFile === null || selectedDocumentType === ''}
    >
      Upload Document
    </Button>

    {/* Delete Confirmation Modal */}
    <DeleteConfirmationModal
      open={documentManagement.deleteModalOpen}
      onClose={() => documentManagement.setDeleteModalOpen(false)}
      onConfirm={documentManagement.handleRemoveDocument}
    />
  </Box>
);

DocumentUploadSection.propTypes = {
  documentManagement: PropTypes.shape({
    handleFileUpload: PropTypes.func.isRequired,
    setSelectedDocumentType: PropTypes.func.isRequired,
    handleAddDocument: PropTypes.func.isRequired,
    handleUploadToBackend: PropTypes.func.isRequired
  }).isRequired,
  currentFile: PropTypes.object,
  selectedDocumentType: PropTypes.string
};

export default DocumentUploadSection;

import { useState, useCallback } from 'react';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { openSnackbar } from 'api/snackbar';
import { useNavigate } from 'react-router-dom';

const useDocumentManagement = () => {
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [currentFile, setCurrentFile] = useState(null);
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const navigate = useNavigate();

  // Handle file upload
  const handleFileUpload = useCallback((e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      setCurrentFile(file);
    }
  }, []);

  // Handle adding the document
  const handleAddDocument = useCallback(() => {
    if (currentFile && selectedDocumentType) {
      setUploadedDocuments((prev) => [...prev, { file: currentFile, type: selectedDocumentType }]);
      setCurrentFile(null);
      setSelectedDocumentType('');
    }
  }, [currentFile, selectedDocumentType]);

  // Handle open delete modal
  const handleDeleteClick = useCallback((index) => {
    setDeleteIndex(index);
    setDeleteModalOpen(true);
  }, []);

  // Handle document remove documents
  const handleRemoveDocument = useCallback(() => {
    setUploadedDocuments((prev) => prev.filter((_, index) => index !== deleteIndex));
    setDeleteModalOpen(false);
    setDeleteIndex(null);
  }, [deleteIndex]);

  // Handle document preview
  const handlePreview = useCallback((doc) => {
    if (doc.file) {
      const fileURL = URL.createObjectURL(doc.file);
      window.open(fileURL, '_blank');
    } else if (doc.fileContent) {
      try {
        const byteCharacters = atob(doc.fileContent); // Decode base64
        const byteNumbers = new Uint8Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const fileBlob = new Blob([byteNumbers], { type: doc.contentType || 'application/pdf' });
        const fileURL = URL.createObjectURL(fileBlob);
        window.open(fileURL, '_blank');
      } catch (error) {
        console.error('Error decoding base64 file:', error);
      }
    } else {
      console.error('No valid document content to preview.');
    }
  }, []);

  // Close preview modal
  const handleClosePreview = useCallback(() => {
    setIsPreviewOpen(false);
    setPreviewUrl(null);
  }, []);

  // Handle documents upload
  const handleUploadToBackend = useCallback(
    async (attachmentInfo) => {
      try {
        if (!uploadedDocuments.length) {
          console.log('No documents to upload.');
          return;
        }

        const documents = await Promise.all(
          uploadedDocuments.map(
            (doc) =>
              new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                  try {
                    const base64File = reader.result.split(',')[1]; // Extract base64 content
                    resolve({
                      fileContent: base64File,
                      contentType: doc.file.type,
                      fileName: doc.file.name
                    });
                  } catch (error) {
                    reject(error);
                  }
                };
                reader.onerror = (error) => reject(error);
                reader.readAsDataURL(doc.file);
              })
          )
        );

        // Build the final payload with all attachments
        const payload = {
          data: {
            handoverId: attachmentInfo.handoverId,
            attachments: documents // Now contains multiple documents
          }
        };

        // Send request with multiple attachments
        let response = await AuctionPlanApis.finalizeHandover(payload);
        if (response?.header?.response_code === 200) {
          openSnackbar({
            message: 'Documents uploaded successfully, handover process closed',
            variant: 'alert',
            open: true,
            alert: {
              severity: 'success',
              color: 'success',
              sx: { padding: '30px' }
            }
          });
          navigate('/assets-management/handover-review');
        } else {
          console.log('Upload failed:', response);
        }
      } catch (error) {
        openSnackbar({
          message: 'Upload failed: ' + error.message,
          variant: 'alert',
          open: true,
          alert: { color: 'error' }
        });
      }
    },
    [navigate, uploadedDocuments]
  );

  return {
    uploadedDocuments,
    currentFile,
    selectedDocumentType,
    deleteModalOpen,
    setSelectedDocumentType,
    handleFileUpload,
    handleAddDocument,
    handleDeleteClick,
    handleRemoveDocument,
    setDeleteModalOpen,
    handlePreview,
    handleClosePreview,
    handleUploadToBackend
  };
};

export default useDocumentManagement;

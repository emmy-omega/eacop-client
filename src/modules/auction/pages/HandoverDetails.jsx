import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Paper, TextField } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import { openSnackbar } from 'api/snackbar';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { useAuctionLot } from '../hooks/useAuctionLot';
import useImageProcessing from '../hooks/useImageProcessing';
import useDocumentManagement from '../hooks/useDocumentManagement';
import DocumentUploadSection from '../components/DocumentUploadSection';
import BidderDetailsCard from '../components/BidderDetailsCard';
import ImageGallery from '../components/ImageGallery';
import PaymentSummaryTable from '../components/PaymentSummaryTable';
import LoadingScreen from 'components/LoadingScreen';
import ErrorScreen from 'components/ErrorScreen';
import DocumentTable from '../components/DocumentTable';
import RateReviewIcon from '@mui/icons-material/RateReview';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';

const HandoverDetails = () => {
  const navigate = useNavigate();
  const { handoverID } = useParams();
  const { lotID } = useParams();
  const {
    state: { user }
  } = useAuth();
  const { auctionLot, taxpayerInfo, isLoading, error } = useAuctionLot(lotID);
  const imageUrls = useImageProcessing(auctionLot?.images);
  const documentManagement = useDocumentManagement();
  const galleryImages = imageUrls || [];
  const imageDescriptions = auctionLot?.images?.map((img) => img.fileName) || [];
  const [handoverInfo, setHandoverInfo] = useState({
    remarks: '',
    author: user.username,
    handoverId: handoverID
  });
  const [handover, setHandover] = useState();

  // Retrieve Handover by ID
  useEffect(() => {
    const fetchHandover = async () => {
      const result = await AuctionPlanApis.getHandoverById(handoverID);
      setHandover(result.data);
      const res = result.data;
      console.log('handover....', res);
      if (res.status === 'APPROVED' || res.status === 'REJECTED') {
        const handoverComments = res.comments.findLast((comment) => comment.status === res.status).remarks;
        setHandoverInfo((prev) => ({ ...prev, remarks: handoverComments }));
      }
    };
    fetchHandover();
  }, [handoverID]);

  // Approve or Reject Handover
  const handleHandoverAction = async (isApproval) => {
    try {
      const response = await (isApproval
        ? AuctionPlanApis.approveHandover({ data: handoverInfo })
        : AuctionPlanApis.rejectHandover({ data: handoverInfo }));

      console.log('Handover details response', response?.header);

      if (response?.header?.response_code === 200) {
        openSnackbar({
          message: `Handover ${isApproval ? 'approved' : 'rejected'} successfully, certificate has been sent to the client`,
          variant: 'alert',
          open: true,
          alert: { severity: 'success', color: 'success' }
        });
        navigate('/assets-management/handover-review');
      }
    } catch (error) {
      openSnackbar({
        message: error?.response?.header?.response_message || 'An error occurred',
        variant: 'alert',
        open: true,
        alert: { color: 'error' }
      });
    }
  };

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={error} />;

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        backgroundColor: '#f5f5f5',
        borderRadius: 0,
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

      <Typography variant="h3" component="div" fontWeight="bold" sx={{ mb: 2, color: 'primary.main' }}>
        <SwapHorizIcon sx={{ fontSize: 25, color: 'primary.main', mr: 1 }} />
        Handover Details - ID: {handoverID}
        <Box
          sx={{
            height: '2px',
            mt: 0.5,
            background: 'linear-gradient(to right, #1976d2, #42a5f5)'
          }}
        />
      </Typography>

      <Paper sx={{ padding: 4 }}>
        {user.roles.includes('handling_officer') && handover?.status === 'APPROVED' && handover.attachments.length <= 3 && (
          <>
            <DocumentUploadSection
              documentManagement={documentManagement}
              currentFile={documentManagement.currentFile}
              selectedDocumentType={documentManagement.selectedDocumentType}
              onUpload={documentManagement.handleAddDocument}
              onFileSelect={(e) => {
                documentManagement.handleFileUpload(e);
              }}
              uploadedDocuments={documentManagement.uploadedDocuments}
              lotId={lotID}
              handoverId={handoverID}
            />
            <DocumentTable
              documentManagement={documentManagement}
              apiDocuments={handover.attachments}
              attachmentInfo={{ handoverId: handoverID, id: lotID }}
            />
          </>
        )}

        <ImageGallery images={galleryImages} descriptions={imageDescriptions} />
        <BidderDetailsCard taxpayerInfo={taxpayerInfo} auctionLot={auctionLot} />

        {user.roles.includes('auction_manager') && (
          <PaymentSummaryTable
            items={auctionLot.items || []}
            reservePrice={auctionLot.reservePrice}
            winningBid={auctionLot.bids?.find((bid) => bid.currentHighest === 'Y')}
          />
        )}

        {
          <Box>
            <Typography variant="h5" component="div" fontWeight="bold" sx={{ mb: 2, color: 'primary.main' }}>
              <RateReviewIcon sx={{ fontSize: 25, color: 'primary.main', mr: 1 }} />
              Review Section
              <Box
                sx={{
                  height: '2px',
                  mt: 0.5,
                  background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                }}
              />
            </Typography>
            <TextField
              label="Enter comments"
              multiline
              rows={4}
              fullWidth
              disabled={handover?.status === 'REJECTED' || handover?.status === 'APPROVED' || user.roles.includes('handling_officer')}
              value={handoverInfo.remarks}
              onChange={(e) => setHandoverInfo((prev) => ({ ...prev, remarks: e.target.value }))}
              sx={{ mb: 3 }}
            />
          </Box>
        }

        {handover?.status === 'REVIEW' && user.roles.includes('auction_manager') && (
          <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
            <Button onClick={() => handleHandoverAction(true)} variant="contained" color="success">
              Approve Handover
            </Button>
            {/* <Button onClick={() => handleHandoverAction(false)} variant="contained" color="error">
              Reject Handover
            </Button> */}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default HandoverDetails;

import React, { useState } from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { openSnackbar } from 'api/snackbar';
import useAuth from 'hooks/useAuth';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { useAuctionLot } from '../hooks/useAuctionLot';
import useImageProcessing from '../hooks/useImageProcessing';
import ImageGallery from '../components/ImageGallery';
import BidderDetailsCard from '../components/BidderDetailsCard';
import ReviewSection from '../components/ReviewSection';
import LoadingScreen from 'components/LoadingScreen';
import ErrorScreen from 'components/ErrorScreen';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ConfirmDialog from '../components/ConfirmDialog';

const AuctionedLotDetails = () => {
  const { lotID } = useParams();
  const navigate = useNavigate();
  const {
    state: { user }
  } = useAuth();
  const { auctionLot, taxpayerInfo, isLoading, error } = useAuctionLot(lotID);
  const imageUrls = useImageProcessing(auctionLot?.images);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const [handoverInfo, setHandoverInfo] = useState({
    remarks: '',
    author: user.username,
    auctionLotId: lotID
  });

  const [isRemarksEmpty, setIsRemarksEmpty] = useState(false);

  const handleCancelConfirm = () => {
    setConfirmDialogOpen(false);
  };

  const HandleValidation = () => {
    if (handoverInfo.remarks === '') {
      setIsRemarksEmpty(true);
      return;
    }
    setConfirmDialogOpen(true);
  };

  const handleConfirmAdd = () => {
    setConfirmDialogOpen(false);
    handleSubmit();
  };

  const handleSubmit = async () => {
    try {
      const formData = {
        data: {
          ...handoverInfo,
          recipientTin: taxpayerInfo.tin,
          recipientEmail: taxpayerInfo.taxpayerEmail,
          recipientContact: taxpayerInfo.contact,
          recipientName: taxpayerInfo.taxpayerName
        }
      };

      const response = await AuctionPlanApis.initiateHandover(formData);

      if (response?.header?.response_code === 200) {
        openSnackbar({
          message: 'Handover initiated Successfully and sent to the auction manager for Review',
          variant: 'alert',
          open: true,
          alert: { severity: 'success', color: 'success' }
        });
        navigate('/assets-management/handover-review');
      }
    } catch (error) {
      const message = error?.response?.header?.response_message || 'An error occurred';
      openSnackbar({
        message,
        open: true,
        variant: 'alert',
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
      <Typography variant="h4" component="div" fontWeight="bold" sx={{ mb: 2, color: 'primary.main' }}>
        <LocalOfferIcon sx={{ fontSize: 25, color: 'primary.main', mr: 1 }} />
        Lot Details - Lot ID: {auctionLot.instanceId}
        <Box
          sx={{
            height: '2px',
            mt: 0.5,
            background: 'linear-gradient(to right, #1976d2, #42a5f5)'
          }}
        />
      </Typography>

      <Paper sx={{ padding: 4 }}>
        <ImageGallery images={imageUrls} descriptions={auctionLot.images?.map((img) => img.fileName) || []} />

        <BidderDetailsCard taxpayerInfo={taxpayerInfo} auctionLot={auctionLot} />

        <ReviewSection
          value={handoverInfo.remarks}
          onChange={(e) => setHandoverInfo((prev) => ({ ...prev, remarks: e.target.value }))}
          onSubmit={HandleValidation}
          isRemarksEmpty={isRemarksEmpty}
        />
        <ConfirmDialog
          title="Initiate Handover"
          message="Are you sure you want to initiate this handover?"
          open={confirmDialogOpen}
          handleCancelConfirm={handleCancelConfirm}
          handleConfirmAdd={handleConfirmAdd}
        />
      </Paper>
    </Box>
  );
};

export default AuctionedLotDetails;

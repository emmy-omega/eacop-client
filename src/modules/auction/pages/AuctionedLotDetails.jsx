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

const AuctionedLotDetails = () => {
  const { lotID } = useParams();
  const navigate = useNavigate();
  const {
    state: { user }
  } = useAuth();
  const { auctionLot, taxpayerInfo, isLoading, error } = useAuctionLot(lotID);
  const imageUrls = useImageProcessing(auctionLot?.images);

  const [handoverInfo, setHandoverInfo] = useState({
    remarks: '',
    author: user.username,
    auctionLotId: lotID
  });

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
          message: 'Handover initiated Successfully and sent to the supervisor for Review',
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
    <Box sx={{ padding: '20px' }}>
      <Typography variant="h4" sx={{ fontWeight: '600', mb: 4 }}>
        Lot Details - Lot ID: {auctionLot.instanceId}
      </Typography>

      <ImageGallery images={imageUrls} descriptions={auctionLot.images?.map((img) => img.fileName) || []} />

      <Paper sx={{ padding: 4 }}>
        <BidderDetailsCard taxpayerInfo={taxpayerInfo} auctionLot={auctionLot} />

        <ReviewSection
          value={handoverInfo.remarks}
          onChange={(e) => setHandoverInfo((prev) => ({ ...prev, remarks: e.target.value }))}
          onSubmit={handleSubmit}
        />
      </Paper>
    </Box>
  );
};

export default AuctionedLotDetails;

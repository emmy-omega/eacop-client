import React, { useState } from 'react';
import { Box, Typography, Paper, IconButton } from '@mui/material';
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
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ConfirmDialog from '../components/ConfirmDialog';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GenericError from 'pages/maintenance/GenericError';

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

  if (error) return <GenericError />;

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
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },
          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton onClick={() => navigate(-1)} aria-label="Go back">
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h4" fontWeight={600} display="flex" alignItems="center">
              <LocalOfferIcon sx={{ mr: 1, color: 'primary.main' }} />
              Lot Details - Lot ID: {auctionLot.instanceId}
            </Typography>
            <Typography variant="subtitle1" mt={1}>
              Review the lot details, record your observations in the review section, and submit them for auction manager approval.
            </Typography>
          </Box>
        </Box>
        <Box
          sx={{
            width: '5%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="70" />
        </Box>
      </Paper>
      {isLoading ? (
        <LoadingScreen />
      ) : (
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
      )}
    </Box>
  );
};

export default AuctionedLotDetails;

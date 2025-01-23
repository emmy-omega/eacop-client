import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Chip,
  Typography,
  Grid,
  Box,
  IconButton,
  Modal,
  Divider,
  CardMedia,
} from '@mui/material';
import {
  Visibility,
  ArrowBackIosNewRounded,
  ArrowForwardIosRounded,
} from '@mui/icons-material';
import Slider from 'react-slick';
import { API_URL } from '../../../../api/apiConstants';

// Custom arrow component for slick slider
const ArrowButton = ({ IconComponent, onClick, style }) => (
  <Box
    onClick={onClick}
    sx={{
      position: 'absolute',
      top: '50%',
      transform: 'translateY(-50%)',
      zIndex: 2,
      cursor: 'pointer',
      ...style,
    }}
  >
    <IconComponent style={{ fontSize: 20, color: '#fff' }} />
  </Box>
);

const PrevArrow = (props) => (
  <ArrowButton
    IconComponent={ArrowBackIosNewRounded}
    onClick={props.onClick}
    style={{ left: '10px' }}
  />
);

const NextArrow = (props) => (
  <ArrowButton
    IconComponent={ArrowForwardIosRounded}
    onClick={props.onClick}
    style={{ right: '10px' }}
  />
);

const LotDisplay = ({ lotData }) => {
  const [openModal, setOpenModal] = useState(false);
  const [selectedLot, setSelectedLot] = useState(null);

  // Slick slider settings
  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: true,
    arrows: true,
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
  };

  // Base image URL
  const baseImageUrl = `${API_URL}/v1/attachment/image?instanceId=`;

  // Guard against empty or undefined lotData
  if (!lotData || lotData.length === 0) {
    return <Typography variant="body1">No lots available.</Typography>;
  }

  // Handle modal open/close
  const handleOpenModal = (lot) => {
    setSelectedLot(lot);
    setOpenModal(true);
  };
  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedLot(null);
  };

  return (
    <Box p={1}>
      <Grid container spacing={2}>
        {lotData.map((lot) => {
          // Optional: show a cover image if available
          const coverImage =
            lot.images && lot.images.length > 0
              ? `${baseImageUrl}${lot.images[0].instanceId}`
              : null;

          return (
            <Grid item xs={12} key={lot.instanceId}>
              <Card
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  p: 2,
                  borderRadius: 2,
                  boxShadow: 3,
                  transition: 'box-shadow 0.3s, transform 0.3s',
                  overflow: 'hidden',
                  '&:hover': {
                    boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.15)',
                    transform: 'scale(1.01)',
                  },
                }}
              >
                {/* Minimal Info on the left */}
                <CardContent sx={{ flex: 1 }}>
                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {lot.description || 'Lot'}
                    </Typography>
                    {lot.status === 'AVAILABLE' ? (
                      <Chip label="Available" color="success" size="small" />
                    ) : (
                      <Chip label={lot.status} color="error" size="small" />
                    )}
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    <strong>Reserve Price:</strong> {lot.currency}{' '}
                    {lot.reservePrice}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Bid Interval:</strong> {lot.currency}{' '}
                    {lot.bidIncrementInterval}
                  </Typography>
                </CardContent>

                {/* Display the cover image if available */}
                {coverImage ? (
                  <CardMedia
                    component="img"
                    image={coverImage}
                    alt={lot.description}
                    sx={{
                      width: 120,
                      height: 90,
                      objectFit: 'cover',
                      borderRadius: 1,
                      mr: 2,
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 120,
                      height: 90,
                      backgroundColor: '#f0f0f0',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: 1,
                      mr: 2,
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      No Image
                    </Typography>
                  </Box>
                )}

                {/* Visibility Icon to open the modal */}
                <IconButton
                  onClick={() => handleOpenModal(lot)}
                  color="primary"
                  size="large"
                >
                  <Visibility />
                </IconButton>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Modal for Full Lot Details, including images */}
      <Modal open={openModal} onClose={handleCloseModal}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', sm: 600 },
            bgcolor: 'background.paper',
            p: 3,
            boxShadow: 24,
            borderRadius: 2,
            maxHeight: '80vh',
            overflowY: 'auto',
          }}
        >
          {selectedLot && (
            <>
              {/* Images Slider (at the top) */}
              {selectedLot.images && selectedLot.images.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Slider {...sliderSettings}>
                    {selectedLot.images.map((image) => (
                      <div key={image.instanceId}>
                        <img
                          src={`${baseImageUrl}${image.instanceId}`}
                          alt={image.fileName}
                          style={{
                            width: '100%',
                            height: '300px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                          }}
                        />
                      </div>
                    ))}
                  </Slider>
                </Box>
              )}

              {/* Lot Details */}
              <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold' }}>
                {selectedLot.description}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Status:</strong> {selectedLot.status}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Reserve Price:</strong> {selectedLot.currency}{' '}
                {selectedLot.reservePrice}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Bid Interval:</strong> {selectedLot.currency}{' '}
                {selectedLot.bidIncrementInterval}
              </Typography>

              <Divider sx={{ my: 2 }} />

              {/* Lot Items */}
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 'medium' }}>
                Lot Items
              </Typography>
              {selectedLot.items && selectedLot.items.length > 0 ? (
                selectedLot.items.map((item) => (
                  <Box key={item.instanceId} sx={{ mb: 2 }}>
                    <Typography variant="body2">
                      • <strong>Description:</strong> {item.description}
                    </Typography>
                    <Typography variant="body2">
                      • <strong>Quantity:</strong> {item.quantity}
                    </Typography>
                    <Typography variant="body2">
                      • <strong>Location:</strong> {item.location}
                    </Typography>
                    <Typography variant="body2">
                      • <strong>Asset Code:</strong> {item.assetCode}
                    </Typography>
                    <Typography variant="body2">
                      • <strong>Asset Type:</strong> {item.assetType}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2">No items found for this lot.</Typography>
              )}
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default LotDisplay;

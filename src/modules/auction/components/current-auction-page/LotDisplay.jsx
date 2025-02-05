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
  ToggleButton,
  ToggleButtonGroup,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Paper,
} from '@mui/material';
import {
  Visibility,
  ArrowBackIosNewRounded,
  ArrowForwardIosRounded,
} from '@mui/icons-material';
import TableChartIcon from '@mui/icons-material/TableChart';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import Slider from 'react-slick';
import { API_URL } from '../../../../api/apiConstants';

// ============================
// Custom Arrow Component for Slider
// ============================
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
  <ArrowButton IconComponent={ArrowBackIosNewRounded} onClick={props.onClick} style={{ left: '10px' }} />
);

const NextArrow = (props) => (
  <ArrowButton IconComponent={ArrowForwardIosRounded} onClick={props.onClick} style={{ right: '10px' }} />
);

// ============================
// Main Component: LotDisplay
// ============================
const LotDisplay = ({ lotData }) => {
  const [openModal, setOpenModal] = useState(false);
  const [selectedLot, setSelectedLot] = useState(null);
  const [viewMode, setViewMode] = useState('card'); // 'card' or 'table'

  // Slick slider settings for modal image slider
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

  // Base image URL (append instanceId to load the image)
  const baseImageUrl = `${API_URL}/v1/attachment/image?instanceId=`;

  // If no data, show a message
  if (!lotData || lotData.length === 0) {
    return <Typography variant="body1">No lots available.</Typography>;
  }

  // Modal open/close handlers
  const handleOpenModal = (lot) => {
    setSelectedLot(lot);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedLot(null);
  };

  // Handle view mode toggle
  const handleViewModeChange = (event, newMode) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  return (
    <Box p={1}>
      {/* Toggle between Card and Table view */}
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewModeChange}
          size="small"
          aria-label="view mode"
        >
          <ToggleButton value="card" aria-label="card view">
            <ViewModuleIcon />
          </ToggleButton>
          <ToggleButton value="table" aria-label="table view">
            <TableChartIcon />
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {viewMode === 'card' ? (
        // ============================
        // CARD VIEW
        // ============================
        <Grid container spacing={2}>
          {lotData.map((lot) => {
            // Use the first image (if available) as the cover image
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
                  {/* Minimal Info on the Left */}
                  <CardContent sx={{ flex: 1 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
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
                      <strong>Reserve Price:</strong> {lot.currency} {lot.reservePrice}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Bid Interval:</strong> {lot.currency} {lot.bidIncrementInterval}
                    </Typography>
                  </CardContent>

                  {/* Cover Image */}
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

                  {/* Action Button */}
                  <IconButton onClick={() => handleOpenModal(lot)} color="primary" size="large">
                    <Visibility />
                  </IconButton>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        // ============================
        // TABLE VIEW
        // ============================
        <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Lot ID</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Reserve Price</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Bid Interval</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Image</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lotData.map((lot) => (
                <TableRow key={lot.instanceId} hover>
                  <TableCell>{lot.instanceId || '-'}</TableCell>
                  <TableCell>{lot.description || 'Lot'}</TableCell>
                  <TableCell>
                    {lot.status === 'AVAILABLE' ? (
                      <Chip label="Available" color="success" size="small" />
                    ) : (
                      <Chip label={lot.status} color="error" size="small" />
                    )}
                  </TableCell>
                  <TableCell>
                    {lot.currency} {lot.reservePrice}
                  </TableCell>
                  <TableCell>
                    {lot.currency} {lot.bidIncrementInterval}
                  </TableCell>
                  <TableCell>
                    {lot.images && lot.images.length > 0 ? (
                      <CardMedia
                        component="img"
                        image={`${baseImageUrl}${lot.images[0].instanceId}`}
                        alt={lot.description}
                        sx={{
                          width: 60,
                          height: 60,
                          objectFit: 'cover',
                          borderRadius: 1,
                        }}
                      />
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        No Image
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleOpenModal(lot)} color="primary" size="small">
                      <Visibility />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Modal for Full Lot Details */}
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
              {/* Image Slider if images exist */}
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
                <strong>Reserve Price:</strong> {selectedLot.currency} {selectedLot.reservePrice}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Bid Interval:</strong> {selectedLot.currency} {selectedLot.bidIncrementInterval}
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

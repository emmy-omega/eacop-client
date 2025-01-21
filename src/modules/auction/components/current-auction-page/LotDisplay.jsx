import React from 'react';
import { Card, CardContent, Chip, Typography, Grid, CardMedia, Box } from '@mui/material';
import { ShoppingCart, Image, ArrowBackIosNewRounded, ArrowForwardIosRounded } from '@mui/icons-material';
import { API_URL } from '../../../../api/apiConstants';
import Slider from 'react-slick';
import Divider from '@mui/material/Divider';

const LotDisplay = ({ lotData }) => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: true,
    // autoplay: true,
    // autoplaySpeed: 2000,
    cssEase: 'linear',
    arrows: true,
    prevArrow: (
      <div style={{ position: 'absolute', top: '50%', left: '10px', zIndex: 1 }}>
        <ArrowBackIosNewRounded style={{ fontSize: 15, color: 'black' }} />
      </div>
    ),
    nextArrow: (
      <div style={{ position: 'absolute', top: '50%', right: '10px', zIndex: 1 }}>
        <ArrowForwardIosRounded style={{ fontSize: 15, color: 'black' }} />
      </div>
    )
  };

  // Define a base URL where the images are hosted
  const baseImageUrl = API_URL + '/v1/attachment/image?instanceId='; // Change this URL as per your hosting setup

  if (lotData === undefined || lotData.length === 0) {
    return <Typography variant="body1">No lots available</Typography>;
  }

  return (
    <Box padding={1}>
      <Grid container spacing={3}>
        {lotData.map((lot) => (
          <Grid item xs={12} sm={6} md={3} key={lot.instanceId}>
            <Card
              sx={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 2,
                borderRadius: 2,
                boxShadow: 3,
                marginBottom: 2,
                transition: 'box-shadow 0.3s, transform 0.3s',
                '&:hover': {
                  boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.15)',
                  transform: 'scale(1.02)',
                },
                '&:hover .hover-details': {
                  display: 'block',
                },
              }}
            >
              {/* Main Content Section */}
              <CardContent sx={{ flex: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: '600', marginBottom: '8px' }}>
                  {lot.description}
                  {lot.status === 'AVAILABLE' ? (
                    <Chip label="Available" color="success" size="small" sx={{ marginLeft: 2 }} />
                  ) : (
                    <Chip label={lot.status} color="error" size="small" sx={{ marginLeft: 2 }} />
                  )}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Reserve Price: {lot.currency} {lot.reservePrice}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Bid Interval: {lot.currency} {lot.bidIncrementInterval}
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2" sx={{ fontWeight: '600', marginBottom: '8px' }}>
                  <ShoppingCart sx={{ marginRight: 1 }} />
                  Lot Items:
                </Typography>
                {lot.items.map((item) => (
                  <Box key={item.instanceId} sx={{ marginBottom: 1 }}>
                    <Typography variant="body2">Description: {item.description}</Typography>
                    <Typography variant="body2">Quantity: {item.quantity}</Typography>
                    <Typography variant="body2">Location: {item.location}</Typography>
                    <Typography variant="body2">Asset Code: {item.assetCode}</Typography>
                    <Typography variant="body2">Asset Type: {item.assetType}</Typography>
                  </Box>
                ))}
              </CardContent>

              {/* Hover Details Section */}
              <Box
                className="hover-details"
                sx={{
                  display: 'none',
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '300px',
                  height: '100%',
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  color: 'white',
                  overflow: 'hidden',
                  borderRadius: '8px',
                  padding: 2,
                  zIndex: 10,
                }}
              >
                <Typography variant="h6" sx={{ marginBottom: 2 }}>
                  Images
                </Typography>
                <Slider {...settings}>
                  {lot.images.map((image) => (
                    <div key={image.instanceId}>
                      <img
                        src={`${baseImageUrl}${image.instanceId}`}
                        alt={image.fileName}
                        style={{
                          width: '100%',
                          height: '200px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                        }}
                      />
                    </div>
                  ))}
                </Slider>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
export default LotDisplay;

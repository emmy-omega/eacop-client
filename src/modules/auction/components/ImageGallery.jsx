import React from 'react';
import { Grid, Card, Box, CardContent, Typography } from '@mui/material';
import PropTypes from 'prop-types';
import ImageIcon from '@mui/icons-material/Image';

const ImageGallery = ({ images, descriptions }) => {
  if (!images?.length) {
    console.log('No images to display');
    return null;
  }

  return (
    <Box>
      <Typography variant="h5" component="div" fontWeight="bold" sx={{ mb: 2, color: 'primary.main' }}>
        <ImageIcon sx={{ fontSize: 25, color: 'primary.main', mr: 1 }} />
        Lot Images
        <Box
          sx={{
            height: '2px',
            mt: 0.5,
            background: 'linear-gradient(to right, #1976d2, #42a5f5)'
          }}
        />
      </Typography>
      <Grid container spacing={3} sx={{ marginBottom: '20px' }}>
        {images.map((src, index) => (
          <Grid item xs={12} key={index}>
            <Card sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', padding: 2 }}>
              <Box
                sx={{
                  display: 'block',
                  flexShrink: 0,
                  height: '100px',
                  width: '150px',
                  overflow: 'hidden',
                  borderRadius: '8px',
                  marginRight: 2
                }}
              >
                <img
                  src={src}
                  alt={descriptions[index] || `Image ${index + 1}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                  onError={(e) => {
                    console.error(`Error loading image ${index}:`, e);
                    e.target.src = 'fallback-image-url'; // Add a fallback image URL
                  }}
                />
              </Box>
              <CardContent sx={{ flex: 1, padding: '8px 16px' }}>
                <Typography variant="h6" sx={{ fontWeight: '600', marginBottom: '8px' }}>
                  {descriptions[index] || `Image ${index + 1}`}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

ImageGallery.propTypes = {
  images: PropTypes.arrayOf(PropTypes.string).isRequired
};

export default ImageGallery;

import React from 'react';
import { Card, CardContent, Typography, Grid, CardMedia, Box } from '@mui/material';
import { ShoppingCart, Image, AttachMoney, CheckCircle, Cancel, ArrowBackIosNewRounded, ArrowForwardIosRounded } from '@mui/icons-material';
import { API_URL } from '../../../../api/apiConstants';
import Slider from "react-slick";
import Divider from '@mui/material/Divider';

const LotDisplay = ({ lotData }) => {

  console.log(">>>>>>++")
  console.log(lotData.length)

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: true,
    // autoplay: true,
    // autoplaySpeed: 2000,
    cssEase: "linear",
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
  const baseImageUrl = API_URL+'/v1/attachment/image?instanceId='; // Change this URL as per your hosting setup

  if(lotData === undefined || lotData.length === 0){
    return <Typography variant="body1">No lots available</Typography>
  }

  return (
    <Box padding={1}>
      <Grid container spacing={3}>
        {lotData.map((lot) => (
          <Grid item xs={12} sm={6} md={3} key={lot.instanceId}>
            <Card sx={{ p: 2, borderRadius: 2, boxShadow: 3, position: 'relative' }}>
              <CardContent>
                <Typography variant="h6" component="div" style={{ display: 'flex', alignItems: 'center' }}>
                  {lot.description}
                  {lot.status === 'AVAILABLE' ? (
                    <>
                      <div className="availability-sticker available">Available</div>
                      {/*<CheckCircle color="success" style={{ marginLeft: 10 }} />*/}
                    </>
                  ) : (
                    <div className="availability-sticker unavailable">{lot.status}</div>
                  )}
                </Typography>

                <Typography variant="body2" color="text.secondary" style={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Reserve price :
                  </Typography>
                  &nbsp; {lot.currency} {lot.reservePrice}
                </Typography>
                <Typography variant="body2" color="text.secondary" style={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Bid interval :
                  </Typography>
                  &nbsp; {lot.currency} {lot.bidIncrementInterval}
                </Typography>
                <Box marginBottom={1}> </Box>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <ShoppingCart style={{ marginRight: 5 }} />
                  <Typography variant="body2" color="text.secondary">
                    Lot items:
                  </Typography>
                </div>
                <Box marginBottom={2}>
                  <Divider />
                </Box>

                {lot.items.map((item) => (
                  <Box key={item.instanceId} marginBottom={1}>
                    <Typography variant="body2">{item.description}</Typography>
                    <Typography variant="body2">Quantity: {item.quantity}</Typography>
                    <Typography variant="body2">Location: {item.location}</Typography>
                    <Typography variant="body2">Asset Code: {item.assetCode}</Typography>
                    <Typography variant="body2">Asset Type: {item.assetType}</Typography>
                  </Box>
                ))}
              </CardContent>

              <Box padding={2}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Image style={{ marginRight: 5 }} />
                  <Typography variant="body2" color="text.secondary">
                    Images:
                  </Typography>
                </div>
                <Slider {...settings}>
                {lot.images.map((image) => (
                  <div key={image.instanceId}>
                    <CardMedia
                      component="img"
                      image={`${baseImageUrl}${image.instanceId}`}
                      alt={image.fileName}
                      sx={{
                        objectFit: "cover", // Ensure the image is properly scaled
                        height: "200px", // Adjust this to control image size
                        width: "100%", // Make sure the image spans full width
                      }}
                    />
                    {/*<ImageDisplay imageUrl={`${baseImageUrl}${image.instanceId}`} imageName={image.fileName} />*/}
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

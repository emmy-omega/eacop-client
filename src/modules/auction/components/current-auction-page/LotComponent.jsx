import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Box,
} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import ImageIcon from '@mui/icons-material/Image';
import InfoIcon from '@mui/icons-material/Info';

const LotComponent = ({ lot, index, onBack }) => {

  return (
    <>
      {/*<Box sx={{ mb: 2 }}>*/}
      {/*  <Typography variant="h6" color="text.primary">*/}
      {/*    Lot {index + 1}: {lot.serial}*/}
      {/*  </Typography>*/}
      {/*  <Typography variant="body2" color="text.secondary">*/}
      {/*    Description: {lot.description}*/}
      {/*  </Typography>*/}
      {/*  <Typography variant="body2" color="text.secondary">*/}
      {/*    Quantity: {lot.quantity}*/}
      {/*  </Typography>*/}
      {/*  <Typography variant="body2" color="text.secondary">*/}
      {/*    Status: {lot.status}*/}
      {/*  </Typography>*/}
      {/*  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>*/}
      {/*    Items:*/}
      {/*  </Typography>*/}
      {/*  <List sx={{ pl: 4 }}>*/}
      {/*    {lot.items.map((item, idx) => (*/}
      {/*      <ListItem key={idx}>*/}
      {/*        <ListItemText primary={item.assetCode} />*/}
      {/*      </ListItem>*/}
      {/*    ))}*/}
      {/*  </List>*/}
      {/*  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>*/}
      {/*    Images:*/}
      {/*  </Typography>*/}
      {/*  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>*/}
      {/*    {lot.images.map((image, idx) => (*/}
      {/*      <ImageIcon key={idx} color="action" />*/}
      {/*    ))}*/}
      {/*  </Box>*/}
      {/*  /!*{index < lots.length - 1 && <Divider sx={{ my: 2 }} />}*!/*/}
      {/*</Box>*/}
      <Grid item xs={12} sm={6} md={4} key={lot.id}>
        <Card>
          {/*<CardMedia*/}
          {/*  component="img"*/}
          {/*  height="140"*/}
          {/*  image={lot.images[0]}*/}
          {/*  alt={lot.title}*/}
          <CardContent>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Serial Number: {lot.serialNumber}
            </Typography>
            <Typography variant="h5" component="div" gutterBottom>
              {lot.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Year: {lot.year}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Description: {lot.description}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {lot.items.length} items
            </Typography>
            <List>
              {lot.items.map((item, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <InfoIcon />
                  </ListItemIcon>
                  <ListItemText primary={item.assetCode} />
                </ListItem>
              ))}
            </List>
            <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 2 }}>
              {lot.images.map((image, index) => (
                <IconButton key={index}>
                  <ImageIcon />
                </IconButton>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </>
  );
}

export default LotComponent;

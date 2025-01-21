import React from 'react';
import { Typography, Grid, Card, CardContent, List, ListItem, ListItemText, ListItemIcon, IconButton, Box } from '@mui/material';
import ImageIcon from '@mui/icons-material/Image';
import InfoIcon from '@mui/icons-material/Info';

const LotComponent = ({ lot }) => {
  return (
    <>
      <Grid item xs={12} sm={6} md={4} key={lot.id}>
        <Card>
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
};

export default LotComponent;

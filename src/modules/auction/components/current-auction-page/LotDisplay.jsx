import React, { useState } from "react";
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import {
  Visibility,
  ArrowBackIosNewRounded,
  ArrowForwardIosRounded,
  List,
  GridView,
  PriceCheck,
  MonetizationOn,
  Gavel,
  LocationOn,
  Inventory,
  DirectionsCar,
} from "@mui/icons-material";
import Slider from "react-slick";


const ArrowButton = ({ IconComponent, onClick, style }) => (
  <Box onClick={onClick} sx={{ position: "absolute", top: "50%", transform: "translateY(-50%)", zIndex: 2, cursor: "pointer", ...style }}>
    <IconComponent style={{ fontSize: 20, color: "#fff" }} />
  </Box>
);

const PrevArrow = (props) => <ArrowButton IconComponent={ArrowBackIosNewRounded} onClick={props.onClick} style={{ left: "10px" }} />;
const NextArrow = (props) => <ArrowButton IconComponent={ArrowForwardIosRounded} onClick={props.onClick} style={{ right: "10px" }} />;

const LotDisplay = ({ lotData }) => {
  const [openModal, setOpenModal] = useState(false);
  const [selectedLot, setSelectedLot] = useState(null);
  const [viewMode, setViewMode] = useState("cards");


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


  const formatCurrency = (amount, currency) => {
    return `${currency} ${amount.toLocaleString()}`;
  };

  const handleOpenModal = (lot) => {
    setSelectedLot(lot);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedLot(null);
  };

  return (
    <Box p={2}>

      <ToggleButtonGroup value={viewMode} exclusive onChange={(event, newView) => newView && setViewMode(newView)} sx={{ mb: 2 }}>
        <ToggleButton value="cards">
          <GridView /> Cards
        </ToggleButton>
        <ToggleButton value="table">
          <List /> Table
        </ToggleButton>
      </ToggleButtonGroup>


      {viewMode === "cards" ? (
        <Grid container spacing={2}>
          {lotData.map((lot) => {
            const coverImage = lot.images?.length > 0 ? `data:${lot.images[0].contentType};base64,${lot.images[0].fileContent}` : null;

            return (
              <Grid item xs={12} sm={6} md={4} key={lot.instanceId}>
                <Card sx={{ p: 2, borderRadius: 2, boxShadow: 3, transition: "all 0.3s ease-in-out", "&:hover": { boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.2)", transform: "scale(1.02)" } }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>{lot.description}</Typography>
                      <Chip label={lot.status} color={lot.status === "AVAILABLE" ? "success" : "error"} size="small" />
                    </Box>

                    <Divider sx={{ my: 1 }} />

                    <Typography variant="body2" color="text.secondary">
                      <PriceCheck sx={{ fontSize: 16, mr: 1 }} />
                      <strong>Reserve Price:</strong> {formatCurrency(lot.reservePrice, lot.currency)}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      <Gavel sx={{ fontSize: 16, mr: 1 }} />
                      <strong>Bid Interval:</strong> {formatCurrency(lot.bidIncrementInterval, lot.currency)}
                    </Typography>
                  </CardContent>

                  {coverImage ? <CardMedia component="img" image={coverImage} sx={{ height: 140 }} /> : <Box sx={{ height: 140, backgroundColor: "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center" }}><Typography variant="caption">No Image</Typography></Box>}

                  <IconButton onClick={() => handleOpenModal(lot)} color="primary">
                    <Visibility />
                  </IconButton>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Description</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Reserve Price</TableCell>
                <TableCell>Bid Interval</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lotData.map((lot) => (
                <TableRow key={lot.instanceId}>
                  <TableCell>{lot.description}</TableCell>
                  <TableCell><Chip label={lot.status} color={lot.status === "AVAILABLE" ? "success" : "error"} size="small" /></TableCell>
                  <TableCell>{formatCurrency(lot.reservePrice, lot.currency)}</TableCell>
                  <TableCell>{formatCurrency(lot.bidIncrementInterval, lot.currency)}</TableCell>
                  <TableCell><IconButton onClick={() => handleOpenModal(lot)} color="primary"><Visibility /></IconButton></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}


      <Modal open={openModal} onClose={handleCloseModal}>
        <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 600, bgcolor: "background.paper", p: 3, boxShadow: 24, borderRadius: 2 }}>
          {selectedLot && (
            <>

              {selectedLot.images?.length > 0 && (
                <Slider {...sliderSettings}>
                  {selectedLot.images.map((image) => (
                    <img key={image.instanceId} src={`data:${image.contentType};base64,${image.fileContent}`} style={{ width: "100%", height: "300px", objectFit: "cover" }} />
                  ))}
                </Slider>
              )}


              <Typography variant="h5" sx={{ mt: 2, fontWeight: "bold" }}>{selectedLot.description}</Typography>
              <Chip label={selectedLot.status} color={selectedLot.status === "AVAILABLE" ? "success" : "error"} />


              <Divider sx={{ my: 2 }} />
              <Typography variant="h6">Lot Items</Typography>
              {selectedLot.items?.map((item) => (
                <Typography variant="body2" key={item.instanceId}>
                  <Inventory sx={{ fontSize: 16, mr: 1 }} /> {item.description} - {item.quantity} units
                </Typography>
              ))}
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default LotDisplay;

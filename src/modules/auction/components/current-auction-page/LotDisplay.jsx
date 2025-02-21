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
  Close as CloseIcon,
  PriceChange,
} from "@mui/icons-material";
import Slider from "react-slick";

const ArrowButton = ({ IconComponent, onClick, style }) => (
  <Box
    onClick={onClick}
    sx={{
      position: "absolute",
      top: "50%",
      transform: "translateY(-50%)",
      zIndex: 2,
      cursor: "pointer",
      ...style,
    }}
  >
    <IconComponent style={{ fontSize: 20, color: "#fff" }} />
  </Box>
);

const PrevArrow = (props) => (
  <ArrowButton
    IconComponent={ArrowBackIosNewRounded}
    onClick={props.onClick}
    style={{ left: "10px" }}
  />
);
const NextArrow = (props) => (
  <ArrowButton
    IconComponent={ArrowForwardIosRounded}
    onClick={props.onClick}
    style={{ right: "10px" }}
  />
);

const LotDisplay = ({ lotData }) => {
  const [openModal, setOpenModal] = useState(false);
  const [selectedLot, setSelectedLot] = useState(null);
  const [viewMode, setViewMode] = useState("cards");

  // Compute total lot cost value only if a lot is selected.
  const totalLotCostValue = selectedLot
    ? selectedLot.items?.reduce(
      (total, item) => total + (item.costValue || 0),
      0
    )
    : 0;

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
      {/* Toggle View Mode */}
      <ToggleButtonGroup
        value={viewMode}
        exclusive
        onChange={(event, newView) => newView && setViewMode(newView)}
        sx={{ mb: 2 }}
      >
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
            const coverImage =
              lot.images?.length > 0
                ? `data:${lot.images[0].contentType};base64,${lot.images[0].fileContent}`
                : null;

            return (
              <Grid item xs={12} sm={6} md={4} key={lot.instanceId}>
                <Card
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    boxShadow: 3,
                    transition: "all 0.3s ease-in-out",
                    "&:hover": {
                      boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.2)",
                      transform: "scale(1.02)",
                    },
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Lot #{lot.lotNumber}
                      </Typography>
                      {/* <Chip
                        label={lot.status}
                        color={lot.status === "AVAILABLE" ? "success" : "error"}
                        size="small"
                      /> */}
                    </Box>

                    <Divider sx={{ my: 1 }} />


                    <Typography
                      variant="h6"
                      sx={{ fontWeight: "bold", color: "primary.main" }}
                    >
                      <PriceChange
                        sx={{ fontSize: 18, mr: 1, color: "primary.main" }}
                      />
                      Total Lot Cost Value: {" "}
                      {formatCurrency(lot.reservePrice, lot.currency)}
                    </Typography>


                    <Typography variant="body2" color="text.secondary">
                      <Gavel sx={{ fontSize: 16, mr: 1 }} />
                      <strong>Lot Description:</strong>{" "}
                      {lot.description}
                    </Typography>
                  </CardContent>

                  {coverImage ? (
                    <CardMedia
                      component="img"
                      image={coverImage}
                      sx={{ height: 140 }}
                    />
                  ) : (
                    <Box
                      sx={{
                        height: 140,
                        backgroundColor: "#f0f0f0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography variant="caption">No Image</Typography>
                    </Box>
                  )}

                  <IconButton
                    onClick={() => handleOpenModal(lot)}
                    color="primary"
                  >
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
                <TableCell>Lot Number</TableCell>
                {/* <TableCell>Status</TableCell> */}
                <TableCell>Lot Reserve Price</TableCell>

                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lotData.map((lot) => (
                <TableRow key={lot.instanceId}>
                  <TableCell>Lot {lot.lotNumber}</TableCell>
                  {/* <TableCell>
                    <Chip
                      label={lot.status}
                      color={lot.status === "AVAILABLE" ? "success" : "error"}
                      size="small"
                    />
                  </TableCell> */}
                  <TableCell>
                    {formatCurrency(lot.reservePrice, lot.currency)}
                  </TableCell>

                  <TableCell>
                    <IconButton
                      onClick={() => handleOpenModal(lot)}
                      color="primary"
                    >
                      <Visibility />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Modal for Lot Details */}
      <Modal open={openModal} onClose={handleCloseModal}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 700,
            bgcolor: "background.paper",
            p: 3,
            boxShadow: 24,
            borderRadius: 2,
          }}
        >
          {/* Floating Close Button */}
          <IconButton
            onClick={handleCloseModal}
            sx={{ position: "absolute", top: 10, right: 10 }}
          >
            <CloseIcon color="error" />
          </IconButton>

          {/* Lot Images Slider */}
          {selectedLot?.images?.length > 0 && (
            <Box sx={{ borderRadius: 2, overflow: "hidden", mb: 2 }}>
              <Slider {...sliderSettings}>
                {selectedLot.images.map((image) => (
                  <img
                    key={image.instanceId}
                    src={`data:${image.contentType};base64,${image.fileContent}`}
                    style={{
                      width: "100%",
                      height: "300px",
                      objectFit: "cover",
                      borderRadius: 2,
                    }}
                    alt="Lot Item"
                  />
                ))}
              </Slider>
            </Box>
          )}

          {/* Lot Description & Status */}
          <Typography
            variant="h5"
            sx={{ mt: 2, fontWeight: "bold", textAlign: "center" }}
          >
            {selectedLot?.description}
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "center", mt: 1 }}>
            {/* <Chip
              label={selectedLot?.status}
              color={
                selectedLot?.status === "AVAILABLE" ? "success" : "error"
              }
              sx={{ fontSize: 14 }}
            /> */}
          </Box>

          {/* Total Lot Cost Value */}
          <Box
            sx={{
              mt: 2,
              p: 2,
              bgcolor: "#f0f8ff",
              borderRadius: 2,
              textAlign: "center",
              boxShadow: 1,
            }}
          >
            <Typography
              variant="h6"
              sx={{ fontWeight: "bold", color: "primary.main" }}
            >
              <PriceChange
                sx={{ fontSize: 24, mr: 1, color: "primary.main" }}
              />
              Total Lot Cost Value: UGX{" "}
              {totalLotCostValue.toLocaleString("en-UG")}
            </Typography>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Lot Items */}
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
            Lot Items
          </Typography>
          {selectedLot?.items?.length > 0 ? (
            selectedLot.items.map((item) => (
              <Box
                key={item.instanceId}
                sx={{
                  p: 2,
                  mb: 1,
                  borderRadius: 2,
                  bgcolor: "white",
                  boxShadow: 1,
                }}
              >
                <Grid container spacing={2} alignItems="center">
                  {/* Asset Icon & Description */}
                  <Grid item xs={12} sm={6} md={4}>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Inventory
                        sx={{
                          fontSize: 24,
                          color: "primary.main",
                          mr: 1,
                        }}
                      />
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {item.description}
                      </Typography>
                    </Box>
                  </Grid>
                  {/* Location */}
                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <LocationOn
                        sx={{
                          fontSize: 24,
                          color: "success.main",
                          mr: 1,
                        }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        <strong>Location:</strong>{" "}
                        {item.location || "N/A"}
                      </Typography>
                    </Box>
                  </Grid>
                  {/* Cost Value */}
                  <Grid item xs={12} sm={6} md={3}>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <MonetizationOn
                        sx={{
                          fontSize: 24,
                          color: "warning.main",
                          mr: 1,
                        }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        <strong>Cost Value:</strong>{" "}
                        UGX{" "}
                        {item.costValue?.toLocaleString("en-UG") || "0"}
                      </Typography>
                    </Box>
                  </Grid>
                  {/* Quantity */}
                  <Grid item xs={12} sm={6} md={2}>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <PriceCheck
                        sx={{
                          fontSize: 24,
                          color: "error.main",
                          mr: 1,
                        }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        <strong>Quantity:</strong> {item.quantity}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No items available.
            </Typography>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default LotDisplay;

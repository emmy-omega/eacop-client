// import React from 'react';
// import {
//     Card,
//     Typography,
//     TableContainer,
//     Table,
//     TableHead,
//     TableBody,
//     TableRow,
//     TableCell,
//     Box,
//     Button
// } from '@mui/material';
// import { useNavigate } from 'react-router-dom';

// const TopLotsSummary = ({ lotData }) => {
//     const navigate = useNavigate();

//     // Get the top 5 lots with highest reservePrice
//     const topLots = React.useMemo(() => {
//         // Create a shallow copy before sorting
//         const sortedData = [...lotData].sort(
//             (a, b) => b.reservePrice - a.reservePrice
//         );

//         // Take the first 5
//         return sortedData.slice(0, 5).map(lot => ({
//             lotName: lot.description || "No Name",
//             reservePrice: lot.reservePrice || 0,
//             // Use 'lot.category' if it exists, otherwise a placeholder
//             category: lot.category || "N/A"
//         }));
//     }, [lotData]);

//     return (
//         <Card
//             sx={{
//                 height: 400,
//                 borderRadius: '12px',
//                 boxShadow: '0px 4px 15px rgba(0, 0, 0, 0.15)',
//                 display: 'flex',
//                 flexDirection: 'column'
//             }}
//         >
//             <Typography
//                 variant="h6"
//                 sx={{ fontWeight: 'bold', p: 2 }}
//                 color="text.primary"
//             >
//                 Top 5 Lots (Highest Reserve)
//             </Typography>

//             <TableContainer sx={{ flex: 1 }}>
//                 <Table>
//                     <TableHead>
//                         <TableRow>
//                             <TableCell sx={{ fontWeight: 'bold' }}>Lot Name</TableCell>
//                             <TableCell sx={{ fontWeight: 'bold' }}>Reserve Price</TableCell>
//                             <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
//                         </TableRow>
//                     </TableHead>
//                     <TableBody>
//                         {topLots.map((lot, i) => (
//                             <TableRow key={i}>
//                                 <TableCell>{lot.lotName}</TableCell>
//                                 <TableCell>
//                                     {/* Customize currency formatting if needed */}
//                                     UGX {lot.reservePrice.toLocaleString('en-UG')}
//                                 </TableCell>
//                                 <TableCell>{lot.category}</TableCell>
//                             </TableRow>
//                         ))}
//                     </TableBody>
//                 </Table>
//             </TableContainer>

//             {/* Optional "View All" button at the bottom */}
//             <Box sx={{ textAlign: 'right', p: 2 }}>
//                 <Button
//                     variant="outlined"
//                     size="small"
//                     onClick={() => navigate('/lots/highest-reserve')} // Update link if desired
//                 >
//                     View All Lots
//                 </Button>
//             </Box>
//         </Card>
//     );
// };

// export default TopLotsSummary;

import React from 'react';
import { Card, TableContainer, Table, TableHead, TableBody, TableRow, TableCell } from '@mui/material';
import PropTypes from 'prop-types';

const PaymentSummaryTable = ({ items, reservePrice, winningBid }) => (
  <Card sx={{ padding: '20px', marginBottom: '20px' }}>
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              <strong>Item</strong>
            </TableCell>
            <TableCell>
              <strong>Asset Code</strong>
            </TableCell>
            <TableCell>
              <strong>Description</strong>
            </TableCell>
            <TableCell>
              <strong>Quantity</strong>
            </TableCell>
            <TableCell>
              <strong>Cost Value(UGX)</strong>
            </TableCell>
            <TableCell>
              <strong>Reserve Price(UGX)</strong>
            </TableCell>
            <TableCell>
              <strong>Amount Paid(UGX)</strong>
            </TableCell>
            <TableCell>
              <strong>Gain(UGX)</strong>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={index}>
              <TableCell>{item.assetType || 'N/A'}</TableCell>
              <TableCell>{item.assetCode ?? 'N/A'}</TableCell>
              <TableCell>{item.description || 'N/A'}</TableCell>
              <TableCell>{item.quantity ?? 'N/A'}</TableCell>
              <TableCell>{item.costValue.toLocaleString('en-UG') || 'N/A'}</TableCell>
              {index === 0 && (
                <>
                  <TableCell rowSpan={items.length}>{reservePrice.toLocaleString('en-UG') || 'N/A'}</TableCell>
                  <TableCell rowSpan={items.length}>{winningBid.amountPaid.toLocaleString('en-UG') || 'N/A'}</TableCell>
                  <TableCell rowSpan={items.length}>
                    {winningBid?.amountPaid != null && reservePrice != null
                      ? (winningBid.amountPaid - reservePrice).toLocaleString('en-UG')
                      : 'N/A'}
                  </TableCell>
                </>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Card>
);

PaymentSummaryTable.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      assetType: PropTypes.string,
      assetCode: PropTypes.string,
      description: PropTypes.string,
      quantity: PropTypes.number,
      costValue: PropTypes.number
    })
  ).isRequired,
  reservePrice: PropTypes.number.isRequired,
  winningBid: PropTypes.shape({
    amountPaid: PropTypes.number.isRequired
  }).isRequired
};

export default PaymentSummaryTable;

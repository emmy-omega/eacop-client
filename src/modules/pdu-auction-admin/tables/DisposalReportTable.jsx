import React from 'react';
import PropTypes from 'prop-types';
import { useMemo } from 'react';

// material-ui
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableCell from '@mui/material/TableCell';
import Box from '@mui/material/Box';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Stack from '@mui/material/Stack';
import { Typography } from '@mui/material';
// third-party
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';

// project-import
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
import { CSVExport, TablePagination } from 'components/third-party/react-table';
import disposalDataList from '../data/disposaldata';

function ReactTable({ data, columns, top }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    debugTable: true
  });

  let headers = [];
  table.getAllColumns().map((columns) =>
    headers.push({
      label: typeof columns.columnDef.header === 'string' ? columns.columnDef.header : '#',
      // @ts-ignore
      key: columns.columnDef.accessorKey
    })
  );

  return (
    <MainCard
      title="Disposal Report"
      content={false}
      secondary={<CSVExport {...{ data, headers, filename: top ? 'Disposal Report.csv' : 'Disposal Report.csv' }} />}
    >
      <ScrollX>
        <Stack>
          <TableContainer>
            <Table>
              <TableHead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableCell key={header.id}>
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableHead>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Divider />
          <Box sx={{ p: 2 }}>
            <TablePagination
              {...{
                setPageSize: table.setPageSize,
                setPageIndex: table.setPageIndex,
                getState: table.getState,
                getPageCount: table.getPageCount
              }}
            />
          </Box>
        </Stack>
      </ScrollX>
    </MainCard>
  );
}

// ==============================|| DISPOSAL REPORT TABLE ||============================== //

export default function DisposalReportTable() {
  const columns = useMemo(
    () => [
      { header: 'Serial Number', accessorKey: 'SerialNumber' },
      { header: 'Asset Type', accessorKey: 'AssetType' },
      { header: 'Asset Code', accessorKey: 'AssetCode' },
      { header: 'Asset Description', accessorKey: 'AssetDescription' },
      { header: 'Quantity', accessorKey: 'Quantity' },
      { header: 'Currency', accessorKey: 'Currency' },
      { header: 'Reserve Price', accessorKey: 'ReservePrice' },
      { header: 'Location', accessorKey: 'Location' },
      { header: 'LOT Number', accessorKey: 'LOTNumber' },
      { header: 'Name of Buyer', accessorKey: 'NameofBuyer' },
      { header: "Buyer's Address", accessorKey: 'BuyersAddress' },
      { header: "Buyer's Contact", accessorKey: 'BuyersContact' },
      { header: 'PRN', accessorKey: 'PRN' },
      {
        header: 'PRN Status',
        accessorKey: 'PRNStatus',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'Paid':
              return <Chip color="success" label="Paid" size="small" variant="light" />;
            case 'Not Paid':
              return <Chip color="info" label="Not Paid" size="small" variant="light" />;
          }
        }
      },
      { header: 'Amount Paid', accessorKey: 'AmountPaid' },
      { header: 'Payment Date', accessorKey: 'PaymentDate' },
      { header: 'Handover Approval Date', accessorKey: 'HandoverApprovalDate' },
      {
        Header: 'List of Bidders',
        accessorKey: 'ListofBidders',
        cell: ({ row }) => {
          const bidders = row.original.ListofBidders;
          return (
            <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
              <div style={{ display: 'flex', fontWeight: 'bold', marginBottom: '4px' }}>
                <Typography variant="body2" style={{ flex: 1 }}>
                  <b>Name</b>
                </Typography>
                <Typography variant="body2" style={{ flex: 1, textAlign: 'right' }}>
                  <b>Price</b>
                </Typography>
              </div>
              {bidders.map((bidder, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <Typography variant="body2" style={{ flex: 1 }}>
                    {bidder.Name}
                  </Typography>
                  <Typography variant="body2" style={{ flex: 1, textAlign: 'right', color: 'green', fontWeight: 500 }}>
                    {typeof parseFloat(bidder.BidPrice) === 'number' && !isNaN(parseFloat(bidder.BidPrice))
                      ? `$${parseFloat(bidder.BidPrice).toFixed(2)}`
                      : 'Invalid Price'}
                  </Typography>
                </div>
              ))}
            </div>
          );
        }
      }
    ],
    []
  );

  return <ReactTable data={disposalDataList} columns={columns} top={true} />;
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

//testing

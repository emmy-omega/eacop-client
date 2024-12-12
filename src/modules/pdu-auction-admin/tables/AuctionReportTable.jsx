import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Stack, Divider, Chip } from '@mui/material';
import MainCard from 'components/MainCard';
import ScrollX from 'components/ScrollX';
import { CSVExport, TablePagination } from 'components/third-party/react-table';
import assetDataList from '../data/assetdata';

function ReactTable({ data, columns }) {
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
      title="Asset Report"
      content={false}
      secondary={<CSVExport {...{ data, headers, filename: top ? 'AssertReport.csv' : 'AssertReport.csv' }} />}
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

ReactTable.propTypes = {
  data: PropTypes.array.isRequired,
  columns: PropTypes.array.isRequired
};

export default function AuctionReportTable() {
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
      { header: 'Handover Approval Date', accessorKey: 'HandoverApprovalDate' }
    ],
    []
  );

  return <ReactTable data={assetDataList} columns={columns} />;
}

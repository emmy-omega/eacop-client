import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useMemo } from 'react';

// material-ui
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableCell from '@mui/material/TableCell';
import Box from '@mui/material/Box';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Stack from '@mui/material/Stack';

// third-party
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';

// project-import
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
import { CSVExport, TablePagination } from 'components/third-party/react-table';
import { format } from 'date-fns';

// ==============================|| REACT TABLE ||============================== //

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
      title={'My Integrity Risk Submissions'}
      content={false}
      secondary={<CSVExport {...{ data, headers, filename: 'staff-integrity-risk-submissions.csv' }} />}
    >
      <ScrollX>
        <Stack>
          {top && (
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
          )}

          <TableContainer>
            <Table>
              <TableHead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableCell key={header.id} {...header.column.columnDef.meta}>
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
                      <TableCell key={cell.id} {...cell.column.columnDef.meta}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {!top && (
            <>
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
            </>
          )}
        </Stack>
      </ScrollX>
    </MainCard>
  );
}

// ==============================|| REACT TABLE - PAGINATION ||============================== //

export default function StaffRiskSubmissionsSummaryTable({ staffList }) {
  // Format the date with date-fns
  const formatDate = (date) => {
    return format(new Date(date), "dd/MM/yyyy 'at' HH:mm:ss");
  };

  // Define table columns
  const columns = useMemo(
    () => [
      {
        header: 'Staff Name',
        accessorKey: 'submittedByName',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Rank',
        accessorKey: 'staffRank',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Department',
        accessorKey: 'department',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Division',
        accessorKey: 'division',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Section',
        accessorKey: 'section',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Submitted On',
        accessorKey: 'dateSubmitted',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{formatDate(cell.getValue())}</Box>
      }
    ],
    []
  );

  // Handle loading and empty states
  if (!staffList) {
    console.log('staffList is not defined or loading...');
    return <div>Loading...</div>;
  }

  if (staffList.length === 0) {
    console.log('staffList is empty');
    return <div>No data available</div>;
  }

  console.log('staff List is here:', staffList);

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <ReactTable data={staffList || []} columns={columns} />
        </Grid>
      </Grid>
    </>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

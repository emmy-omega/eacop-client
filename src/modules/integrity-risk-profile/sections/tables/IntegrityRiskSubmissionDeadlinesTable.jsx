import React, { useState } from 'react';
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
import { Button } from '@mui/material';

// third-party
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';

// project-import
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
import { CSVExport, TablePagination } from 'components/third-party/react-table';
import { format } from 'date-fns';
import { MenuOutlined } from '@ant-design/icons';

import IntegrityRiskSubmissionDeadlineDetailsModal from '../modals/IntegrityRiskSubmissionDeadlineDetailsModal';
// import DeleteIntegrityRiskSubmissionDeadlineModal from '../modals/DeleteIntegrityRiskSubmissionDeadlineModal';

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
      title={'Integrity Risk Submissions Deadlines'}
      content={false}
      secondary={<CSVExport {...{ data, headers, filename: 'integrity-Risks-submissions-Deadline.csv' }} />}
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

export default function IntegrityRiskSubmissionDeadlinesTable({ deadlineList }) {
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null); // To store selected row details

  const handleClickOpen = (rowValues) => {
    setSelectedRow(rowValues); // Store the row values in the state
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false); //close modal
    setSelectedRow(null); // Clear selected row
  };

  const [openAlert, setOpenAlert] = useState(false);

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
    handleMenuClose();
  };
  // Format the date with date-fns
  const formatDate = (date) => {
    return format(new Date(date), "dd/MM/yyyy 'at' HH:mm:ss");
  };

  // Define table columns
  const columns = useMemo(
    () => [
      {
        header: 'Submission Year',
        accessorKey: 'submissionYear',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Rank',
        accessorKey: 'staffRank',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Submission Deadline',
        accessorKey: 'deadLineDate',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{formatDate(cell.getValue())}</Box>
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          const rowValues = cell.row.original;
          return (
            <Button
              variant="outlined"
              size="small"
              sx={{
                fontSize: '0.75rem',
                padding: '2px 4px',
                minWidth: 'auto'
              }}
              color="primary"
              endIcon={<MenuOutlined fontSize="small" />}
              onClick={() => {
                handleClickOpen(rowValues);
              }}
            >
              Details
            </Button>
          );
        }
      }
    ],
    []
  );

  // Handle loading and empty states
  if (!deadlineList) {
    console.log('deadlineList is not defined or loading...');
    return <div>Loading...</div>;
  }

  if (deadlineList.length === 0) {
    console.log('deadlineList is empty');
    return <div>No data available</div>;
  }

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <ReactTable data={deadlineList || []} columns={columns} />
        </Grid>
      </Grid>

      {true && (
        <>
          <IntegrityRiskSubmissionDeadlineDetailsModal open={open} onClose={handleClose} deadlineDetails={selectedRow} />
          {/* <DeleteIntegrityRiskSubmissionDeadlineModal open={openAlert} handleClose={handleAlertClose} /> */}
        </>
      )}
    </>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

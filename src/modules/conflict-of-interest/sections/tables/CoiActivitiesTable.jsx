import PropTypes from 'prop-types';
import { useMemo } from 'react';

// material-ui
import Chip from '@mui/material/Chip';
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
//import LinearWithLabel from 'components/@extended/progress/LinearWithLabel';
import { CSVExport, TablePagination } from 'components/third-party/react-table';

//import makeData from 'data/react-table';
import CoiActivitiesData from '../../../../data/CoiActivities';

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
      title={top ? 'Pagination at Top' : 'Conflict Of Interest Activities'}
      content={false}
      secondary={<CSVExport {...{ data, headers, filename: top ? 'pagination-top.csv' : 'coi-activities.csv' }} />}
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

export default function CoiActivitiesTable() {
  //const cdata = makeData(100);
  // ==============================|| Dummy Data ||============================== //

  const columns = useMemo(
    () => [
      {
        header: 'Date',
        accessorKey: 'activityDate'
      },
      {
        header: 'Activity Reference No.',
        accessorKey: 'referenceNumber'
      },
      {
        header: 'Activity Name',
        accessorKey: 'activityName'
      },
      {
        header: 'Total Invitees',
        accessorKey: 'totalInvitees',
        meta: {
          className: 'cell-right'
        }
      },
      {
        header: 'Total Responses',
        accessorKey: 'totalResponses',
        meta: {
          className: 'cell-right'
        }
      },
      {
        header: 'Total Permitted',
        accessorKey: 'totalPermitted',
        meta: {
          className: 'cell-right'
        }
      },
      {
        header: 'Actual Participated',
        accessorKey: 'actualParticipated',
        meta: {
          className: 'cell-right'
        }
      },
      {
        header: 'Activity Status',
        accessorKey: 'activityStatus',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'inprogress':
              return <Chip color="warning" label="In Progress" size="small" variant="light" />;
            case 'closed':
              return <Chip color="success" label="Closed" size="small" variant="light" />;
            case 'open':
            default:
              return <Chip color="info" label="Open" size="small" variant="light" />;
          }
        }
      }
    ],
    []
  );

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <ReactTable data={CoiActivitiesData} columns={columns} />
      </Grid>
    </Grid>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

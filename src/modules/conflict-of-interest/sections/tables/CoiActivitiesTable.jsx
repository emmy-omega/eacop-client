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
  const data = [
    {
      activityName: 'Annual Financial Audit',
      referenceNumber: 'ACT-2024-001',
      activityDescription: "Audit of the company's financial statements for the fiscal year 2023.",
      totalInvitees: 15,
      totalResponses: 13,
      totalPermitted: 12,
      actualParticipated: 12,
      activityStatus: 'closed',
      activityDate: '2024-01-15'
    },
    {
      activityName: 'Supplier Contract Review',
      referenceNumber: 'ACT-2024-002',
      activityDescription: 'Review of new supplier contracts for potential conflicts of interest.',
      totalInvitees: 10,
      totalResponses: 8,
      totalPermitted: 8,
      actualParticipated: 7,
      activityStatus: 'inprogress',
      activityDate: '2024-03-05'
    },
    {
      activityName: 'Employee Code of Conduct Training',
      referenceNumber: 'ACT-2024-003',
      activityDescription: 'Mandatory training on the updated employee code of conduct, including conflict of interest guidelines.',
      totalInvitees: 200,
      totalResponses: 180,
      totalPermitted: 180,
      actualParticipated: 175,
      activityStatus: 'closed',
      activityDate: '2024-04-12'
    },
    {
      activityName: 'Quarterly Ethics Committee Meeting',
      referenceNumber: 'ACT-2024-004',
      activityDescription: 'Regular meeting to discuss ongoing ethics and conflict of interest issues.',
      totalInvitees: 20,
      totalResponses: 18,
      totalPermitted: 18,
      actualParticipated: 18,
      activityStatus: 'open',
      activityDate: '2024-09-22'
    },
    {
      activityName: 'Vendor Selection Process',
      referenceNumber: 'ACT-2024-005',
      activityDescription: 'Evaluation and selection of new vendors for the upcoming project.',
      totalInvitees: 8,
      totalResponses: 8,
      totalPermitted: 8,
      actualParticipated: 8,
      activityStatus: 'inprogress',
      activityDate: '2024-08-30'
    }
  ];

  const columns = useMemo(
    () => [
      {
        header: 'Activity Name',
        accessorKey: 'activityName'
      },
      {
        header: 'Reference Number',
        accessorKey: 'referenceNumber'
      },
      {
        header: 'Description',
        accessorKey: 'activityDescription'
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
      },
      {
        header: 'Activity Date',
        accessorKey: 'activityDate'
      }
    ],
    []
  );

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <ReactTable data={data} columns={columns} />
      </Grid>
    </Grid>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

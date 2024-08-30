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
import { CSVExport, TablePagination } from 'components/third-party/react-table';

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
      title={'Conflict Of Intereset Declarations'}
      content={false}
      secondary={<CSVExport {...{ data, headers, filename: top ? 'pagination-top.csv' : 'pagination-bottom.csv' }} />}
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

export default function CoiDeclarationsTable() {
  // const data = makeData(100);

  const data = [
    {
      activity: 'Meeting with team',
      activityDate: '2024-08-20',
      declarantsName: 'Alice Johnson',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Project review',
      activityDate: '2024-08-18',
      declarantsName: 'Bob Smith',
      department: 'CD',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',
      participated: 'no',
      responseDate: '2024-08-18'
    },
    {
      activity: 'Client call',
      activityDate: '2024-08-17',
      declarantsName: 'Charlie Brown',
      department: 'DT',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-17'
    },
    {
      activity: 'Annual review',
      activityDate: '2024-08-16',
      declarantsName: 'David Wilson',
      department: 'ICE',
      coiStatus: 'conflicted',
      permittedToParticite: 'yes',
      participated: 'yes',
      responseDate: '2024-08-16'
    },
    {
      activity: 'Team-building exercise',
      activityDate: '2024-08-15',
      declarantsName: 'Emma Davis',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Strategy meeting',
      activityDate: '2024-08-14',
      declarantsName: 'Frank Miller',
      department: 'CD',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'yes',
      responseDate: '2024-08-14'
    },
    {
      activity: 'Quarterly planning',
      activityDate: '2024-08-13',
      declarantsName: 'Grace Lee',
      department: 'DT',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',
      participated: 'no',
      responseDate: '2024-08-13'
    },
    {
      activity: 'Budget review',
      activityDate: '2024-08-12',
      declarantsName: 'Hannah Taylor',
      department: 'ICE',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Workshops planning',
      activityDate: '2024-08-11',
      declarantsName: 'Isaac Anderson',
      department: 'ITID',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-11'
    },
    {
      activity: 'System upgrade',
      activityDate: '2024-08-10',
      declarantsName: 'Jack Thomas',
      department: 'CD',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',
      participated: 'no',
      responseDate: '2024-08-10'
    },
    {
      activity: 'Performance review',
      activityDate: '2024-08-09',
      declarantsName: 'Katherine Harris',
      department: 'DT',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Client presentation',
      activityDate: '2024-08-08',
      declarantsName: 'Liam Clark',
      department: 'ICE',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-08'
    },
    {
      activity: 'Software training',
      activityDate: '2024-08-07',
      declarantsName: 'Mia Lewis',
      department: 'ITID',
      coiStatus: 'conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-07'
    },
    {
      activity: 'Team lunch',
      activityDate: '2024-08-06',
      declarantsName: 'Noah Walker',
      department: 'CD',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Annual audit',
      activityDate: '2024-08-05',
      declarantsName: 'Olivia Allen',
      department: 'DT',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'yes',
      responseDate: '2024-08-05'
    },
    {
      activity: 'Marketing review',
      activityDate: '2024-08-04',
      declarantsName: 'Paul Young',
      department: 'ICE',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',
      participated: 'no',
      responseDate: '2024-08-04'
    },
    {
      activity: 'Product launch',
      activityDate: '2024-08-03',
      declarantsName: 'Quinn Scott',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    },
    {
      activity: 'Sales strategy',
      activityDate: '2024-08-02',
      declarantsName: 'Rachel King',
      department: 'CD',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-02'
    },
    {
      activity: 'Company retreat',
      activityDate: '2024-08-01',
      declarantsName: 'Sam Evans',
      department: 'DT',
      coiStatus: 'conflicted',
      permittedToParticite: 'yes',
      participated: 'no',
      responseDate: '2024-08-01'
    },
    {
      activity: 'Department briefing',
      activityDate: '2024-07-31',
      declarantsName: 'Tina Adams',
      department: 'ICE',
      coiStatus: 'not-declared',
      permittedToParticite: '',
      participated: '',
      responseDate: ''
    }
  ];

  console.log(data);

  const columns = useMemo(
    () => [
      {
        header: 'Activity',
        accessorKey: 'activity'
      },
      {
        header: 'Activity Date',
        accessorKey: 'activityDate'
      },
      {
        header: 'Declarants Name',
        accessorKey: 'declarantsName'
      },
      {
        header: 'Department',
        accessorKey: 'department'
      },
      {
        header: 'Response Status',
        accessorKey: 'coiStatus',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'not-declared':
              return <Chip color="error" label="Not Declared" size="small" variant="light" />;
            case 'not-conflicted':
              return <Chip color="success" label="Not Conflicted" size="small" variant="light" />;
            case 'conflicted':
            default:
              return <Chip color="info" label="Conflicted" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Permitted To Particite',
        accessorKey: 'permittedToParticite',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'no':
              return <Chip color="error" label="Not Permitted" size="small" variant="light" />;
            case 'yes':
              return <Chip color="success" label="Permitted" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Participated',
        accessorKey: 'participated',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'no':
              return <Chip color="error" label="Not Particited" size="small" variant="light" />;
            case 'yes':
              return <Chip color="success" label="Particited" size="small" variant="light" />;
          }
        }
      }
    ],
    []
  );

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <ReactTable {...{ data, columns }} />
      </Grid>
    </Grid>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

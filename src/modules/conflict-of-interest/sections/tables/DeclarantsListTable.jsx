import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import { Grid, Modal, TextField } from '@mui/material';
import AnimateButton from 'components/@extended/AnimateButton';
import TableBody from '@mui/material/TableBody';
import { openSnackbar } from 'api/snackbar';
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
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <MainCard
      title={'Declarants List '}
      content={false}
      secondary={<CSVExport {...{ data, headers, filename: top ? 'pagination-top.csv' : 'pagination-bottom.csv' }} />}
    >
      <Grid item xs={12}>
        <Stack direction="row" justifyContent="flex-end">
          <AnimateButton>
            <Button variant="contained" onClick={handleOpen}>
              Add Participant
            </Button>
          </AnimateButton>
        </Stack>
      </Grid>
      <Modal open={open} onClose={handleClose} aria-labelledby="add-participant-modal" aria-describedby="add-participant-description">
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 400,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4
          }}
        >
          <h2 id="add-participant-modal">Search Staff to invite for COI </h2>
          <TextField fullWidth id="search-username" label="Search by URA AD Username" variant="outlined" />

          <Grid item xs={12}>
            <Stack direction="row" justifyContent="flex-end">
              <AnimateButton>
                <Button
                  variant="contained"
                  onClick={() => {
                    openSnackbar({
                      open: true,
                      message: 'Participant has been notified to declare COI -Success!',
                      variant: 'alert',
                      alert: {
                        color: 'success'
                      }
                    });
                  }}
                >
                  Add
                </Button>
              </AnimateButton>
            </Stack>
          </Grid>
        </Box>
      </Modal>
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

export default function DeclarantsListTable() {
  // const data = makeData(100);

  const data = [
    {
      activity: '105411',

      declarantsName: 'Alice Mukisa',
      activityDate: '2024-08-20',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: 'p',

      responseDate: ''
    },
    {
      activity: '7066',

      declarantsName: 'Bob Kabonge',
      activityDate: '2024-08-18',
      department: 'CD',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',

      responseDate: '2024-08-18'
    },
    {
      activity: '105547',

      declarantsName: 'Charlie Lujja',
      activityDate: '2024-08-17',
      department: 'DT',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',

      responseDate: '2024-08-17'
    },

    {
      activity: '7054',

      declarantsName: 'Emma Patrick Okello',
      activityDate: '2024-08-15',
      department: 'ITID',
      coiStatus: 'not-declared',
      permittedToParticite: 'p',

      responseDate: ''
    },
    {
      activity: '115476',

      declarantsName: 'Frank Mugerwa',
      activityDate: '2024-08-14',
      department: 'CD',
      coiStatus: 'not-conflicted',
      permittedToParticite: 'yes',

      responseDate: '2024-08-14'
    },
    {
      activity: '105478',

      declarantsName: 'Grace Apio',
      activityDate: '2024-08-13',
      department: 'DT',
      coiStatus: 'conflicted',
      permittedToParticite: 'no',

      responseDate: '2024-08-13'
    },
    {
      activity: '106994',

      declarantsName: 'Hannah Namayanja',
      activityDate: '2024-08-12',
      department: 'ICE',
      coiStatus: 'not-declared',
      permittedToParticite: 'p',

      responseDate: ''
    }
  ];

  console.log(data);

  const columns = useMemo(
    () => [
      {
        header: 'Staff ID',
        accessorKey: 'activity'
      },
      {
        header: 'Participant Name',
        accessorKey: 'declarantsName'
      },
      {
        header: 'Submission Date',
        accessorKey: 'activityDate'
      },

      {
        header: 'Department',
        accessorKey: 'department'
      },
      {
        header: 'COI Status',
        accessorKey: 'coiStatus',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'not-declared':
              return <Chip color="info" label="Pending" size="small" variant="light" />;
            case 'not-conflicted':
              return <Chip color="success" label="Not Conflicted" size="small" variant="light" />;
            case 'conflicted':
            default:
              return <Chip color="error" label="Conflicted" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Response Status',
        accessorKey: 'permittedToParticite',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'no':
              return <Chip color="error" label="Not Permitted" size="small" variant="light" />;
            case 'yes':
              return <Chip color="success" label="Permitted" size="small" variant="light" />;
            case 'p':
              return <Chip color="info" label="Pending" size="small" variant="light" />;
          }
        }
      }
      //   {
      //     header: 'Participated',
      //     accessorKey: 'participated',
      //     cell: (cell) => {
      //       switch (cell.getValue()) {
      //         case 'no':
      //           return <Chip color="error" label="Not Particited" size="small" variant="light" />;
      //         case 'yes':
      //           return <Chip color="success" label="Particited" size="small" variant="light" />;
      //       }
      //     }
      //   }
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

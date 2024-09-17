import PropTypes from 'prop-types';
// import { useMemo } from 'react';

// material-ui
// import Chip from '@mui/material/Chip';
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
import { useMemo, useState } from 'react';
import UserDetailsModal from '../modals/UserDetailsModal';
import Chip from '@mui/material/Chip';
import { MenuOutlined } from '@ant-design/icons';
import Button from '@mui/material/Button';

// import UserDetailsModal from '../modals/UserDetailsModal';

export default function UsersTable({ data, setNumberOfUserChanges }) {
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState({}); // To store selected row details
  const columns = useMemo(
    () => [
      {
        header: 'Staff ID',
        accessorKey: 'staffId'
      },
      {
        header: 'Display Name',
        accessorKey: 'displayName'
      },
      {
        header: 'Department',
        accessorKey: 'department',
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'N/A') // Handle null values
      },
      {
        header: 'Division',
        accessorKey: 'division',
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'N/A') // Handle null values
      },
      {
        header: 'Title',
        accessorKey: 'title',
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'N/A') // Handle null values
      },
      {
        header: 'Assigned Roles',
        accessorKey: 'assignedRoles',
        cell: (cell) => (cell.getValue().length > 0 ? cell.getValue().join(', ') : 'No roles assigned') // Join roles or display fallback message
      },
      {
        header: 'Email',
        accessorKey: 'email',
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'N/A') // Handle null values
      },
      {
        header: 'Active Status',
        accessorKey: 'isActive',
        cell: (cell) => {
          return cell.getValue() ? (
            <Chip color="success" label="Active" size="small" variant="light" />
          ) : (
            <Chip color="error" label="Inactive" size="small" variant="light" />
          );
        }
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          const rowValues = cell.row.original;
          return (
            // <NavLink to={'/integrity-risk-profile/integrity-risks/'}>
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
              onClick={() => handleClickOpen(rowValues)} // Pass the rowValues on click
            >
              Details
            </Button>
          );
        }
      }
    ],
    []
  );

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

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <Grid container spacing={3}>
      <UserDetailsModal open={open} onClose={handleClose} userDetails={selectedRow} setNumberOfUserChanges={setNumberOfUserChanges} />
      <Grid item xs={12}>
        <ReactTable {...{ data, columns }} />
      </Grid>
    </Grid>
  );
}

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
      // title={'Conflict Of Intereset Declarations'}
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

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

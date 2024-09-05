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
import IconButton from 'components/@extended/IconButton';
import DeleteIntegrityRiskProfileItemModal from '../modals/DeleteIntegrityRiskProfileItemModal';
import Tooltip from '@mui/material/Tooltip';
// assets
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import { useState } from 'react';

// third-party
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';

// project-import
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
//import LinearWithLabel from 'components/@extended/progress/LinearWithLabel';
import { CSVExport, TablePagination } from 'components/third-party/react-table';

import IdentifiedRisksdata from 'modules/integrity-risk-profile/data/IdentifiedRisks';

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

export default function IntegrityRiskIdentificationTable() {
  //const cdata = makeData(100);
  // ==============================|| Dummy Data ||============================== //
  const [deleteIntegrityRiskItemId, setDeleteIntegrityRiskItemId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleDeleteRiskItem = (id) => {
    setDeleteIntegrityRiskItemId(id);
    setIsModalOpen(true);
  };
  const handleClose = () => {
    setIsModalOpen(false);
    setDeleteIntegrityRiskItemId(null);
  };
  const handleConfirmDelete = (id) => {
    setData((prevData) => prevData.filter((item) => item.id !== id));
    handleClose();
  };

  const columns = useMemo(
    () => [
      {
        header: 'Functional Area',
        accessorKey: 'functionalArea'
      },
      {
        header: 'Identification Date',
        accessorKey: 'identificationDate'
      },
      {
        header: 'integrity Risk',
        accessorKey: 'integrityRisk'
      },
      {
        header: 'Risk Description',
        accessorKey: 'riskDescription'
      },
      {
        header: 'Root Cause',
        accessorKey: 'rootCause'
      },
      {
        header: 'Proposed Mitigation',
        accessorKey: 'proposedMitigation'
      },
      {
        header: 'Proposed Mitigation',
        accessorKey: 'proposedMitigation'
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          return (
            <Tooltip title="Delete">
              <IconButton
                color="error"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteRiskItem(cell.getValue());
                }}
              >
                <DeleteOutlined />
              </IconButton>
            </Tooltip>
          );
        }
      }
    ],
    []
  );
  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <ReactTable data={IdentifiedRisksdata} columns={columns} />
        </Grid>
      </Grid>
      {deleteIntegrityRiskItemId !== null && (
        <DeleteIntegrityRiskProfileItemModal
          id={deleteIntegrityRiskItemId}
          open={isModalOpen}
          handleClose={handleClose}
          onDelete={handleConfirmDelete}
        />
      )}
    </>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

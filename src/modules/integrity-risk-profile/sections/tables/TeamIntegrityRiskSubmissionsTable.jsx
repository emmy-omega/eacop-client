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
import { NavLink } from 'react-router-dom';
import { Button } from '@mui/material';
import MenuOutlined from '@ant-design/icons/MenuOutlined';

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
      title={top ? 'Pagination at Top' : 'Team Integrity Risk Submissions'}
      content={false}
      secondary={<CSVExport {...{ data, headers, filename: top ? 'pagination-top.csv' : 'team-integrity-risks.csv' }} />}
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

export default function TeamIntegrityRiskSubmissionsTable() {
  //const cdata = makeData(100);
  // ==============================|| Dummy Data ||============================== //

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
        header: 'Root Causes',
        accessorKey: 'rootCauses',
        cell: (cell) => {
          return (
            <Box>
              {cell.getValue().map((item, index) => {
                return (
                  <>
                    {index + 1 + '. ' + item} <br />
                    <br />{' '}
                  </>
                );
              })}
            </Box>
          );
        }
      },
      {
        header: 'Proposed Mitigations',
        accessorKey: 'proposedMitigations',
        cell: (cell) => {
          return (
            <Box>
              {cell.getValue().map((item, index) => {
                return (
                  <>
                    {index + 1 + '. ' + item} <br />
                    <br />{' '}
                  </>
                );
              })}
            </Box>
          );
        }
      },
      {
        header: 'Submitted By',
        accessorKey: 'submittedBy'
      },
      {
        header: 'Action', //launches identifiedIntegrityRiskDetails page
        accessorKey: 'id',
        cell: (cell) => {
          return (
            <NavLink to={'/integrity-risk-profile/integrity_risk_profile_items_details_page/' + cell.getValue()}>
              <Button variant="outlined" size="extraSmall" color="primary" endIcon={<MenuOutlined />}>
                Details
              </Button>
            </NavLink>
          );
        }
      }
    ],
    []
  );

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <ReactTable data={IdentifiedRisksdata} columns={columns} />
      </Grid>
    </Grid>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

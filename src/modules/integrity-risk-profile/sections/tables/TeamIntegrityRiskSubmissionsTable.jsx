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

// import IdentifiedRisksdata from 'modules/integrity-risk-profile/data/IdentifiedRisks';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
//import makeData from 'data/react-table';
import IntegrityRiskDetailsPreviewModal from '../modals/IntegrityRiskDetailsPreviewModal';
import DeleteIntegrityRiskModal from '../modals/DeleteIntegrityRiskModal';
import TeamIntegrityRiskDetailsPreviewModal from '../modals/TeamIntegrityRiskDetailsPreviewModal';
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

export default function TeamIntegrityRiskSubmissionsTable({ profile, setMyTeamsSubmissionsCount, noOfRisksChanges, setNoOfRisksChanges }) {
  //const cdata = makeData(100);
  // ==============================|| Dummy Data ||============================== //
  const [teamRisks, setTeamRisks] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null); // To store selected row details

  const handleClickOpen = (rowValues) => {
    setSelectedRow(rowValues); // Store the row values in the state
    setOpen(true);
    console.log('These are rows....', rowValues);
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

  // const [anchorEl, setAnchorEl] = useState(null);
  // const openMenu = Boolean(anchorEl);
  // const handleMenuClick = (event) => {
  //   setAnchorEl(event.currentTarget);
  // };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    if (profile) {
      IntegrityRiskProfileApis.getTeamRisksList(profile?.submittedBy).then((result) => {
        setTeamRisks(result);
        setMyTeamsSubmissionsCount(result?.length || '0');
      });
    } else {
      console.log('First create a profile');
    }
  }, [noOfRisksChanges, profile, setMyTeamsSubmissionsCount]);

  console.log('myprofile: ', profile);
  console.log('see my team: ', teamRisks);

  // const columns = useMemo(
  //   () => [
  //     {
  //       header: 'Functional Area',
  //       accessorKey: 'functionalArea'
  //     },
  //     {
  //       header: 'Identification Date',
  //       accessorKey: 'identificationDate'
  //     },
  //     {
  //       header: 'integrity Risk',
  //       accessorKey: 'integrityRisk'
  //     },
  //     {
  //       header: 'Risk Description',
  //       accessorKey: 'riskDescription'
  //     },
  //     {
  //       header: 'Root Causes',
  //       accessorKey: 'rootCauses',
  //       cell: (cell) => {
  //         return (
  //           <Box>
  //             {cell.getValue().map((item, index) => {
  //               return (
  //                 <>
  //                   {index + 1 + '. ' + item} <br />
  //                   <br />{' '}
  //                 </>
  //               );
  //             })}
  //           </Box>
  //         );
  //       }
  //     },
  //     {
  //       header: 'Proposed Mitigations',
  //       accessorKey: 'proposedMitigations',
  //       cell: (cell) => {
  //         return (
  //           <Box>
  //             {cell.getValue().map((item, index) => {
  //               return (
  //                 <>
  //                   {index + 1 + '. ' + item} <br />
  //                   <br />{' '}
  //                 </>
  //               );
  //             })}
  //           </Box>
  //         );
  //       }
  //     },
  //     {
  //       header: 'Submitted By',
  //       accessorKey: 'submittedBy'
  //     },
  //     {
  //       header: 'Action', //launches identifiedIntegrityRiskDetails page
  //       accessorKey: 'id',
  //       cell: (cell) => {
  //         return (
  //           <NavLink to={'' + cell.getValue()}>
  //             <Button variant="outlined" size="extraSmall" color="primary" endIcon={<MenuOutlined />}>
  //               Details
  //             </Button>
  //           </NavLink>
  //         );
  //       }
  //     }
  //   ],
  //   []
  // );

  const columns = useMemo(
    () => [
      {
        header: 'Functional Area',
        accessorKey: 'integrityRiskFunctionalArea',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      // {
      //   header: 'Identification Date',
      //   accessorKey: 'identificationDate',
      //   cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      // },
      {
        header: 'Integrity Risk',
        accessorKey: 'integrityRiskIdentified',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Risk Description',
        accessorKey: 'integrityRiskDesc',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Root Cause',
        accessorKey: 'integrityRiskRootCause',
        cell: (cell) => {
          let integrityRiskRootCauses = JSON.parse(cell.getValue() || '[]');
          return (
            <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>
              {integrityRiskRootCauses.map((item, index) => (
                <Box key={index} sx={{ marginBottom: '4px' }}>
                  {index + 1 + '. ' + item}
                </Box>
              ))}
            </Box>
          );
        }
      },
      {
        header: 'Proposed Mitigation',
        accessorKey: 'integrityRiskMitigation',
        cell: (cell) => {
          let integrityRiskMitigations = JSON.parse(cell.getValue() || '[]');
          return (
            <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>
              {integrityRiskMitigations.map((item, index) => (
                <Box key={index} sx={{ marginBottom: '4px' }}>
                  {index + 1 + '. ' + item}
                </Box>
              ))}
            </Box>
          );
        }
      },
      {
        header: 'Submitted By',
        accessorKey: 'submittedByName',
        cell: (cell) => <Box sx={{ fontSize: '0.875rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          // console.log('Row values: ', cell.row.original);
          const rowValues = cell.row.original;
          return (
            // <NavLink to={'/integrity-risk-profile/integrity-risks/' + rowValues.integrityRiskId}>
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
            // <Button
            //   variant="outlined"
            //   size="small"
            //   sx={{
            //     fontSize: '0.75rem',
            //     padding: '2px 4px',
            //     minWidth: 'auto'
            //   }}
            //   color="primary"
            //   endIcon={<MenuOutlined fontSize="small" />}
            // >
            //   Details
            // </Button>

            // </NavLink>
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
          <ReactTable data={teamRisks} columns={columns} />
        </Grid>
      </Grid>

      {selectedRow && (
        <>
          <TeamIntegrityRiskDetailsPreviewModal open={open} onClose={handleClose} integrityRiskDetails={selectedRow} profile={profile} />
          <DeleteIntegrityRiskModal id={selectedRow.integrityRiskId} open={openAlert} handleClose={handleAlertClose} profile={profile} />
        </>
      )}
    </>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

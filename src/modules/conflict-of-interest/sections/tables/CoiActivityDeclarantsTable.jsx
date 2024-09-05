import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { useParams } from 'react-router';
import { NavLink } from 'react-router-dom';

// material-ui
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableCell from '@mui/material/TableCell';
import Box from '@mui/material/Box';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Stack from '@mui/material/Stack';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Button from '@mui/material/Button';

// third-party
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';

// project-import
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
import { CSVExport, TablePagination } from 'components/third-party/react-table';

// assets
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import MenuOutlined from '@ant-design/icons/MenuOutlined';

// import makeData from 'data/react-table';
import CoiActivitiesData from 'modules/conflict-of-interest/data/CoiActivities';
// import { i } from 'vite/dist/node/types.d-aGj9QkWt';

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
      //   title={top ? 'Pagination at Top' : 'Pagination at Bottom'}
      title="List of Declarants"
      content={false}
      secondary={
        <>
          <Stack direction="row" spacing={2} alignItems="center">
            <Button variant="contained" startIcon={<PlusOutlined />}>
              Invite a Declarant
            </Button>
            <CSVExport {...{ data, headers, filename: 'List-of-Participants.csv' }} />
          </Stack>
        </>
      }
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

// ==============================|| FUNCTIONS ||============================== //

// Function to get declarants from the object with id from the url parameter
function getActivityDeclarantsById(activityList, id) {
  const numericId = Number(id); // convert id to number
  const activity = activityList.find((activity) => activity.id === numericId);
  return activity ? activity.declarants : [];
}

// Custom Tabs
function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div role="tabpanel" hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// ==============================|| REACT TABLE - PAGINATION ||============================== //

export default function CoiActivityDeclarantsTable() {
  const { id } = useParams();

  const [activeTab, setActiveTab] = useState(0);

  // find data with specified id
  const data = getActivityDeclarantsById(CoiActivitiesData, id);

  const columns = useMemo(
    () => [
      {
        header: 'Declarant Name',
        accessorKey: 'fullName'
      },
      {
        header: 'Department',
        accessorKey: 'department'
      },
      {
        header: 'COI Declaration Status',
        accessorKey: 'coiDeclarationStatus',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'conflicted':
              return <Chip color="error" label="Conflicted" size="small" variant="light" />;
            case 'not conflicted':
              return <Chip color="success" label="Not Conflicted" size="small" variant="light" />;
            default:
              return <Chip color="info" label="Not Declared" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Permission to Participate',
        accessorKey: 'permissionToParticipate',
        cell: (cell) => {
          switch (cell.getValue()) {
            case true:
              return <Chip color="success" label="Yes" size="small" variant="light" />;
            case false:
              return <Chip color="info" label="No" size="small" variant="light" />;
            default:
              return <Chip color="error" label="Pending" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Responded on',
        accessorKey: 'responseDate',
        cell: (cell) => {
          const date = new Date(cell.getValue());
          return isNaN(date) ? 'Invalid Date' : date.toLocaleDateString();
        }
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          return (
            <NavLink to={'/conflict-of-interest/declarant-details/' + cell.getValue()}>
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

  const declarantTabGroups = [
    {
      status: 'Not Declared',
      data: data.filter((item) => item.coiDeclarationStatus === '' && item.permissionToParticipate === false),
      columns: columns
    },
    {
      status: 'In Review',
      data: data.filter((item) => item.coiDeclarationStatus === 'conflicted' && item.permissionToParticipate === false),
      columns: columns
    },
    {
      status: 'All Declarants',
      data: data,
      columns: columns
    }
  ];

  return (
    // <Grid container spacing={3}>
    //   <Grid item xs={12}>
    //     <ReactTable {...{ data, columns }} />
    //   </Grid>
    // </Grid>

    <>
      <div>
        <MainCard content={false}>
          <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>
            <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
              {declarantTabGroups.map((item, index) => (
                <Tab
                  key={index}
                  label={item.status}
                  value={index}
                  icon={
                    <Chip
                      label={item.data?.length}
                      color={item.status === 'Not Declared' ? 'warning' : item.status === 'Declared' ? 'success' : 'info'}
                      variant="light"
                      size="small"
                    />
                  }
                  iconPosition="end"
                />
              ))}
            </Tabs>
          </Box>
          {activeTab === 0 && (
            <CustomTabPanel>
              <ReactTable data={declarantTabGroups[0]['data']} columns={columns} />
            </CustomTabPanel>
          )}
          {activeTab === 1 && (
            <CustomTabPanel>
              <ReactTable data={declarantTabGroups[1]['data']} columns={columns} />
            </CustomTabPanel>
          )}
          {activeTab === 2 && (
            <CustomTabPanel>
              <ReactTable data={declarantTabGroups[2]['data']} columns={columns} />
            </CustomTabPanel>
          )}
        </MainCard>
      </div>
    </>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

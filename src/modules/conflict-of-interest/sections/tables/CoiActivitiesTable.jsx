import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useMemo } from 'react';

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
import { useNavigate } from 'react-router-dom';
//importing dummy data
import CoiActivitiesData from '../../data/CoiActivities';
// ==============================|| REACT TABLE ||============================== //

function ReactTable({ data, columns, top }) {
  const navigate = useNavigate();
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

// ==============================|| CUSTOM TAB ||============================== //

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div role="tabpanel" hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// ==============================|| REACT TABLE - PAGINATION ||============================== //

export default function CoiActivitiesTable() {
  const [activeTab, setActiveTab] = useState(0);

  const columns = useMemo(
    () => [
      {
        header: 'Date',
        accessorKey: 'activityDate'
      },
      {
        header: 'Activity Reference No.',
        accessorKey: 'activityReferenceNumber'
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
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          return (
            <NavLink to={'/conflict-of-interest/activity-details/' + cell.getValue()}>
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
  const tabGroups = [
    {
      status: 'Open',
      data: CoiActivitiesData.filter((item) => item.activityStatus === 'open'),
      columns: columns
    },
    {
      status: 'InProgress',
      data: CoiActivitiesData.filter((item) => item.activityStatus === 'inprogress'),
      columns: columns
    },
    {
      status: 'Closed',
      data: CoiActivitiesData.filter((item) => item.activityStatus === 'closed'),
      columns: columns
    }
  ];

  return (
    <>
      <div>
        <MainCard content={false}>
          <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>
            <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
              {tabGroups.map((item, index) => (
                <Tab
                  key={index}
                  label={item.status}
                  value={index}
                  icon={
                    <Chip
                      label={item.data?.length}
                      color={item.status === 'Open' ? 'warning' : item.status === 'InProgress' ? 'info' : 'success'}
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
              <ReactTable data={tabGroups[0]['data']} columns={columns} />
            </CustomTabPanel>
          )}
          {activeTab === 1 && (
            <CustomTabPanel>
              <ReactTable data={tabGroups[1]['data']} columns={columns} />
            </CustomTabPanel>
          )}
          {activeTab === 2 && (
            <CustomTabPanel>
              <ReactTable data={tabGroups[2]['data']} columns={columns} />
            </CustomTabPanel>
          )}
        </MainCard>
      </div>
    </>
  );
}

ReactTable.propTypes = { data: PropTypes.array, columns: PropTypes.array, top: PropTypes.bool };

import React, { useEffect, useState } from 'react';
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
import { Alert, Badge, Button, Typography } from '@mui/material';
import MenuOutlined from '@ant-design/icons/MenuOutlined';
import { useNavigate } from 'react-router-dom';
// third-party
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';

// project-import
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
//import LinearWithLabel from 'components/@extended/progress/LinearWithLabel';
import { CSVExport, TablePagination } from 'components/third-party/react-table';
//importing dummy data
import ConflictOfInterestApis from 'modules/conflict-of-interest/api/ConflictOfInterestApis';
import useAuth from 'hooks/useAuth';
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

export default function DisposalReportTable() {
  const { user } = useAuth();
  const [coiActivities, setCoiActivities] = useState([]);
  const navigation = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = () => {
      ConflictOfInterestApis.getCoiActivitiesList({ createdBy: user?.name, pageSize: 100 }).then((result) => {
        // Sort the data>>>>[LIFO]
        const sortedActivities = result?.data.sort((a, b) => new Date(b.lastUpdatedAt) - new Date(a.lastUpdatedAt));
        setCoiActivities(sortedActivities);
      });
    };
    fetchData();
    return () => {
      controller.abort();
    };
  }, []);

  const [activeTab, setActiveTab] = useState(0);

  const columns = useMemo(
    () => [
      {
        Header: 'Activity Reference No.',
        accessorKey: 'activityReferenceNo'
        // cell: ({ row, table }) => {
        //   const activityReferenceNo = row.getValue('activityReferenceNo');
        //   const isLastIn = table.options.data[0].activityReferenceNo === activityReferenceNo;
        //   return (
        //     <span style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        //       <span>{activityReferenceNo}</span>
        //       {isLastIn && <Badge color="success" badgeContent="New" style={{ cursor: 'pointer' }} />}
        //     </span>
        //   );
        // }
      },
      {
        header: 'Activity Name',
        accessorKey: 'coiActivityName'
      },
      {
        header: 'Activity Description',
        accessorKey: 'coiActivityDescription',
        cell: ({ row }) => (
          <div
            style={{
              whiteSpace: 'normal',
              wordWrap: 'break-word',
              overflow: 'hidden',
              width: '200px',
              maxHeight: '100px'
            }}
          >
            {row.original.coiActivityDescription}
          </div>
        )
      },
      {
        header: 'Activity TeamLead',
        accessorKey: 'activityTeamLead'
      },
      {
        header: 'Date of Activity',
        accessorKey: 'activityDate',
        cell: ({ row }) => {
          const date = row.original.activityDate;
          return date ? new Date(date).toLocaleDateString('en-UG') : 'N/A';
        }
      },
      {
        header: 'Activity Declaration Status',
        accessorKey: 'activityDeclarationStatus',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'In Progress':
              return <Chip color="info" label="In Progress" size="small" variant="light" />;
            case 'Complete':
              return <Chip color="success" label="Complete" size="small" variant="light" />;
            case 'Not Done':
            default:
              return <Chip color="warning" label="Not Done" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Action',
        accessorKey: 'coiActivityId',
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
      status: 'Not Done',
      data: coiActivities.filter((item) => item.activityDeclarationStatus === 'Not Done'),
      columns: columns
    },
    {
      status: 'In Progress',
      data: coiActivities.filter((item) => item.activityDeclarationStatus === 'In Progress'),
      columns: columns
    },
    {
      status: 'Complete',
      data: coiActivities.filter((item) => item.activityDeclarationStatus === 'Complete'),
      columns: columns
    }
  ];

  return (
    <>
      <div>
        <Alert icon={false} color="info">
          <Typography variant="h3">COI Activities Under Your Lead </Typography>
        </Alert>
        <MainCard content={false}>
          <Box sx={{ p: 2.5, pb: 0, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
              {tabGroups.map((item, index) => (
                <Tab
                  key={index}
                  label={item.status}
                  value={index}
                  icon={
                    <Chip
                      label={item.data?.length}
                      color={item.status === 'Not Done' ? 'success' : item.status === 'In Progress' ? 'info' : 'warning'}
                      variant="light"
                      size="small"
                    />
                  }
                  iconPosition="end"
                />
              ))}
            </Tabs>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="contained" onClick={() => navigation(`/conflict-of-interest/create-activity`)}>
                Create New Activity
              </Button>
              <Button variant="outlined" onClick={() => navigation(`/conflict-of-interest/declarations`)}>
                My COI Declarations
              </Button>
            </Box>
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

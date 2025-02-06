import React, { useEffect, useMemo, useState } from 'react';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableCell from '@mui/material/TableCell';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Stack from '@mui/material/Stack';
import { Button, Chip, Tab, Tabs } from '@mui/material';
import { CSVLink } from 'react-csv';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender
} from '@tanstack/react-table';
import { DebouncedInput, TablePagination } from 'components/third-party/react-table';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
import { Download } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export default function AuctionPlanTable() {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [auctionPlans, setAuctionPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();


  useEffect(() => {
    const fetchAuctionPlans = async () => {
      try {
        setLoading(true);
        const result = await AuctionPlanApis.getPastAuctionPlans({ pageSize: 30 });
        setAuctionPlans(result.data || []);
      } catch (error) {
        console.error('Error fetching past auction plans:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctionPlans();
  }, []);

  const handleViewClick = (row) => {
    navigate('/auction-management/past-auction-plan', { state: row });
  };

  const columns = useMemo(
    () => [
      {
        header: 'Start Date',
        accessorKey: 'startDate',
        cell: ({ row }) => {
          const date = row.original.startDate;
          return date ? new Date(date).toLocaleDateString('en-UG') : 'N/A';
        }
      },
      {
        header: 'View Date',
        accessorKey: 'viewDate',
        cell: ({ row }) => {
          const date = row.original.viewDate;
          return date ? new Date(date).toLocaleDateString('en-UG') : 'N/A';
        }
      },
      {
        header: 'Bid Date',
        accessorKey: 'bidDate',
        cell: ({ row }) => {
          const date = row.original.bidDate;
          return date ? new Date(date).toLocaleDateString('en-UG') : 'N/A';
        }
      },
      {
        header: 'Close Date',
        accessorKey: 'closeDate',
        cell: ({ row }) => {
          const date = row.original.closeDate;
          return date ? new Date(date).toLocaleDateString('en-UG') : 'N/A';
        }
      },
      { header: 'Auction Description', accessorKey: 'description' },
      { header: 'Financial Year', accessorKey: 'financialYear' },
      {
        header: 'Auction Status',
        accessorKey: 'status',
        cell: (cell) => {
          switch (cell.getValue()) {
            case 'CLOSED':
              return <Chip color="warning" label="CLOSED" size="small" variant="light" />;
            default:
              return <Chip color="default" label={cell.getValue()} size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Auction Serial',
        accessorKey: 'year',
        cell: (info) => {
          const { year, serialNbr } = info.row.original;
          return `${year}/ ${serialNbr}`;
        }
      },
      {
        header: 'Action',
        accessorKey: 'instanceId',
        cell: (cell) => {
          const rowValues = cell.row.original;
          return (
            <Button variant="outlined" color="primary" onClick={() => handleViewClick(rowValues)}>
              View
            </Button>
          );
        }
      }
    ],
    []
  );

  const table = useReactTable({
    data: auctionPlans,
    columns,
    state: {
      globalFilter,
      sorting
    },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  const csvHeaders = columns.map((col) => ({ label: col.header, key: col.accessorKey }));

  return (
    <>
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },

          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',

          background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          // Slight hover effect for a dynamic feel
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)',

          }
        }}
      >
        {/* Left Side Content */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>

            Past Auctions Dashboard
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Review all completed auctions, analyze performance metrics, and gain insights into historical trends.
          </Typography>

        </Box>

        {/* Right Side Image or Icon */}
        <Box
          sx={{
            width: '40%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="90" />
        </Box>
      </Paper>
      <br />
      <MainCard content={false}>

        <Stack spacing={2}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>Auction Plans</span>
                  <Chip label={auctionPlans.length} color="info" size="small" />
                </Stack>
              }
            />
          </Tabs>
        </Stack>
        <br />

        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ padding: 2 }}>
          <DebouncedInput
            value={globalFilter ?? ''}
            onFilterChange={(value) => setGlobalFilter(String(value))}
            placeholder={`Search ${auctionPlans.length} Auction Plans...`}
          />
          <CSVLink data={auctionPlans} headers={csvHeaders} filename="auction_plans.csv" style={{ textDecoration: 'none' }}>
            <Button variant="contained" color="primary">
              Download
              <Download />
            </Button>
          </CSVLink>
        </Stack>


        <Stack spacing={2}>
          <ScrollX>
            <Stack>
              <TableContainer>
                <Table>
                  <TableHead>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableCell
                            key={header.id}
                            style={{ cursor: 'pointer' }}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                            {header.column.getIsSorted() === 'asc'
                              ? ' 🔼'
                              : header.column.getIsSorted() === 'desc'
                                ? ' 🔽'
                                : ''}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={columns.length} align="center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : table.getRowModel().rows.length > 0 ? (
                      table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id}>
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={columns.length} align="center">
                          No data available
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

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
            </Stack>
          </ScrollX>
        </Stack>
      </MainCard>
    </>
  );
}

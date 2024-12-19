import React, { useEffect, useMemo, useState } from 'react';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableCell from '@mui/material/TableCell';
import Box from '@mui/material/Box';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Stack from '@mui/material/Stack';
import { Button, Chip, Tab, Tabs } from '@mui/material';
import { CSVLink } from 'react-csv'; // Import from react-csv
import { DebouncedInput, TablePagination } from 'components/third-party/react-table';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { AuctionDummyData } from '../data/AuctionDummyData';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender
} from '@tanstack/react-table';
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
import { Download, ModeEditOutlined } from '@mui/icons-material';
import UpdateAuctionPlanForm from './UpdateAuctionPlanForm';

export default function AuctionPlanTable() {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [auctionPlans, setAuctionPlans] = useState(AuctionDummyData);
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState({});
  // Fetch auction plans
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = () => {
      AuctionPlanApis.getAllAuctionPlans({ pageSize: 1000 }).then((result) => {
        setAuctionPlans(result.data);
      });
    };
    fetchData();
    return () => {
      controller.abort();
    };
  }, []);

  const handleClickOpen = (rowValues) => {
    setOpen(true);
    setSelectedRow(rowValues);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedRow(null);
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
            case 'OPEN':
              return <Chip color="info" label="OPEN" size="small" variant="light" />;
          }
        }
      },
      {
        header: 'Year',
        accessorKey: 'year',
        cell: ({ row }) => {
          const date = row.original.year;
          return date ? new Date(date).toLocaleDateString('en-UG') : 'N/A';
        }
      },
      {
        header: 'Action',
        accessorKey: 'instanceId',
        cell: (cell) => {
          const rowValues = cell.row.original;
          return (
            <Button
              variant="outlined"
              size="small"
              sx={{
                fontSize: '0.75rem',
                padding: '2px 4px',
                minWidth: 'auto'
              }}
              color="primary"
              onClick={() => handleClickOpen(rowValues)}
            >
              Edit
              <ModeEditOutlined />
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
    <MainCard content={false}>
      {/* Tabs Section */}
      <Stack spacing={2}>
        <Tabs value={activeTab} onChange={(newValue) => setActiveTab(newValue)}>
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
      {/* Search and Download Section */}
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

      {/* Table Section */}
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
                          {...header.column.columnDef.meta}
                          onClick={header.column.getToggleSortingHandler()}
                          style={{ cursor: 'pointer' }}
                        >
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getIsSorted() === 'asc' ? ' 🔼' : header.column.getIsSorted() === 'desc' ? ' 🔽' : ''}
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
      <UpdateAuctionPlanForm open={open} handleCloseModal={handleClose} AuctionPlanDetails={selectedRow} />
    </MainCard>
  );
}

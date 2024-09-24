import { useEffect, useMemo, useState } from 'react';

// Material UI
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';

// Third-party
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';

// Project imports
import ScrollX from 'components/ScrollX';
import MainCard from 'components/MainCard';
import { CSVExport, RowSelection, TablePagination } from 'components/third-party/react-table';

// ==============================|| REACT TABLE ||============================== //

export default function ServerPagination({ columns, dataFetcher, options, dataCleaner }) {
  const [rowSelection, setRowSelection] = useState({});
  const [{ pageIndex, pageSize }, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [data, setData] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const defaultData = useMemo(() => [], []);

  const fetchDataOptions = useMemo(
    () => ({
      ...options,
      pageIndex,
      page: pageIndex + 1,
      pageSize
    }),
    [options, pageIndex, pageSize]
  );

  // Reset pageIndex to 0 whenever options change
  useEffect(() => {
    setPagination({ pageIndex: 0, pageSize });
  }, [options, pageSize]); // You can keep pageSize in case it needs to reset as well

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await dataFetcher(fetchDataOptions, { signal: controller.signal });
        setData(result.data);
        setPageCount(result.totalPages);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Fetch error:', error);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, [dataFetcher, fetchDataOptions]);

  const pagination = useMemo(() => ({ pageIndex, pageSize }), [pageIndex, pageSize]);

  const table = useReactTable({
    data: data.length > 0 ? data : defaultData,
    columns,
    pageCount,
    state: { pagination, rowSelection },
    getRowId: (row) => row?.id?.toString(),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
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
      title={'Team Integrity Risk Submissions'}
      content={false}
      secondary={<CSVExport {...{ data: dataCleaner ? dataCleaner(data) : data, headers, filename: 'team-integrity-risks.csv' }} />}
    >
      <ScrollX>
        <Stack spacing={2}>
          <RowSelection selected={Object.keys(rowSelection).length} />
          {loading ? (
            <CircularProgress />
          ) : (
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
          )}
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
    </MainCard>
  );
}

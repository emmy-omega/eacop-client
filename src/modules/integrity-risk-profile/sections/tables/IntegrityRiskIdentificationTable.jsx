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
  const data = [
    {
      functionalArea: 'Network Security',
      identificationDate: '2024-09-01',
      integrityRisk: 'Unauthorized access detected in critical network resources.',
      riskDescription: 'Sensitive network areas were accessed without proper authorization.',
      rootCause: 'Weak password policies and lack of multi-factor authentication.',
      proposedMitigation: 'Implement stronger password policies and enable multi-factor authentication.'
    },
    {
      functionalArea: 'Data Privacy',
      identificationDate: '2024-08-28',
      integrityRisk: 'Potential exposure of sensitive customer data.',
      riskDescription: 'There is a risk of confidential customer data being leaked.',
      rootCause: 'Unencrypted data storage and inadequate access controls.',
      proposedMitigation: 'Encrypt sensitive data and enforce strict access controls.'
    },
    {
      functionalArea: 'Application Development',
      identificationDate: '2024-09-02',
      integrityRisk: 'Code vulnerabilities that could lead to security breaches.',
      riskDescription: 'The application may have exploitable code vulnerabilities.',
      rootCause: 'Lack of secure coding practices during development.',
      proposedMitigation: 'Conduct secure code reviews and implement automated security testing.'
    },
    {
      functionalArea: 'Cloud Infrastructure',
      identificationDate: '2024-08-25',
      integrityRisk: 'Unauthorized access to cloud infrastructure identified.',
      riskDescription: 'Critical cloud resources were accessed by unauthorized users.',
      rootCause: 'Misconfigured cloud services and weak identity management.',
      proposedMitigation: 'Audit cloud configurations and implement robust identity and access management.'
    },
    {
      functionalArea: 'Endpoint Security',
      identificationDate: '2024-08-30',
      integrityRisk: 'Malware infection on multiple employee workstations.',
      riskDescription: 'Several workstations have been compromised by malware.',
      rootCause: 'Outdated antivirus software and lack of regular system updates.',
      proposedMitigation: 'Update antivirus software and enforce regular system updates.'
    }
  ];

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
          <ReactTable data={data} columns={columns} />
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

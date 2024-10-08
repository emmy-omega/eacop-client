import React from 'react';
import PropTypes from 'prop-types';
import { useMemo } from 'react';

import Box from '@mui/material/Box';

//import LinearWithLabel from 'components/@extended/progress/LinearWithLabel';
import ServerPagination from 'modules/widgets/ServerPagination';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';

// ==============================|| REACT TABLE - PAGINATION ||============================== //

export default function IntegrityRiskSubmissionsReport({ departmentId }) {
  const dataFetcher = IntegrityRiskProfileApis.getIntegrityRiskReportData;

  const dataCleaner = (data) => {
    return data.map((item) => {
      let result = { ...item };
      result.integrityRiskRootCause = JSON.parse(item.integrityRiskRootCause)
        .map((cause, index) => `${index + 1}. ${(cause || '')?.trim()}`)
        .join('\n');
      result.integrityRiskMitigation = JSON.parse(item.integrityRiskMitigation)
        .map((cause, index) => `${index + 1}. ${(cause || '').trim()}`)
        .join('\n');

      return result;
    });
  };

  const columns = useMemo(
    () => [
      {
        header: 'Functional Area',
        accessorKey: 'integrityRiskFunctionalArea',
        cell: (cell) => <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>{cell.getValue()}</Box>,
        // Enable sorting for this column
        enableSorting: true,
        sortDescFirst: false, // Default sort direction
        // Optional: Custom filter (you can create a UI element to control it)
        filterFn: 'includesString', // Or custom function to filter
      },
      {
        header: 'Integrity Risk',
        accessorKey: 'integrityRiskIdentified',
        cell: (cell) => <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      // {
      //   header: 'Risk Description',
      //   accessorKey: 'integrityRiskDesc',
      //   cell: (cell) => <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>{cell.getValue()}</Box>
      // },
      {
        header: 'Root Cause',
        accessorKey: 'integrityRiskRootCause',
        cell: (cell) => {
          let integrityRiskRootCauses = JSON.parse(cell.getValue() || '[]');
          return (
            <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>
              {integrityRiskRootCauses.map((item, index) => (
                <Box key={index} sx={{ marginBottom: '4px' }}>
                  {index + 1 + '. ' + item}
                </Box>
              ))}
            </Box>
          );
        },
        // Enable sorting and filtering for the column
        enableSorting: true,
        sortDescFirst: true, // Sort descending by default
        filterFn: (rows, id, filterValue) => {
          // Custom filter logic for Root Cause column
          return rows.filter((row) =>
            row.values[id].toLowerCase().includes(filterValue.toLowerCase())
          );
        },
      },
      {
        header: 'Proposed Mitigation',
        accessorKey: 'integrityRiskMitigation',
        cell: (cell) => {
          let integrityRiskMitigations = JSON.parse(cell.getValue() || '[]');
          return (
            <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>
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
        cell: (cell) => <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>{cell.getValue()}</Box>,
        enableSorting: true,
        sortDescFirst: false,
        filterFn: 'includesString', // Built-in string filter
      },
      {
        header: 'Staff Rank',
        accessorKey: 'staffRank',
        cell: (cell) => <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>{cell.getValue()}</Box>,
        enableSorting: true,
        sortDescFirst: false,
        filterFn: 'includesString',
      },
      {
        header: 'Department',
        accessorKey: 'department',
        cell: (cell) => <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Division',
        accessorKey: 'division',
        cell: (cell) => <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>{cell.getValue()}</Box>
      },
      {
        header: 'Section',
        accessorKey: 'section',
        cell: (cell) => <Box sx={{ fontSize: '0.675rem', padding: '4px' }}>{cell.getValue()}</Box>
      }
      //   {
      //     header: 'Action',
      //     accessorKey: 'id',
      //     cell: (cell) => {
      //       // console.log('Row values: ', cell.row.original);
      //       const rowValues = cell.row.original;
      //       return (
      //         // <NavLink to={'/integrity-risk-profile/integrity-risks/' + rowValues.integrityRiskId}>
      //         <Button
      //           variant="outlined"
      //           size="small"
      //           sx={{
      //             fontSize: '0.75rem',
      //             padding: '2px 4px',
      //             minWidth: 'auto'
      //           }}
      //           color="primary"
      //           endIcon={<MenuOutlined fontSize="small" />}
      //           onClick={() => handleClickOpen(rowValues)} // Pass the rowValues on click
      //         >
      //           Details
      //         </Button>
      //       );
      //     }
      //   }
    ],
    []
  );


  return (
    <>
      <ServerPagination
        dataCleaner={dataCleaner}
        columns={columns}
        dataFetcher={dataFetcher}
        options={{
          departmentId: departmentId ? Number(departmentId) : null,
          isSubmitted: true,
          isDeleted: false
        }}
      ></ServerPagination>
    </>
  );
}

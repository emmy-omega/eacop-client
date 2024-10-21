import { useMemo, useState } from 'react';
import UserDetailsModal from '../modals/UserDetailsModal';
import Chip from '@mui/material/Chip';
import { MenuOutlined } from '@ant-design/icons';
import Button from '@mui/material/Button';
import ServerPagination from 'modules/widgets/ServerPagination';
import UserMgtApis from '../UserMgtApis';

// import UserDetailsModal from '../modals/UserDetailsModal';

export default function UsersTable({ isActive, setNumberOfUserChanges }) {
  const dataFetcher = UserMgtApis.getUsersList;
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState({}); // To store selected row details
  const columns = useMemo(
    () => [
      {
        header: 'Staff ID',
        accessorKey: 'staffId'
      },
      {
        header: 'Display Name',
        accessorKey: 'displayName'
      },
      {
        header: 'Department',
        accessorKey: 'department',
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'N/A') // Handle null values
      },
      {
        header: 'Division',
        accessorKey: 'division',
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'N/A') // Handle null values
      },
      {
        header: 'Title',
        accessorKey: 'title',
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'N/A') // Handle null values
      },
      {
        header: 'Assigned Roles',
        accessorKey: 'assignedRoles',
        cell: (cell) => (cell.getValue().length > 0 ? cell.getValue().join(', ') : 'No roles assigned') // Join roles or display fallback message
      },
      {
        header: 'Email',
        accessorKey: 'email',
        cell: (cell) => (cell.getValue() ? cell.getValue() : 'N/A') // Handle null values
      },
      {
        header: 'Active Status',
        accessorKey: 'isActive',
        cell: (cell) => {
          return cell.getValue() ? (
            <Chip color="success" label="Active" size="small" variant="light" />
          ) : (
            <Chip color="error" label="Inactive" size="small" variant="light" />
          );
        }
      },
      {
        header: 'Action',
        accessorKey: 'id',
        cell: (cell) => {
          const rowValues = cell.row.original;
          return (
            // <NavLink to={'/integrity-risk-profile/integrity-risks/'}>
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
          );
        }
      }
    ],
    []
  );

  const handleClickOpen = (rowValues) => {
    setSelectedRow(rowValues); // Store the row values in the state
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false); //close modal
    setSelectedRow(null); // Clear selected row
  };

  return (
    <>
      <UserDetailsModal open={open} onClose={handleClose} userDetails={selectedRow} setNumberOfUserChanges={setNumberOfUserChanges} />
      <ServerPagination
        dataCleaner={null}
        columns={columns}
        dataFetcher={dataFetcher}
        options={{
          isActive: isActive
        }}
      ></ServerPagination>
    </>
  );
}

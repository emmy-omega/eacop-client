import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';

// project import
import Avatar from 'components/@extended/Avatar';
import useAuth from 'hooks/useAuth';
import { useGetMenuMaster } from 'api/menu';

// assets
import avatar1 from 'assets/images/users/avatar-1.png';

// ==============================|| DRAWER - USER ||============================== //

export default function NavUser() {
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  const { state } = useAuth();
  const user = state.user;

  // Define default system roles that should be excluded
  const defaultRoles = ["offline_access", "uma_authorization", "default-roles-pdu-auction"];
  // Define a mapping for specific role values to friendly names
  const roleMapping = {
    auction_manager: "Auction Manager",
    handling_officer: "Handling Officer",
    system_admin: "PDU Administrator"
  };

  // Filter the user's roles and map them to friendly names
  const filteredRoles = user.roles
    .filter(role => !defaultRoles.includes(role))
    .map(role => roleMapping[role] || role);

  return (
    <Box
      sx={{
        p: 1.25,
        px: !drawerOpen ? 1.25 : 3,
        borderTop: '2px solid',
        borderTopColor: 'divider'
      }}
    >
      <List disablePadding>
        <ListItem
          disablePadding
          sx={{
            '& .MuiListItemSecondaryAction-root': { right: !drawerOpen ? -20 : -16 }
          }}
        >
          <ListItemAvatar>
            <Avatar
              alt="Avatar"
              src={avatar1}
              sx={{ ...(drawerOpen && { width: 46, height: 46 }) }}
            />
          </ListItemAvatar>
          <ListItemText
            primary={`${user.firstName} ${user.lastName}`}
            secondary={filteredRoles.join(', ')}
          />
        </ListItem>
      </List>
    </Box>
  );
}

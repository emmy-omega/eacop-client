import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from 'components/@extended/Avatar';
import useAuth from 'hooks/useAuth';
import { useGetMenuMaster } from 'api/menu';

// assets
import gender1 from 'assets/images/users/gender1.png';

// ==============================|| DRAWER - USER ||============================== //

export default function NavUser() {
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  const { state } = useAuth();
  const user = state.user;

  // Define default system roles that should be excluded
  const defaultRoles = ['offline_access', 'uma_authorization', 'default-roles-pdu-auction'];
  // Map specific role values to friendly names
  const roleMapping = {
    auction_manager: 'Auction Manager',
    handling_officer: 'Handling Officer',
    system_admin: 'PDU Administrator'
  };

  // Filter the user's roles and map them to friendly names
  const filteredRoles = user.roles.filter((role) => !defaultRoles.includes(role)).map((role) => roleMapping[role] || role);

  return (
    <Box
      sx={{
        p: { xs: 2, md: 2 },
        mb: 1,
        borderRadius: '4px',
        border: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        '&:hover': {
          transform: 'scale(1.02)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
        }
      }}
    >
      <List disablePadding sx={{ width: '100%' }}>
        <ListItem
          disablePadding
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' }
          }}
        >
          <ListItemAvatar sx={{ minWidth: 'auto', mr: { xs: 0, sm: 2 } }}>
            <Avatar alt="Avatar" src={gender1} sx={{ width: { xs: 50, sm: 46 }, height: { xs: 50, sm: 46 } }} />
          </ListItemAvatar>
          <ListItemText
            primary={`${user.firstName} ${user.lastName}`}
            primaryTypographyProps={{
              variant: 'h6',
              fontWeight: 'bold',
              color: 'text.primary'
            }}
            secondaryTypographyProps={{ component: 'div' }}
            secondary={
              <Box sx={{ mt: { xs: 1, sm: 0 } }}>
                {filteredRoles.map((role, index) => (
                  <Box
                    key={index}
                    component="span"
                    sx={{
                      display: 'block',
                      fontSize: '0.8rem',
                      color: 'text.secondary'
                    }}
                  >
                    {role}
                  </Box>
                ))}
              </Box>
            }
          />
        </ListItem>
      </List>
    </Box>
  );
}

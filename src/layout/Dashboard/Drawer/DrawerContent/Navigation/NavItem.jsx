import PropTypes from 'prop-types';
import { Link, useLocation, matchPath } from 'react-router-dom';

import { useTheme, styled } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

import Dot from 'components/@extended/Dot';
import IconButton from 'components/@extended/IconButton';

import { MenuOrientation, ThemeMode, NavActionType } from 'config';
import useConfig from 'hooks/useConfig';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';

// ====== NEW: Updated styled component with gradients & transitions ======
const StyledListItemButton = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'draweropen' && prop !== 'mode' && prop !== 'level'
})(({ theme, draweropen, mode, level }) => ({
  transition: 'all 0.3s ease',
  borderRadius: 8,
  margin: '4px 8px',
  paddingLeft: draweropen ? `${level * 28}px` : 16,
  paddingTop: draweropen && level === 1 ? 12 : 8,
  paddingBottom: draweropen && level === 1 ? 12 : 8,

  // Hover styling
  '&:hover': {
    background:
      mode === ThemeMode.DARK
        ? 'linear-gradient(135deg, #2c3e50 0%, #4c5967 100%)'
        : 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transform: 'translateX(4px)'
  },

  // Selected styling
  '&.Mui-selected': {
    background:
      mode === ThemeMode.DARK
        ? 'linear-gradient(135deg, #1b2a38 0%, #2d3c47 100%)'
        : 'linear-gradient(135deg, #bbdefb 0%,rgb(88, 179, 253) 100%)',
    borderRight: '4px solid',
    borderColor: theme.palette.primary.main,
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    transform: 'translateX(4px)',
    '&:hover': {
      background:
        mode === ThemeMode.DARK
          ? 'linear-gradient(135deg, #1b2a38 0%, #2d3c47 100%)'
          : 'linear-gradient(135deg, #bbdefb 0%, #90caf9 100%)'
    }
  }
}));

export default function NavItem({ item, level, isParents = false }) {
  const theme = useTheme();
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;
  const downLG = useMediaQuery(theme.breakpoints.down('lg'));
  const { mode, menuOrientation } = useConfig();

  // Determine link target
  let itemTarget = '_self';
  if (item.target) {
    itemTarget = '_blank';
  }

  // Define a custom font family and red color for icons and text
  const customFont = 'Poppins, sans-serif';
  const redColor = '#003366';

  // Icon logic: Increase font size and set color to red
  const Icon = item.icon;
  const itemIcon = item.icon ? (
    <Icon
      style={{
        fontSize: drawerOpen ? '1.5rem' : '2rem',
        color: redColor,
        ...(menuOrientation === MenuOrientation.HORIZONTAL &&
          isParents && { fontSize: 24, stroke: '1.5' })
      }}
    />
  ) : false;

  // Check if current route is selected
  const { pathname } = useLocation();
  const isSelected = !!matchPath(
    { path: item?.link ? item.link : item.url, end: false },
    pathname
  );

  return (
    <>
      {menuOrientation === MenuOrientation.VERTICAL || downLG ? (
        // ========== Vertical Nav or small screens ==========
        <Box sx={{ position: 'relative' }}>
          <StyledListItemButton
            component={Link}
            to={item.url}
            target={itemTarget}
            disabled={item.disabled}
            selected={isSelected}
            draweropen={drawerOpen ? 1 : 0}
            mode={mode}
            level={level}
            // Close drawer on small screens after navigation
            {...(downLG && { onClick: () => handlerDrawerOpen(false) })}
          >
            {itemIcon && (
              <ListItemIcon
                sx={{
                  minWidth: 28,
                  color: redColor,
                  ...(!drawerOpen && {
                    borderRadius: 1.5,
                    width: 36,
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    '&:hover': {
                      bgcolor:
                        mode === ThemeMode.DARK
                          ? 'secondary.light'
                          : 'secondary.lighter'
                    }
                  }),
                  ...(!drawerOpen &&
                    isSelected && {
                    bgcolor:
                      mode === ThemeMode.DARK
                        ? 'primary.900'
                        : 'primary.lighter',
                    '&:hover': {
                      bgcolor:
                        mode === ThemeMode.DARK
                          ? 'primary.darker'
                          : 'primary.lighter'
                    }
                  })
                }}
              >
                {itemIcon}
              </ListItemIcon>
            )}
            {(drawerOpen || (!drawerOpen && level !== 1)) && (
              <ListItemText
                primary={
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: customFont,
                      color: redColor
                    }}
                  >
                    {item.title}
                  </Typography>
                }
              />
            )}
            {/* If there's a chip to display */}
            {(drawerOpen || (!drawerOpen && level !== 1)) && item.chip && (
              <Chip
                color={item.chip.color}
                variant={item.chip.variant}
                size={item.chip.size}
                label={item.chip.label}
                avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
              />
            )}
          </StyledListItemButton>

          {/* Action Icons (if any) */}
          {(drawerOpen || (!drawerOpen && level !== 1)) &&
            item?.actions &&
            item?.actions.map((action, index) => {
              const ActionIcon = action.icon;
              const callAction = action?.function;
              return (
                <IconButton
                  key={index}
                  {...(action.type === NavActionType.FUNCTION && {
                    onClick: (event) => {
                      event.stopPropagation();
                      callAction();
                    }
                  })}
                  {...(action.type === NavActionType.LINK && {
                    component: Link,
                    to: action.url,
                    target: action.target ? '_blank' : '_self'
                  })}
                  color="secondary"
                  variant="outlined"
                  sx={{
                    position: 'absolute',
                    top: 12,
                    right: 20,
                    zIndex: 1202,
                    width: 20,
                    height: 20,
                    mr: -1,
                    ml: 1,
                    color: redColor,
                    borderColor: isSelected ? 'primary.light' : 'secondary.light',
                    '&:hover': {
                      borderColor: isSelected
                        ? 'primary.main'
                        : 'secondary.main'
                    }
                  }}
                >
                  <ActionIcon style={{ fontSize: '1rem', color: redColor }} />
                </IconButton>
              );
            })}
        </Box>
      ) : (
        // ========== Horizontal Nav ==========
        <StyledListItemButton
          component={Link}
          to={item.url}
          target={itemTarget}
          disabled={item.disabled}
          selected={isSelected}
          draweropen={drawerOpen ? 1 : 0}
          mode={mode}
          level={level}
          sx={{
            '&:hover': { bgcolor: 'transparent' },
            ...(isParents && { p: 1, mr: 1 }),
            '&.Mui-selected': {
              bgcolor: 'transparent',
              '&:hover': { bgcolor: 'transparent' }
            }
          }}
        >
          {itemIcon && (
            <ListItemIcon
              sx={{
                minWidth: 28,
                ...(!drawerOpen && {
                  borderRadius: 1.5,
                  width: 28,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  '&:hover': { bgcolor: 'transparent' }
                }),
                ...(!drawerOpen &&
                  isSelected && {
                  bgcolor: 'transparent',
                  '&:hover': { bgcolor: 'transparent' }
                }),
                color: redColor
              }}
            >
              {itemIcon}
            </ListItemIcon>
          )}
          {!itemIcon && (
            <ListItemIcon
              sx={{
                color: redColor,
                ...(!drawerOpen && {
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  '&:hover': { bgcolor: 'transparent' }
                }),
                ...(!drawerOpen &&
                  isSelected && {
                  bgcolor: 'transparent',
                  '&:hover': { bgcolor: 'transparent' }
                })
              }}
            >
              <Dot size={4} color={isSelected ? 'primary' : 'secondary'} />
            </ListItemIcon>
          )}
          <ListItemText
            primary={
              <Typography
                variant="h6"
                sx={{
                  fontFamily: customFont,
                  color: redColor
                }}
              >
                {item.title}
              </Typography>
            }
          />
          {(drawerOpen || (!drawerOpen && level !== 1)) && item.chip && (
            <Chip
              color={item.chip.color}
              variant={item.chip.variant}
              size={item.chip.size}
              label={item.chip.label}
              avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
            />
          )}
        </StyledListItemButton>
      )}
    </>
  );
}

NavItem.propTypes = {
  item: PropTypes.any,
  level: PropTypes.number,
  isParents: PropTypes.bool
};

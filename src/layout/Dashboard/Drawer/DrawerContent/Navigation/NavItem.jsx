// NavItemModern.jsx  (v2 – curved-line & parent emphasis)

import PropTypes from 'prop-types';
import { Link, useLocation, matchPath } from 'react-router-dom';
import {
  Avatar,
  Box,
  Chip,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  useMediaQuery
} from '@mui/material';
import { styled, alpha, useTheme } from '@mui/material/styles';

import Dot from 'components/@extended/Dot';
import IconButton from 'components/@extended/IconButton';

import { MenuOrientation, ThemeMode, NavActionType } from 'config';
import useConfig from 'hooks/useConfig';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import useAuth from 'hooks/useAuth';

/* ------------------------------------------------------------------ */
/*  Shared styles                                                     */
/* ------------------------------------------------------------------ */

const StyledNavButton = styled(ListItemButton, {
  shouldForwardProp: (prop) =>
    !['draweropen', 'paletteMode', 'isActive'].includes(prop)
})(({ theme, draweropen, paletteMode, isActive }) => {
  const blur = alpha(theme.palette.common.black, 0.12);
  const glass = paletteMode === ThemeMode.DARK
    ? 'rgba(255,255,255,0.04)'
    : 'rgba(255,255,255,0.35)';

  return {
    position: 'relative',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    borderRadius: 40,
    padding: draweropen ? '10px 18px' : '10px',
    margin: '4px 6px',
    backdropFilter: `blur(${draweropen ? 6 : 4}px)`,
    '&:hover': {
      background: glass,
      boxShadow: `0 3px 10px ${blur}`,
      transform: 'translateX(2px)'
    },
    ...(isActive && {
      background: alpha(theme.palette.primary.main, 0.15),
      boxShadow: `0 4px 12px ${blur}`,
      '&:hover': {
        background: alpha(theme.palette.primary.main, 0.20)
      },
     
      '&::after': {
        content: '""',
        position: 'absolute',
        right: 2,
        top: 6,
        bottom: 6,
        width: 6,
        borderTopRightRadius: 8,
        borderBottomRightRadius: 8,
        background: 'linear-gradient(180deg,#66b2ff 0%,#0073ff 100%)',
        pointerEvents: 'none'
      }
    }),
    '&.Mui-focusVisible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2
    }
  };
});

const IconWrapper = styled('div')(({ theme }) => ({
  width: 34,
  height: 34,
  minWidth: 34,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'background-color 0.25s',
  background: alpha(theme.palette.primary.main, 0.12)
}));

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export default function NavItem({ item, level, isParents = false }) {
  const theme       = useTheme();
  const { menuMaster }       = useGetMenuMaster();
  const drawerOpen  = menuMaster.isDashboardDrawerOpened;
  const downLG      = useMediaQuery(theme.breakpoints.down('lg'));
  const { mode: paletteMode, menuOrientation } = useConfig();

  const auth        = useAuth();
  const permissions = Array.isArray(auth?.permissions) ? auth.permissions : [];

  const { pathname } = useLocation();
  const isActive     = !!matchPath({ path: item.link ?? item.url, end: false }, pathname);

  // permission guard
  const allowed =
    !item.requiredPermissions ||
    item.requiredPermissions.length === 0 ||
    item.requiredPermissions.some((p) => permissions.includes(p));
  if (!allowed) return null;

  /* -------------------------------------------------------------- */
  /*  Icon                                                          */
  /* -------------------------------------------------------------- */
  const FallbackIconColor = '#003366';
  const IconComponent     = item.icon;

  const iconNode = IconComponent ? (
    <IconWrapper
      sx={{
        background: isActive
          ? alpha(theme.palette.primary.main, 0.25)
          : alpha(theme.palette.text.primary, 0.08)
      }}
    >
      <IconComponent
        fontSize="small"
        style={{ color: theme.palette.primary.main ?? FallbackIconColor }}
      />
    </IconWrapper>
  ) : (
    <IconWrapper
      sx={{ background: 'transparent', justifyContent: 'flex-start', width: 12 }}
    >
      <Dot size={6} color={isActive ? 'primary' : 'secondary'} />
    </IconWrapper>
  );

  /* -------------------------------------------------------------- */
  /*  Button content                                                */
  /* -------------------------------------------------------------- */
  const ButtonContent = (
    <StyledNavButton
      component={Link}
      to={item.url}
      target={item.target ? '_blank' : '_self'}
      disabled={item.disabled}
      draweropen={drawerOpen ? 1 : 0}
      paletteMode={paletteMode}
      isActive={isActive ? 1 : 0}
      onClick={downLG ? () => handlerDrawerOpen(false) : undefined}
      sx={{
        pl: drawerOpen ? `${level * 20}px` : 0
      }}
    >
      <ListItemIcon sx={{ minWidth: 0, mr: drawerOpen ? 1.25 : 0 }}>
        {iconNode}
      </ListItemIcon>

      {drawerOpen && (
        <ListItemText
          primary={
            <Typography
              variant={isParents ? 'subtitle1' : 'subtitle1'}
              sx={{
                fontFamily: 'Poppins, sans-serif',
                fontWeight: isParents ? 700 : 500,
                textShadow: isParents ? '0 0 3px rgba(0,0,0,0.15)' : 'none',
                opacity: 0.9
              }}
            >
              {item.title}
            </Typography>
          }
        />
      )}

      {drawerOpen && item.chip && (
        <Chip
          {...item.chip}
          sx={{ ml: 0.5 }}
          size={item.chip.size ?? 'small'}
          avatar={
            item.chip.avatar ? <Avatar>{item.chip.avatar}</Avatar> : undefined
          }
        />
      )}
    </StyledNavButton>
  );

  /* -------------------------------------------------------------- */
  /*  Extra action buttons overlay                                  */
  /* -------------------------------------------------------------- */
  const ActionOverlays =
    drawerOpen &&
    item.actions?.length > 0 &&
    item.actions.map((action, idx) => {
      const ActionIcon = action.icon;
      const callAction = action.function;
      return (
        <IconButton
          key={idx}
          {...(action.type === NavActionType.FUNCTION && {
            onClick: (e) => {
              e.stopPropagation();
              callAction();
            }
          })}
          {...(action.type === NavActionType.LINK && {
            component: Link,
            to: action.url,
            target: action.target ? '_blank' : '_self'
          })}
          variant="outlined"
          color="secondary"
          sx={{
            position: 'absolute',
            right: 18,
            top: 10,
            width: 22,
            height: 22,
            borderColor: isActive
              ? theme.palette.primary.main
              : theme.palette.divider
          }}
        >
          <ActionIcon fontSize="inherit" />
        </IconButton>
      );
    });

  /* -------------------------------------------------------------- */
  /*  Tooltip wrapper for collapsed drawer                          */
  /* -------------------------------------------------------------- */
  return (
    <Box sx={{ position: 'relative' }}>
      {drawerOpen ? (
        ButtonContent
      ) : (
        <Tooltip title={item.title} placement="right">
          <Box>{ButtonContent}</Box>
        </Tooltip>
      )}
      {ActionOverlays}
    </Box>
  );
}

/* ------------------------------------------------------------------ */
/*  Prop-types                                                        */
/* ------------------------------------------------------------------ */

NavItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    url: PropTypes.string,
    link: PropTypes.string,
    icon: PropTypes.elementType,
    disabled: PropTypes.bool,
    chip: PropTypes.object,
    actions: PropTypes.array,
    target: PropTypes.bool,
    requiredPermissions: PropTypes.arrayOf(PropTypes.string)
  }).isRequired,
  level: PropTypes.number,
  isParents: PropTypes.bool
};

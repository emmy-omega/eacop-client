import PropTypes from 'prop-types';
import { Link, matchPath, useLocation } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { handlerComponentDrawer } from 'api/menu';
import { ThemeMode } from 'config';

export default function NavItem({ item }) {
  const theme = useTheme();
  const { pathname } = useLocation();
  const downMD = useMediaQuery(theme.breakpoints.down('md'));

  const itemTarget = item.target ? '_blank' : '_self';

  const itemHandler = (id) => {
    console.log('id - ', id);
    if (downMD) handlerComponentDrawer(false);
  };

  const textColor = theme.palette.mode === ThemeMode.DARK ? 'grey.400' : 'text.primary';
  const iconSelectedColor = theme.palette.mode === ThemeMode.DARK ? 'text.primary' : 'primary.main';

  const isSelectedItem = !!matchPath({ path: item.url, end: false }, pathname);

  return (
    <ListItemButton
      component={Link}
      to={item.url}
      target={itemTarget}
      disabled={item.disabled}
      onClick={() => itemHandler(item.id)}
      selected={isSelectedItem}
      sx={{
        pl: 4,
        py: 1,
        mb: 0.5,
        background: isSelectedItem
          ? 'linear-gradient(135deg,rgb(174, 229, 11) 0%,rgb(13, 214, 241) 100%)'
          : 'transparent',
        '&:hover': {
          background: 'linear-gradient(135deg,rgb(152, 14, 162) 0%,rgb(45, 183, 20) 100%)',
        },
        '&.Mui-selected': {
          background: 'linear-gradient(135deg,rgb(33, 2, 30) 0%,rgb(220, 175, 30) 100%)',
          borderRight: '2px solid',
          borderColor: 'primary.main',
          '&:hover': {
            background: 'linear-gradient(135deg,rgb(2, 22, 25) 0%,rgb(112, 188, 19) 100%)',
          },
        },
      }}
    >
      <ListItemText
        primary={
          <Typography variant="h6" sx={{ color: isSelectedItem ? iconSelectedColor : textColor }}>
            {item.title}
          </Typography>
        }
      />
      {item.chip && (
        <Chip
          color={item.chip.color}
          variant={item.chip.variant}
          size={item.chip.size}
          label={item.chip.label}
          avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
          sx={{
            background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          }}
        />
      )}
    </ListItemButton>
  );
}

NavItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    target: PropTypes.string,
    disabled: PropTypes.bool,
    chip: PropTypes.shape({
      color: PropTypes.string,
      variant: PropTypes.string,
      size: PropTypes.string,
      label: PropTypes.string,
      avatar: PropTypes.node,
    }),
  }).isRequired,
};

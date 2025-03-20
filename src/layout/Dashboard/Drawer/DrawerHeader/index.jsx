import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

// Project imports
import DrawerHeaderStyled from './DrawerHeaderStyled';
import Logo from 'components/logo';
import useConfig from 'hooks/useConfig';
import { MenuOrientation } from 'config';

export default function DrawerHeader({ open }) {
  const theme = useTheme();
  const downLG = useMediaQuery(theme.breakpoints.down('lg'));
  const { menuOrientation } = useConfig();
  const isHorizontal = menuOrientation === MenuOrientation.HORIZONTAL && !downLG;

  return (
    <DrawerHeaderStyled
      theme={theme}
      open={open}
      sx={{
        minHeight: isHorizontal ? 'unset' : '70px',
        width: isHorizontal ? { xs: '100%', lg: '424px' } : 'inherit',
        paddingTop: isHorizontal ? { xs: '12px', lg: '0' } : '10px',
        paddingBottom: isHorizontal ? { xs: '20px', lg: '0' } : '10px',
        paddingLeft: isHorizontal ? { xs: '30px', lg: '0' } : open ? '30px' : 0
      }}
    >
      <Logo isIcon={!open} sx={{ width: open ? 'auto' : 40, height: 40 }} />
      {open && (
        <div style={{ marginLeft: '12px', lineHeight: 1.2 }}>
          <h2 style={{ color: '#fff', margin: 0, fontSize: '1.25rem' }}>URA</h2>
          <p style={{ color: '#fff', margin: 0, fontSize: '0.75rem' }}>Developing Uganda Together</p>
        </div>
      )}
    </DrawerHeaderStyled>
  );
}

DrawerHeader.propTypes = { open: PropTypes.bool };

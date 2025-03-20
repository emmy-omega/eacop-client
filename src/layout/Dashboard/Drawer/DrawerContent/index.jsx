import useMediaQuery from '@mui/material/useMediaQuery';


import NavUser from './NavUser';

import Navigation from './Navigation';
import SimpleBar from 'components/third-party/SimpleBar';
import { useGetMenuMaster } from 'api/menu';



export default function DrawerContent() {
  const { menuMaster } = useGetMenuMaster();


  return (
    <>
      <SimpleBar sx={{ '& .simplebar-content': { display: 'flex', flexDirection: 'column' } }}>
        <Navigation />

      </SimpleBar>
      <NavUser />
    </>
  );
}

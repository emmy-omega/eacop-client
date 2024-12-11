import { useLayoutEffect, useState } from 'react';

import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';

// project import
import NavItem from './NavItem';
import NavGroup from './NavGroup';
import menuItem from 'menu-items';
import { DashBoardMenu } from 'menu-items/dashboard';

import useConfig from 'hooks/useConfig';
import { HORIZONTAL_MAX_ITEM, MenuOrientation } from 'config';
import { useGetMenuMaster } from 'api/menu';
import useAuth from 'hooks/useAuth';
import { useKeycloak } from '@react-keycloak/web';

// ==============================|| DRAWER CONTENT - NAVIGATION ||============================== //

export default function Navigation() {
  const { menuOrientation } = useConfig();
  // const { menuLoading } = useGetMenu();
  // const { menuLoading } = {};
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;
  const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));

  const [selectedID, setSelectedID] = useState('');
  const [selectedItems, setSelectedItems] = useState('');
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [menuItems, setMenuItems] = useState({ items: [] });

  const { user } = useAuth();

  //i want remove fetching menu items from the api
  let dashboardMenu = DashBoardMenu();

  const { keycloak } = useKeycloak();

  // Function to filter menu items by user permissions
  const filterMenuByPermissions = (menuItems) => {
    // let isPermitted = keycloak.tokenParsed?.realm_access?.roles.includes('admin');
    // console.log('isPermitted',isPermitted);
     let permissions = user?.RolePermissions || [];
    return menuItems.reduce((filteredMenu, item) => {
      // Check if the item has a permission and if it's included in the user's permissions
      const hasPermission = !item.permission || permissions;

      // console.log('permission', item.permission)

      if (hasPermission) {
        const filteredItem = { ...item };

        // Recursively filter children if they exist
        if (item.children && item.children.length > 0) {
          filteredItem.children = filterMenuByPermissions(item.children, permissions);
        }

        // Only include items that either match permission or have visible children
        if (!item.children || filteredItem.children.length > 0) {
          filteredMenu.push(filteredItem);
        }
      }

      return filteredMenu;
    }, []);
  };

  // const filterMenuByPermissions = (menuItems) => {
  //   // Check if the user has the 'admin' role
  //   const isPermitted = keycloak.tokenParsed?.realm_access?.roles.includes('admin');
  
  //   return menuItems.reduce((filteredMenu, item) => {
  //     // Check if the item has a permission and if the user meets the criteria
  //     const hasPermission = item.permission === 'admin' ? isPermitted : false;
  
  //     if (hasPermission) {
  //       const filteredItem = { ...item };
  
  //       // Recursively filter children if they exist
  //       if (item.children && item.children.length > 0) {
  //         filteredItem.children = filterMenuByPermissions(item.children);
  //       }
  
  //       // Only include items that match permission or have visible children
  //       if (!item.children || filteredItem.children.length > 0) {
  //         filteredMenu.push(filteredItem);
  //       }
  //     }
  
  //     return filteredMenu;
  //   }, []);
  // }
  

  useLayoutEffect(() => {
    // const isFound = menuItem.items.some((element) => {
    //   if (element.id === 'group-dashboard') {
    //     return true;
    //   }
    //   return false;
    // });

    const items = filterMenuByPermissions(menuItem.items);

    setMenuItems({ items: [dashboardMenu, ...items] });

    // if (menuLoading) {
    //   menuItem.items.splice(0, 0, dashboardMenu);
    //   setMenuItems({ items: [...menuItem.items] });
    // } else if (!menuLoading && dashboardMenu?.id !== undefined && !isFound) {
    //   menuItem.items.splice(0, 1, dashboardMenu);
    //   setMenuItems({ items: [...menuItem.items] });
    // } else {
    //   setMenuItems({ items: [...menuItem.items] });
    // }
    // eslint-disable-next-line
  }, []);
  // }, [menuLoading]);

  const isHorizontal = menuOrientation === MenuOrientation.HORIZONTAL && !downLG;

  const lastItem = isHorizontal ? HORIZONTAL_MAX_ITEM : null;
  let lastItemIndex = menuItems.items.length - 1;
  let remItems = [];
  let lastItemId;

  //  first it checks menu item is more than giving HORIZONTAL_MAX_ITEM after that get lastItemid by giving horizontal max
  // item and it sets horizontal menu by giving horizontal max item lastly slice menuItem from array and set into remItems

  if (lastItem && lastItem < menuItems.items.length) {
    lastItemId = menuItems.items[lastItem - 1].id;
    lastItemIndex = lastItem - 1;
    remItems = menuItems.items.slice(lastItem - 1, menuItems.items.length).map((item) => ({
      title: item.title,
      elements: item.children,
      icon: item.icon,
      ...(item.url && {
        url: item.url
      })
    }));
  }

  const navGroups = menuItems.items.slice(0, lastItemIndex + 1).map((item, index) => {
    switch (item.type) {
      case 'group':
        if (item.url && item.id !== lastItemId) {
          return (
            <List key={item.id} {...(isHorizontal && { sx: { mt: 0.5 } })}>
              {!isHorizontal && index !== 0 && <Divider sx={{ my: 0.5 }} />}
              <NavItem item={item} level={1} isParents />
            </List>
          );
        }

        return (
          <NavGroup
            key={item.id}
            setSelectedID={setSelectedID}
            setSelectedItems={setSelectedItems}
            setSelectedLevel={setSelectedLevel}
            selectedLevel={selectedLevel}
            selectedID={selectedID}
            selectedItems={selectedItems}
            lastItem={lastItem}
            remItems={remItems}
            lastItemId={lastItemId}
            item={item}
          />
        );
      default:
        return (
          <Typography key={item.id} variant="h6" color="error" align="center">
            Fix - Navigation Group
          </Typography>
        );
    }
  });

  return (
    <Box
      sx={{
        pt: drawerOpen ? (isHorizontal ? 0 : 2) : 0,
        ...(!isHorizontal && { '& > ul:first-of-type': { mt: 0 } }),
        display: isHorizontal ? { xs: 'block', lg: 'flex' } : 'block'
      }}
    >
      {navGroups}
    </Box>
  );
}

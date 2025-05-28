// src/layout/Navigation.jsx
import React, { useLayoutEffect, useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';

import NavItem from './NavItem';
import NavGroup from './NavGroup';
import menuItem from 'menu-items';
import { DashBoardMenu } from 'menu-items/dashboard';

import useConfig from 'hooks/useConfig';
import { HORIZONTAL_MAX_ITEM, MenuOrientation } from 'config';
import { useGetMenuMaster } from 'api/menu';
import useAuth from 'hooks/useAuth';

export default function Navigation() {
  const { menuOrientation } = useConfig();
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;
  const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));

  const [selectedID, setSelectedID] = useState('');
  const [selectedItems, setSelectedItems] = useState('');
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [menuItems, setMenuItems] = useState({ items: [] });

  const { user, isLoggedIn } = useAuth();

  // If not logged in or no user, render nothing (or show a placeholder)
  if (!isLoggedIn || !user) {
    return null;
  }

  // Base dashboard menu
  const dashboardMenu = DashBoardMenu();

  // Filter by the user's roles
  const filterMenuByPermissions = (items) => {
    return items
      .map((item) => {
        const userRoles = user.roles || [];
        const normalized = userRoles.map((r) => r.toLowerCase());
        const permissions = item.permission || [];

        const hasPermission =
          permissions.length === 0 ||
          permissions.some((perm) => normalized.includes(perm.toLowerCase()));

        const children = item.children
          ? filterMenuByPermissions(item.children)
          : [];

        if (hasPermission || children.length > 0) {
          return { ...item, children };
        }
        return null;
      })
      .filter(Boolean);
  };

  useLayoutEffect(() => {
    const filtered = filterMenuByPermissions(menuItem.items);
    setMenuItems({ items: [dashboardMenu, ...filtered] });
  }, [user]);

  const isHorizontal =
    menuOrientation === MenuOrientation.HORIZONTAL && !downLG;

  // Handle overflow for horizontal menus
  const lastItemCount = isHorizontal ? HORIZONTAL_MAX_ITEM : null;
  let lastIndex = menuItems.items.length - 1;
  let remItems = [];
  let lastItemId;

  if (lastItemCount && lastItemCount < menuItems.items.length) {
    lastItemId = menuItems.items[lastItemCount - 1].id;
    lastIndex = lastItemCount - 1;
    remItems = menuItems.items
      .slice(lastItemCount - 1)
      .map((item) => ({
        title: item.title,
        elements: item.children,
        icon: item.icon,
        ...(item.url && { url: item.url })
      }));
  }

  const navGroups = menuItems.items
    .slice(0, lastIndex + 1)
    .map((item, index) => {
      if (item.type === 'group') {
        // Single-item NavItem
        if (item.url && item.id !== lastItemId) {
          return (
            <List key={item.id} {...(isHorizontal && { sx: { mt: 0.5 } })}>
              {!isHorizontal && index !== 0 && <Divider sx={{ my: 0.5 }} />}
              <NavItem item={item} level={1} isParents />
            </List>
          );
        }
        // NavGroup
        return (
          <NavGroup
            key={item.id}
            item={item}
            selectedID={selectedID}
            selectedItems={selectedItems}
            selectedLevel={selectedLevel}
            setSelectedID={setSelectedID}
            setSelectedItems={setSelectedItems}
            setSelectedLevel={setSelectedLevel}
            lastItem={lastItemCount}
            remItems={remItems}
            lastItemId={lastItemId}
          />
        );
      }
      return (
        <Typography key={item.id} variant="h6" color="error" align="center">
          Fix – Navigation Group
        </Typography>
      );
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

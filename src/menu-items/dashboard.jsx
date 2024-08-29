// third-party
import { FormattedMessage } from 'react-intl';

// project import

// assets
import DashboardOutlined from '@ant-design/icons/DashboardOutlined';
import GoldOutlined from '@ant-design/icons/GoldOutlined';
import LoadingOutlined from '@ant-design/icons/LoadingOutlined';

const icons = { dashboard: DashboardOutlined, components: GoldOutlined, loading: LoadingOutlined };

const dashboardMenu = {
  id: 'group-dashboard-loading',
  title: <FormattedMessage id="dashboard" />,
  type: 'group',
  icon: icons.dashboard,
  url: '/',
  breadcrumbs: false,
  // children: [
  //   {
  //     id: 'dashboard1',
  //     title: <FormattedMessage id="dashboard" />,
  //     type: 'collapse',
  //     icon: icons.loading,
  //     children: [
  //       {
  //         id: 'default1',
  //         title: 'loading',
  //         type: 'item',
  //         url: '/dashboard/default',
  //         breadcrumbs: false
  //       },
  //       {
  //         id: 'analytics1',
  //         title: 'loading',
  //         type: 'item',
  //         url: '/dashboard/analytics',
  //         breadcrumbs: false
  //       }
  //     ]
  //   }
  // ]
};

// ==============================|| MENU ITEMS - API ||============================== //

export function DashBoardMenu() {
  return dashboardMenu;
}

// assets
import {
  RocketLaunch as RocketLaunchIcon,
  BarChart as ReportsIcon,
  Settings as ConfigurationsIcon,
  PersonAdd as RegisterUserIcon,
  People as UsersListIcon,
  Security as RolesIcon,
  Gavel as GavelIcon,
  GraphicEqSharp as AuctionReportIcon,
  BarChartRounded as DisposalReportIcon,
  Scale as AssetsIcon
} from '@mui/icons-material';

// type

// icons
const icons = {
  RocketLaunchIcon,
  ReportsIcon,
  ConfigurationsIcon,
  RegisterUserIcon,
  GavelIcon,
  UsersListIcon,
  RolesIcon,
  AuctionReportIcon,
  DisposalReportIcon,
  AssetsIcon
};

// ==============================|| MENU ITEMS - PAGES ||============================== //

const pages = {
  id: 'group-pages',
  type: 'group',
  children: [
    {
      id: 'assets-management',
      title: 'Asset Management',
      type: 'collapse',
      icon: icons.AssetsIcon,
      children: [
        {
          id: 'assets-record',
          title: 'Create Asset Record',
          type: 'item',
          url: '/assets-management/assets-record',
          icon: icons.RocketLaunchIcon,
        },
        {
          id: 'assets-review',
          title: 'Review Assets',
          type: 'item',
          url: '/integrity-risk-profile/assets-review',
          permission: 'ViewIntegrityRiskReports',
          icon: icons.GavelIcon,
        }
      ],
    },
    {
      id: 'integrity_risk_profile',
      title: 'Auction Plan',
      type: 'collapse',
      icon: icons.RocketLaunchIcon,
      children: [
        {
          id: 'identify_integrity_risks',
          title: 'Create Auction Plan',
          type: 'item',
          url: '/integrity-risk-profile/auction-plan-form',
          icon: icons.RocketLaunchIcon,
        },
        {
          id: 'auction-lot-form',
          title: 'Create Auction Lot',
          type: 'item',
          url: '/integrity-risk-profile/auction-lot-form',
          permission: 'ViewIntegrityRiskReports',
          icon: icons.GavelIcon,
        },
        {
          id: 'integrity_risks_report',
          title: 'Bulk Upload',
          type: 'item',
          url: '/integrity-risk-profile/bulk-upload-form',
          permission: 'ViewIntegrityRiskReports',
          icon: icons.ReportsIcon,
        },
        // {
        //   id: 'integrity_risks_report',
        //   title: 'Reports',
        //   type: 'item',
        //   url: '/integrity-risk-profile/integrity-risks-dashboard',
        //   permission: 'ViewIntegrityRiskReports',
        //   icon: icons.ReportsIcon,
        // },
        {
          id: 'integrity_risks_config',
          title: 'Configurations',
          type: 'item',
          url: '/integrity-risk-profile/integrity_risk_configuration',
          permission: 'SetIntegrityRiskSubmissionDeadlines',
          icon: icons.ConfigurationsIcon,
        },
      ],
    },
    {
      id: 'usermgt',
      title: 'User Management',
      type: 'collapse',
      icon: icons.UsersListIcon,
      permission: 'UserManagement',
      path: '/usermgt',
      children: [
        {
          id: 'register_user',
          title: 'Assign User',
          type: 'item',
          url: '/usermgt/register_user',
          icon: icons.RegisterUserIcon,
        },
        {
          id: 'user_list',
          title: 'Users ',
          type: 'item',
          url: '/usermgt/users_list',
          icon: icons.UsersListIcon,
        },
        {
          id: 'roles',
          title: 'Manage Users',
          type: 'item',
          url: '/usermgt/roles',
          icon: icons.RolesIcon,
        },
      ],
    },
    {
      id: 'reports',
      title: 'Reports',
      type: 'collapse',
      icon: icons.ReportsIcon,
      permission: 'UserManagement',
      path: '/reports',
      children: [
        {
          id: 'auction_report',
          title: 'Auction Report',
          type: 'item',
          url: '/reports/auction_report',
          icon: icons.AuctionReportIcon,
        },
        {
          id: 'disposal_report',
          title: 'Disposal Report',
          type: 'item',
          url: '/reports/disposal_report',
          icon: icons.DisposalReportIcon,
        }
      ]
    }
  ]
};

export default pages;

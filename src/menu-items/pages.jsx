// assets
import {
  Inventory as AssetsIcon,
  UploadFile as BulkUploadIcon,
  Gavel as AuctionIcon,
  History as PastAuctionsIcon,
  PlaylistAdd as CreateAuctionPlanIcon,
  ViewList as ViewAuctionPlansIcon,
  PersonAdd as AssignRoleIcon,
  Group as UsersIcon,
  Shield as RolesIcon,
  InsertChart as ReportsIcon,
  BarChart as AuctionReportIcon,
  PieChart as DisposalReportIcon,
  Security as SecurityIcon
} from '@mui/icons-material';

// type

// icons
const icons = {
  AssetsIcon,
  BulkUploadIcon,
  AuctionIcon,
  PastAuctionsIcon,
  CreateAuctionPlanIcon,
  ViewAuctionPlansIcon,
  AssignRoleIcon,
  UsersIcon,
  RolesIcon,
  ReportsIcon,
  AuctionReportIcon,
  DisposalReportIcon,
  SecurityIcon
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
      permission: 'admin',
      children: [
        {
          id: 'assets-list',
          title: 'Assets',
          type: 'item',
          url: '/assets-management/assets-list',
          icon: icons.AssetsIcon
        },
        // {
        //   id: 'integrity_risks_report',
        //   title: 'Bulk Upload',
        //   type: 'item',
        //   url: '/assets-management/bulk-upload-form',
        //   icon: icons.ReportsIcon
        // }
      ]
    },
    {
      id: 'auction-management',
      title: 'Auction Management',
      type: 'collapse',
      icon: icons.AuctionIcon,
      children: [
        {
          id: 'running-auction',
          title: 'Running Auction Plan',
          type: 'item',
          url: '/auction-management/running-auction-plan',
          icon: icons.AuctionIcon
        },
        {
          id: 'past-auctions',
          title: 'Past Auctions',
          type: 'item',
          url: '/auction-management/past-auctions',
          icon: icons.PastAuctionsIcon
        },
        // {
        //   id: 'auction-plan-form',
        //   title: 'Create Auction Plan',
        //   type: 'item',
        //   url: '/auction-management/auction-plan-form',
        //   icon: icons.RocketLaunchIcon
        // },
        // {
        //   id: 'auction-lot-form',
        //   title: 'Create Auction Lot',
        //   type: 'item',
        //   url: '/auction-management/auction-lot-form',
        //   icon: icons.GavelIcon
        // },
        // {
        //   id: 'view-auction-plan',
        //   title: 'View Auction Plans',
        //   type: 'item',
        //   url: '/auction-management/auction-plans',
        //   icon: icons.GavelIcon
        // }
      ]
    },
    {
      id: 'usermgt',
      title: 'User Management',
      type: 'collapse',
      icon: icons.UsersListIcon,
      permission: 'auction-admin',
      path: '/usermgt',
      children: [
        // {
        //   id: 'assign-role',
        //   title: 'Assign Role',
        //   type: 'item',
        //   url: '/usermgt/assign-role',
        //   icon: icons.RegisterUserIcon
        // },
        {
          id: 'user_list',
          title: 'Users',
          type: 'item',
          url: '/usermgt/users_list',
          icon: icons.UsersListIcon,
          permission: 'user-management'
        },
        // {
        //   id: 'roles',
        //   title: 'Manage Users',
        //   type: 'item',
        //   url: '/usermgt/roles',
        //   icon: icons.RolesIcon
        // }
      ]
    },
    {
      id: 'reports',
      title: 'Reports',
      type: 'collapse',
      icon: icons.ReportsIcon,
      path: '/reports',
      children: [
        {
          id: 'auction_report',
          title: 'Auction Report',
          type: 'item',
          url: '/reports/auction_report',
          icon: icons.AuctionReportIcon
        },
        {
          id: 'disposal_report',
          title: 'Disposal Report',
          type: 'item',
          url: '/reports/disposal_report',
          icon: icons.DisposalReportIcon
        }
      ]
    }
  ]
};

export default pages;

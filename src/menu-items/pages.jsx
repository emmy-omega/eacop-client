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
  Security as SecurityIcon,
  TransferWithinAStation as AssetHandoverIcon,
  CheckCircle as CheckCircleIcon,
  ThumbUp as ThumbUpIcon,
  FileUpload as FileUploadIcon,
  AssignmentTurnedIn as AssignmentTurnedInIcon,
  VerifiedUser as VerifiedUserIcon,
  Assignment as AssetIcon,
  Search as SearchIcon // New import to represent search functionality
} from '@mui/icons-material';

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
  SecurityIcon,
  AssetHandoverIcon,
  CheckCircleIcon,
  ThumbUpIcon,
  FileUploadIcon,
  AssignmentTurnedInIcon,
  VerifiedUserIcon,
  AssetIcon,
  SearchIcon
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
          id: 'erp-list',
          title: 'Search ERP Table',
          type: 'item',
          url: '/assets-management/search-erp',
          icon: icons.SearchIcon
        },
        // {
        //   id: 'assets-list',
        //   title: 'Asset Bulk Upload',
        //   type: 'item',
        //   url: '/assets-management/bulk-upload-form',
        //   icon: icons.BulkUploadIcon,
        //   permission: ['system_admin', 'handling_officer']
        // },
        {
          id: 'asset-records',
          title: 'Asset Records',
          type: 'item',
          url: '/assets-management/assets-list',
          icon: icons.AssetIcon,
          permission: ['system_admin', 'handling_officer']
        },
        {
          id: 'assets-approvals',
          title: 'Asset Approvals',
          type: 'item',
          url: '/assets-management/asset-aprovals',
          icon: icons.CheckCircleIcon,
          permission: ['system_admin', 'auction_manager']
        },
        {
          id: 'assets-handover',
          title: 'Initiate Handover',
          type: 'item',
          url: '/assets-management/asset-handover',
          permission: ['system_admin', 'handling_officer'],
          icon: icons.AssetHandoverIcon
        },
        {
          id: 'handover-review',
          title: 'Handover Reviews',
          type: 'item',
          url: '/assets-management/handover-review',
          icon: icons.AssignmentTurnedInIcon
        }
        // ,
        // {
        //   id: 'assets-dashboard',
        //   title: 'Asset Dashboard',
        //   type: 'item',
        //   url: '/assets-management/asset-dashboard',
        //   icon: icons.AssetIcon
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
          icon: icons.CreateAuctionPlanIcon
        }
        // {
        //   id: 'past-auctions',
        //   title: 'Past Auctions',
        //   type: 'item',
        //   url: '/auction-management/past-auctions',
        //   icon: icons.PastAuctionsIcon
        // }
        // {
        //   id: 'auction-dashboard',
        //   title: 'Auction Dashboard',
        //   type: 'item',
        //   url: '/auction-management/auction-dashboard',
        //   icon: icons.PastAuctionsIcon
        // }
      ]
    },
    {
      id: 'usermgt',
      title: 'User Management',
      type: 'collapse',
      icon: icons.UsersIcon,
      permission: ['system_admin'],
      path: '/usermgt',
      children: [
        {
          id: 'user_list',
          title: 'Users',
          type: 'item',
          url: '/usermgt/users_list',
          icon: icons.AssignRoleIcon,
          permission: ['system_admin']
        }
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
        // ,
        // {
        //   id: 'disposal_report',
        //   title: 'Assets Report',
        //   type: 'item',
        //   url: '/reports/assets_reports',
        //   icon: icons.DisposalReportIcon
        // },
        // {
        //   id: 'disposal_report',
        //   title: 'Handover Report',
        //   type: 'item',
        //   url: '/reports/handover_reports',
        //   icon: icons.DisposalReportIcon
        // },
        // {
        //   id: 'all_reports',
        //   title: 'All Reports',
        //   type: 'item',
        //   url: '/reports/all_reports',
        //   icon: icons.AuctionReportIcon
        // }
      ]
    }
  ]
};

export default pages;

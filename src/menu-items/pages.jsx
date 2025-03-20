import {
  Inventory as AddCircleOutlineIcon,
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
  Search as SearchIcon
} from '@mui/icons-material';
import SettingsIcon from '@mui/icons-material/Settings';

const icons = {
  AddCircleOutlineIcon,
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
      id: 'applications',
      title: 'Certificate Applications',
      type: 'collapse',
      icon: icons.AddCircleOutlineIcon,
      //permission: ['handling_officer', 'auction_manager'],
      children: [
        {
          id: 'new-application',
          title: 'New Application',
          type: 'item',
          url: '/applications/new-application',
          icon: icons.AssetIcon,
          // permission: ['handling_officer']
        },

        {
          id: 'trial-application',
          title: 'Non Resident Application',
          type: 'item',
          url: '/applications/trial-application',
          icon: icons.AssetIcon,
          // permission: ['handling_officer']
        },
        {
          id: 'lvl1-verification',
          title: 'L1 Verification',
          type: 'item',
          url: '/verifications/lvl1-verification',
          icon: icons.AssetIcon,
          // permission: ['handling_officer']
        },
        {
          id: 'eacop-verification',
          title: 'EACOP Verification',
          type: 'item',
          url: '/verifications/eacop-verification',
          icon: icons.AssetIcon,
          // permission: ['handling_officer']
        },
        {
          id: 'asset-records',
          title: 'Asset Records',
          type: 'item',
          url: '/assets-management/assets-list',
          icon: icons.AssetIcon,
          // permission: ['handling_officer']
        },

        {
          id: 'assets-approvals',
          title: 'New Application',
          type: 'item',
          url: '/assets-management/asset-aprovals',
          icon: icons.CheckCircleIcon,
          // permission: ['auction_manager']
        },
        {
          id: 'assets-handover',
          title: 'Initiate Handover',
          type: 'item',
          url: '/assets-management/asset-handover',
          icon: icons.AssetHandoverIcon,
          // permission: ['handling_officer']
        },
        {
          id: 'handover-review',
          title: 'Handover Reviews',
          type: 'item',
          url: '/assets-management/handover-review',
          icon: icons.AssignmentTurnedInIcon,
          // permission: ['auction_manager', 'handling_officer']
        }
      ]
    },
    {
      id: 'assets-management',
      title: 'Certificate Applications',
      type: 'collapse',
      icon: icons.AddCircleOutlineIcon,
      //permission: ['handling_officer', 'auction_manager'],
      children: [
        {
          id: 'asset-records',
          title: 'New Application',
          type: 'item',
          url: '/assets-management/assets-list',
          icon: icons.AssetIcon,
          // permission: ['handling_officer']
        },
        {
          id: 'erp-list',
          title: 'Search ERP Table',
          type: 'item',
          url: '/assets-management/search-erp',
          icon: icons.SearchIcon,
          // permission: ['handling_officer']
        },
        // {
        //   id: 'bulk-upload',
        //   title: 'Bulk Upload',
        //   type: 'item',
        //   url: '/assets-management/bulk-upload-form',
        //   icon: icons.AssetIcon,
        //   permission: ['handling_officer']
        // },
        {
          id: 'asset-records',
          title: 'Asset Records',
          type: 'item',
          url: '/assets-management/assets-list',
          icon: icons.AssetIcon,
          // permission: ['handling_officer']
        },

        {
          id: 'assets-approvals',
          title: 'New Application',
          type: 'item',
          url: '/assets-management/asset-aprovals',
          icon: icons.CheckCircleIcon,
          // permission: ['auction_manager']
        },
        {
          id: 'assets-handover',
          title: 'Initiate Handover',
          type: 'item',
          url: '/assets-management/asset-handover',
          icon: icons.AssetHandoverIcon,
          // permission: ['handling_officer']
        },
        {
          id: 'handover-review',
          title: 'Handover Reviews',
          type: 'item',
          url: '/assets-management/handover-review',
          icon: icons.AssignmentTurnedInIcon,
          // permission: ['auction_manager', 'handling_officer']
        }
      ]
    },
    {
      id: 'auction-management',
      title: 'Auction Management',
      type: 'collapse',
      icon: icons.AuctionIcon,
      //permission: ['handling_officer', 'auction_manager'],
      children: [
        {
          id: 'running-auction',
          title: 'Auction Plan',
          type: 'item',
          url: '/auction-management/running-auction-plan',
          icon: icons.CreateAuctionPlanIcon,
          //  permission: ['auction_manager', 'handling_officer']
        }
      ]
    },
    {
      id: 'usermgt',
      title: 'User Management',
      type: 'collapse',
      icon: icons.UsersIcon,
      // permission: ['system_admin'],
      path: '/usermgt',
      children: [
        {
          id: 'user_list',
          title: 'Users',
          type: 'item',
          url: '/usermgt/users_list',
          icon: icons.AssignRoleIcon,
          // permission: ['system_admin']
        }
        // ,
        // {
        //   id: 'auction_config',
        //   title: 'Configurations',
        //   type: 'item',
        //   url: '/usermgt/auction_configs',
        //   icon: SettingsIcon,
        //   permission: ['system_admin']
        // }
      ]
    },
    {
      id: 'reports',
      title: 'Reports',
      type: 'collapse',
      icon: icons.ReportsIcon,
      path: '/reports',
      // permission: ['auction_manager', 'handling_officer', 'system_admin'],
      children: [
        // {
        //   id: 'auction_report',
        //   title: 'Auction Report',
        //   type: 'item',
        //   url: '/reports/auction_report',
        //   icon: icons.AuctionReportIcon,
        //   permission: ['auction_manager', 'handling_officer', 'system_admin']
        // },
        // {
        //   id: 'disposal_report',
        //   title: 'Disposal Report',
        //   type: 'item',
        //   url: '/reports/disposal_report',
        //   icon: icons.DisposalReportIcon,
        //   permission: ['auction_manager', 'handling_officer', 'system_admin']
        // },
        {
          id: 'assets_report',
          title: 'Assets Report',
          type: 'item',
          url: '/reports/assets_reports',
          icon: icons.AssetIcon,
          // permission: ['auction_manager', 'handling_officer', 'system_admin']
        },
        {
          id: 'handover_reports',
          title: 'Auction Report',
          type: 'item',
          url: '/reports/handover_reports',
          icon: icons.AssetHandoverIcon,
          // permission: ['auction_manager', 'handling_officer', 'system_admin']
        },
        {
          id: 'client_reports',
          title: 'Detailed Disposal Report',
          type: 'item',
          url: '/reports/client_reports',
          icon: icons.VerifiedUserIcon,
          //permission: ['auction_manager', 'handling_officer', 'system_admin']
        },
        {
          id: 'bidder_reports',
          title: 'Bidder Report',
          type: 'item',
          url: '/reports/bidder_reports',
          icon: icons.ThumbUpIcon,
          // permission: ['auction_manager', 'handling_officer', 'system_admin']
        }
      ]
    }
  ]
};

export default pages;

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

// Consolidate icons in an object for easier reference.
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
      title: 'Dashboard',
      type: 'collapse',
      // Use something that represents "dashboard" or "overview":
      icon: icons.ReportsIcon,
      children: [
        {
          id: 'new-application',
          title: 'New Application',
          type: 'item',
          url: '/applications/new-application',
          // A plus or “add” style icon:
          icon: icons.AddCircleOutlineIcon
        },
        {
          id: 'trial-application',
          title: 'Non Resident Application',
          type: 'item',
          url: '/applications/trial-application',
          // Could use an upload or form-related icon:
          icon: icons.FileUploadIcon
        },
        {
          id: 'lvl1-verification',
          title: 'L1 Verification',
          type: 'item',
          url: '/verifications/lvl1-verification',
          // A check to signify “verify”:
          icon: icons.CheckCircleIcon
        },
        {
          id: 'eacop-verification',
          title: 'EACOP Verification',
          type: 'item',
          url: '/verifications/eacop-verification',
          // Another verification-related icon:
          icon: icons.VerifiedUserIcon
        },
        {
          id: 'asset-records',
          title: 'All Applications',
          type: 'item',
          url: '/assets-management/assets-list',
          // A “list” style icon to indicate viewing many items:
          icon: icons.ViewAuctionPlansIcon
        },
        {
          id: 'assets-approvals',
          title: 'User Profile',
          type: 'item',
          url: '/assets-management/asset-aprovals',
          // Something signifying a single user or profile:
          icon: icons.UsersIcon
        }
      ]
    }
  ]
};

export default pages;

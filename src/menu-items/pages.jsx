// third-party
import { FormattedMessage } from 'react-intl';

// assets
import DollarOutlined from '@ant-design/icons/DollarOutlined';
import LoginOutlined from '@ant-design/icons/LoginOutlined';
import PhoneOutlined from '@ant-design/icons/PhoneOutlined';
import RocketOutlined from '@ant-design/icons/RocketOutlined';

// type

// icons
const icons = { DollarOutlined, LoginOutlined, PhoneOutlined, RocketOutlined };

// ==============================|| MENU ITEMS - PAGES ||============================== //

const pages = {
  id: 'group-pages',
  // title: <FormattedMessage id="pages" />,
  type: 'group',
  children: [
    {
      id: 'conflict_of_intereset',
      title: <FormattedMessage id="Conflict Of Interest" />,
      type: 'collapse',
      icon: icons.LoginOutlined,
      children: [
        {
          id: 'create_coi_activity',
          title: <FormattedMessage id="Create COI Activity" />,
          type: 'item',
          url: '/conflict-of-interest/create-activity'
        },
        {
          id: 'coi_activities',
          title: <FormattedMessage id="COI Activities" />,
          type: 'item',
          url: '/conflict-of-interest/activities'
        },
        {
          id: 'coi_activity_details',
          title: <FormattedMessage id="COI Activity Details" />,
          type: 'item',
          url: '/conflict-of-interest/activity-details'
        },
        {
          id: 'coi_declarant_details',
          title: <FormattedMessage id="Conflict Of Interest Declarant's Details" />,
          type: 'item',
          url: '/conflict-of-interest/declarant-details/1',
          target: true
        },
        {
          id: 'coi_declarations',
          title: <FormattedMessage id="COI Declarations" />,
          type: 'item',
          url: '/conflict-of-interest/declarations'
        },
        {
          id: 'declare-conflict-of-interest',
          title: <FormattedMessage id="Declare Conflict Of Interest" />,
          type: 'item',
          url: '/conflict-of-interest/declare-conflict-of-interest',
          target: true
        },
        {
          id: 'edit_coi_activity',
          title: <FormattedMessage id="Edit COI Activity" />,
          type: 'item',
          url: '/conflict-of-interest/edit-coi-activity'
        }
      ]
    },
    {
      id: 'integrity_risk_profile',
      title: <FormattedMessage id="Integrity Risk Profile" />,
      type: 'collapse',
      icon: icons.RocketOutlined,
      children: [
        {
          id: 'identify_integrity_risks',
          title: <FormattedMessage id="Identify Integrity Risks" />,
          type: 'item',
          url: '/integrity-risk-profile/identify-integrity-risk'
        },
        {
          id: 'integrity_risks',
          title: <FormattedMessage id="Integrity Risks" />,
          type: 'item',
          url: '/integrity-risk-profile/integrity-risks'
        },
        {
          id: 'integrity_details_page',
          title: <FormattedMessage id="Integrity Risks Details" />,
          type: 'item',
          url: '/integrity-risk-profile/integrity-risks/0'
        },
        {
          id: 'integrity_risk_profile_details_page',
          title: <FormattedMessage id="Integrity Risks Profile Items Details" />,
          type: 'item',
          url: '/integrity-risk-profile/integrity_risk_profile_items_details_page/0'
        }
      ]
    }
    // {
    //   id: 'maintenance',
    //   title: <FormattedMessage id="maintenance" />,
    //   type: 'collapse',
    //   icon: icons.RocketOutlined,
    //   isDropdown: true,
    //   children: [
    //     {
    //       id: 'error-404',
    //       title: <FormattedMessage id="error-404" />,
    //       type: 'item',
    //       url: '/maintenance/404',
    //       target: true
    //     },
    //     {
    //       id: 'error-500',
    //       title: <FormattedMessage id="error-500" />,
    //       type: 'item',
    //       url: '/maintenance/500',
    //       target: true
    //     },
    //     {
    //       id: 'coming-soon',
    //       title: <FormattedMessage id="coming-soon" />,
    //       type: 'item',
    //       url: '/maintenance/coming-soon',
    //       target: true
    //     },
    //     {
    //       id: 'under-construction',
    //       title: <FormattedMessage id="under-construction" />,
    //       type: 'item',
    //       url: '/maintenance/under-construction',
    //       target: true
    //     }
    //   ]
    // },
    // {
    //   id: 'contact-us',
    //   title: <FormattedMessage id="contact-us" />,
    //   type: 'item',
    //   url: '/contact-us',
    //   icon: icons.PhoneOutlined,
    //   target: true
    // },
    // {
    //   id: 'pricing',
    //   title: <FormattedMessage id="pricing" />,
    //   type: 'item',
    //   url: '/pricing',
    //   icon: icons.DollarOutlined
    // }
  ]
};

export default pages;

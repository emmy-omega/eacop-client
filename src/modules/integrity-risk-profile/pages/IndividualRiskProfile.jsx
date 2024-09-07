import React, { useState, useEffect } from 'react';
import StaffProfileDetails from '../sections/widgets/StaffProfileDetails';
import StaffProfilingForm from '../sections/forms/StaffProfilingForm';
import { Button, Chip, Tab, Tabs } from '@mui/material';
import { Box } from '@mui/material';

import RedditOutlined from '@ant-design/icons/RedditOutlined';
import { NavLink } from 'react-router-dom';
import MainCard from 'components/MainCard';
import MyIntegrityRiskSubmissions from './MyIntegrityRiskSubmissions';
import TeamIntegrityRiskSubmissions from './TeamIntegrityRiskSubmissions';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
import useAuth from 'hooks/useAuth';

function IndividualRiskProfile() {
  const [isProfileCreated, setIsProfileCreated] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [profile, setUserProfile] = useState({});
  const [userProfileId, setUserProfileId] = useState('');
  const { user } = useAuth();

  const [mySubmissions, setMySubmissions] = useState(false);
  const [myteamsSubmissions, setMyTeamsSubmissions] = useState(false);

  useEffect(() => {
    if (user) {
      IntegrityRiskProfileApis.fetchUserProfile(user.email).then((profile) => {
        setUserProfile(profile?.[0]);
        setUserProfileId(profile?.[0]?.['integrityRiskProfileId']);
      });
    }
  }, []);

  const groups = [
    {
      status: 'My Team Submissions',
      data: myteamsSubmissions,
      columns: []
    },
    {
      status: 'My Submission',
      data: mySubmissions,
      columns: []
    }
  ];

  //useEffect that checks if the user profile is already created on initial load
  function CustomTabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
      <div role="tabpanel" hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
      </div>
    );
  }
  const handleShowStaffProfileDetails = () => {
    alert('Profile has been created');
    setIsProfileCreated(true);
  };
  return (
    <>
      {JSON.stringify(profile)}
      {JSON.str}
      {/* staff profile form here  */}
      {/* hide this form after successful submission  */}
      {userProfileId ? (
        <div>
          {/* staff profile details component  */}
          {/* component only shows when the staff profile form has been successfully submitted  */}
          {/* Two tabs: My Risk Profile and My Team Risk Profile */}
          <StaffProfileDetails />
          <br />
          <div>
            <MainCard content={false}>
              <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>
                <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  {groups.map((item, index) => (
                    <Tab
                      key={index}
                      label={item.status}
                      value={index}
                      icon={<Chip label={item.data?.length || '0'} color={'primary'} variant="dark" size="small" />}
                      iconPosition="end"
                    />
                  ))}
                </Tabs>
              </Box>
              {activeTab === 0 && (
                <CustomTabPanel>
                  <TeamIntegrityRiskSubmissions></TeamIntegrityRiskSubmissions>
                </CustomTabPanel>
              )}
              {activeTab === 1 && (
                <CustomTabPanel>
                  <MyIntegrityRiskSubmissions></MyIntegrityRiskSubmissions>
                </CustomTabPanel>
              )}
            </MainCard>
          </div>
        </div>
      ) : (
        <div>
          Create Profile:{' '}
          <Button
            onClick={() => {
              handleShowStaffProfileDetails();
            }}
          >
            Click to create Profile
          </Button>{' '}
          <StaffProfilingForm />
        </div>
      )}
    </>
  );
}

export default IndividualRiskProfile;

import React, { useState, useEffect } from 'react';
import StaffProfileDetails from '../sections/widgets/StaffProfileDetails';
import StaffProfilingForm from '../sections/forms/StaffProfilingForm';
import { Chip, Tab, Tabs } from '@mui/material';
import { Box } from '@mui/material';

import MainCard from 'components/MainCard';
import MyIntegrityRiskSubmissions from './MyIntegrityRiskSubmissions';
import TeamIntegrityRiskSubmissions from './TeamIntegrityRiskSubmissions';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
import useAuth from 'hooks/useAuth';

function IndividualRiskProfile() {
  const [activeTab, setActiveTab] = useState(1);
  const [profile, setUserProfile] = useState({});
  const [userProfileId, setUserProfileId] = useState('');
  const { user } = useAuth();

  const [mySubmissionsCount, setMySubmissionsCount] = useState(false);
  const [myteamsSubmissionsCount, setMyTeamsSubmissionsCount] = useState(false);
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        if (user) {
          IntegrityRiskProfileApis.fetchUserProfile(user.email).then((profile) => {
            setUserProfile(profile?.[0]);
            setUserProfileId(profile?.[0]?.['integrityRiskProfileId']);
            window.localStorage.setItem('integrityRiskProfileId', profile?.[0]?.['integrityRiskProfileId']);
          });
        }
      } catch (error) {
        if (error.name === 'AbortError') {
        } else {
          console.error(error);
        }
      } finally {
        // setLoading(false);
      }
    };
    fetchData();

    return () => {
      controller.abort(); // Clean up on unmount or when dependencies change
    };
  }, []);
  console.log('oppppppppp', openModal);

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
  };
  return (
    <>
      {/* staff profile form here  */}
      {/* hide this form after successful submission  */}
      {userProfileId ? (
        <div>
          {/* staff profile details component  */}
          {/* component only shows when the staff profile form has been successfully submitted  */}
          {/* Two tabs: My Risk Profile and My Team Risk Profile */}
          <StaffProfileDetails profile={profile} open={openModal} setOpenModal={setOpenModal} />
          <br />
          <div>
            <MainCard content={false}>
              <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>
                <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Tab
                    key={1}
                    label={' My Submissions'}
                    value={1}
                    icon={<Chip label={mySubmissionsCount} color={'primary'} variant="dark" size="small" />}
                    iconPosition="end"
                  />
                  <Tab
                    key={0}
                    label={' My Teams Submissions'}
                    value={0}
                    icon={<Chip label={myteamsSubmissionsCount} color={'primary'} variant="dark" size="small" />}
                    iconPosition="end"
                  />
                </Tabs>
              </Box>
              {activeTab === 0 && (
                <CustomTabPanel>
                  <TeamIntegrityRiskSubmissions
                    profile={profile}
                    setMyTeamsSubmissionsCount={setMyTeamsSubmissionsCount}
                  ></TeamIntegrityRiskSubmissions>
                </CustomTabPanel>
              )}
              {activeTab === 1 && (
                <CustomTabPanel>
                  <MyIntegrityRiskSubmissions
                    profile={profile}
                    setMySubmissionsCount={setMySubmissionsCount}
                    mySubmissionsCount={mySubmissionsCount}
                    setUserProfile={setUserProfile}
                  ></MyIntegrityRiskSubmissions>
                </CustomTabPanel>
              )}
            </MainCard>
          </div>
        </div>
      ) : (
        <div>
          <StaffProfilingForm />
        </div>
      )}
    </>
  );
}

export default IndividualRiskProfile;

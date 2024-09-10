import React, { useState, useEffect } from 'react';
import StaffProfileDetails from '../sections/widgets/StaffProfileDetails';
import StaffProfilingForm from '../sections/forms/StaffProfilingForm';
import { Chip, LinearProgress, Tab, Tabs } from '@mui/material';
import { Box } from '@mui/material';

import MainCard from 'components/MainCard';
import MyIntegrityRiskSubmissions from './MyIntegrityRiskSubmissions';
import TeamIntegrityRiskSubmissions from './TeamIntegrityRiskSubmissions';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
import useAuth from 'hooks/useAuth';

function IndividualRiskProfile() {
  const [activeTab, setActiveTab] = useState(1);
  const [profile, setUserProfile] = useState({});
  const [fetchingProfile, setFetchingProfile] = useState(false);
  const [teamRisks, setTeamRisks] = useState([]);
  const [userProfileId, setUserProfileId] = useState(null);
  const { user } = useAuth();

  const [mySubmissionsCount, setMySubmissionsCount] = useState(0);
  const [myteamsSubmissionsCount, setMyTeamsSubmissionsCount] = useState(0);
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    setFetchingProfile(true);
    const controller = new AbortController(); // Create an AbortController instance

    const fetchData = async () => {
      try {
        if (user.email) {
          const profile = await IntegrityRiskProfileApis.fetchUserProfile(controller.signal, user.email);
          let usersProfile = profile?.[0];
          let profileId = usersProfile?.['integrityRiskProfileId'];
          setUserProfile(usersProfile);
          setUserProfileId(profileId);
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Failed to fetch profile:', error);
        }
      } finally {
        setFetchingProfile(false); // Ensure fetching flag is reset
      }
    };
    fetchData();
    // Cleanup function: Abort fetch on component unmount or dependency change
    return () => {
      controller.abort();
    };
  }, [user.email]);

  useEffect(() => {
    if (profile?.submittedBy) {
      IntegrityRiskProfileApis.getTeamRisksList(profile?.submittedBy).then((result) => {
        setTeamRisks(result);
        setMyTeamsSubmissionsCount(result?.length || '0');
      });
    }
  }, [profile?.submittedBy]);

  //useEffect that checks if the user profile is already created on initial load
  function CustomTabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
      <div role="tabpanel" hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
      </div>
    );
  }
  return (
    <>
      {fetchingProfile && (
        <>
          <Box sx={{ position: 'fixed', top: 0, left: 0, zIndex: 2001, width: '100%' }}>
            <LinearProgress color="primary" />
          </Box>
        </>
      )}
      {!fetchingProfile && (
        <>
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
                        teamRisks={teamRisks}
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
      )}
      {/* staff profile form here  */}
      {/* hide this form after successful submission  */}
    </>
  );
}

export default IndividualRiskProfile;

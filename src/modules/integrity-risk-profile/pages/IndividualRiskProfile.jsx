import React, { useState, useEffect } from 'react';
import StaffProfileDetails from '../sections/widgets/StaffProfileDetails';
import StaffProfilingForm from '../sections/forms/StaffProfilingForm';
import { Alert, Chip, LinearProgress, Tab, Tabs } from '@mui/material';
import { Box } from '@mui/material';

import MainCard from 'components/MainCard';
import MyIntegrityRiskSubmissions from './MyIntegrityRiskSubmissions';
import IntegrityRiskProfileApis from '../api/IntegrityRiskProfileApis';
import useAuth from 'hooks/useAuth';

function IndividualRiskProfile() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(1);
  const [profile, setUserProfile] = useState({});
  const [fetchingProfile, setFetchingProfile] = useState(false);
  // const [teamRisks, setTeamRisks] = useState([]);
  const [userProfileId, setUserProfileId] = useState(null);
  const [mySubmissionsCount, setMySubmissionsCount] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const [submissionWindowDetails, setSubmissionWindowDetails] = useState(false);

  function hasNoSubordinates(rank) {
    // Define the list of valid strings
    const ranksWithNoSubordinates = ['Officer', 'Office Assistant', 'Office Admin', 'Fleet Assistant'];
    // Check if the input string is in the list
    return ranksWithNoSubordinates.includes(rank);
  }

  useEffect(() => {
    setFetchingProfile(true);
    const controller = new AbortController(); // Create an AbortController instance

    const fetchData = async () => {
      try {
        if (user.email) {
          const profile = await IntegrityRiskProfileApis.fetchUserProfile(controller.signal, user.email);
          let usersProfile = profile?.[0];
          if (usersProfile?.staffRank) {
            let hasSubordinates = !hasNoSubordinates(usersProfile?.staffRank);
            usersProfile.hasSubordinates = hasSubordinates;
            usersProfile.submissionName = hasSubordinates ? ' My Teams Submissions' : ' My Submissions';
          }
          let profileId = usersProfile?.['integrityRiskProfileId'];
          let windowStartDate = usersProfile?.['startDate'];
          let windowEndDate = usersProfile?.['deadLineDate'];
          setUserProfile(usersProfile);
          setUserProfileId(profileId);
          setStartTime(windowStartDate);
          setEndTime(windowEndDate);
          setFetchingProfile(false);
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Failed to fetch profile:', error);
        }
      } finally {
        // setFetchingProfile(false); // Ensure fetching flag is reset
      }
    };
    fetchData();
    return () => {
      controller.abort();
    };
  }, [user.email]);

  const getHumanReadableTimeDifference = (startTime, endTime) => {
    const currentTime = new Date();
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);

    // Check if the current time is within the date range (startDate <= currentTime <= endDate)
    const isWithinRange = currentTime >= startDate && currentTime <= endDate;

    // Check if the start time has passed (has the event started?)
    const hasStarted = currentTime >= startDate;

    // Check if the end time has passed (has the event ended?)
    const hasPassed = currentTime > endDate;

    // Format the start and end dates to a human-readable format (e.g., '01 Jan 2024')
    const humanReadableStart = startDate.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true // This enables the 12-hour format
    });

    const humanReadableEnd = endDate.toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true // This enables the 12-hour format
    });

    // Return the result object
    return {
      humanReadableStart,
      humanReadableEnd,
      isWithinRange,
      hasStarted,
      hasPassed,
      windowIsSet: humanReadableStart && humanReadableEnd
    };
  };

  useEffect(() => {
    const updateSubmissionWindowDetails = () => {
      if (startTime && endTime) {
        const details = getHumanReadableTimeDifference(startTime, endTime);

        // Only update the state if the details have actually changed
        setSubmissionWindowDetails((prevDetails) => {
          if (
            prevDetails?.humanReadableStart !== details.humanReadableStart ||
            prevDetails?.humanReadableEnd !== details.humanReadableEnd ||
            prevDetails?.isWithinRange !== details.isWithinRange ||
            prevDetails?.hasStarted !== details.hasStarted ||
            prevDetails?.hasPassed !== details.hasPassed
          ) {
            return details; // Update only if there is a change
          }
          return prevDetails; // Otherwise, return the previous state
        });
      }
    };
    // Initial call to display immediately
    updateSubmissionWindowDetails();

    // Update every 10 seconds
    const intervalId = setInterval(updateSubmissionWindowDetails, 10000);

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, [startTime, endTime]);

  // useEffect(() => {
  //   if (profile?.submittedBy) {
  //     IntegrityRiskProfileApis.getTeamRisksList(profile?.submittedBy).then((result) => {
  //       setTeamRisks(result);
  //       setMyTeamsSubmissionsCount(result?.length || '0');
  //     });
  //   }
  // }, [profile?.submittedBy]);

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
              <Alert
                color={!submissionWindowDetails?.windowIsSet && !profile.isSubmitted ? 'error' : 'info'}
                variant="filled"
                severity="info"
                sx={{ m: 2 }}
              >
                {submissionWindowDetails?.windowIsSet && (
                  <>
                    {'Submission Window is from '}
                    <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{submissionWindowDetails.humanReadableStart}</span> {' to '}
                    <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{submissionWindowDetails.humanReadableEnd}</span>{' '}
                  </>
                )}
                {!submissionWindowDetails?.windowIsSet && !profile.isSubmitted && (
                  <>Ooops, Contact End User Support for details about your window </>
                )}
                {!submissionWindowDetails?.windowIsSet && profile.isSubmitted && <> You already submitted your risks</>}
              </Alert>
              <br />
              <div>
                <MainCard content={false}>
                  <Box sx={{ p: 2.5, pb: 0, width: '100%' }}>
                    <Tabs value={activeTab} onChange={(e, value) => setActiveTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                      <Tab
                        key={1}
                        label={profile?.submissionName}
                        value={1}
                        icon={<Chip label={mySubmissionsCount} color={'primary'} variant="dark" size="small" />}
                        iconPosition="end"
                      />
                    </Tabs>
                  </Box>
                  {activeTab === 1 && (
                    <CustomTabPanel>
                      <MyIntegrityRiskSubmissions
                        submissionWindowDetails={submissionWindowDetails}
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

import React, { useState } from 'react';
import StaffProfileDetails from '../sections/widgets/StaffProfileDetails';
import StaffProfilingForm from '../sections/forms/StaffProfilingForm';
import DashboardCardWidget from 'pages/dashboard/DashboardCardWidget';
import { Button } from '@mui/material';
import { Stack, Box } from '@mui/material';

import Grid from '@mui/material/Grid';

import RedditOutlined from '@ant-design/icons/RedditOutlined';
import { NavLink } from 'react-router-dom';

function IndividualRiskProfile() {
  const [isProfileCreated, setIsProfileCreated] = useState(false);

  //useEffect that checks if the user profile is already created on initial load

  const handleShowStaffProfileDetails = () => {
    alert('Profile has been created');
    setIsProfileCreated(true);
  };
  return (
    <>
      {/* staff profile form here  */}
      {/* hide this form after successful submission  */}
      {isProfileCreated ? (
        <div>
          {/* staff profile details component  */}
          {/* component only shows when the staff profile form has been successfully submitted  */}
          {/* Two tabs: My Risk Profile and My Team Risk Profile */}
          <StaffProfileDetails />
          <br />
          <Stack direction="row" justifyContent="flex-end" spacing={2}>
            <Box sx={{ flexGrow: 1 }}>
              <NavLink className="no-decoration-link" style={{ textDecoration: 'none' }} to="/integrity-risk-profile/integrity-risks">
                <DashboardCardWidget primary="My Integrity Risks" secondary="" iconPrimary={RedditOutlined} color="primary.dark" />
              </NavLink>
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <NavLink className="no-decoration-link" style={{ textDecoration: 'none' }} to="/integrity-risk-profile/team-integrity-risks">
                <DashboardCardWidget primary="Team Integrity Risks" secondary="" iconPrimary={RedditOutlined} color="warning.dark" />
              </NavLink>
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <NavLink
                className="no-decoration-link"
                style={{ textDecoration: 'none' }}
                to="/integrity-risk-profile/integrity-risks-dashboard"
              >
                <DashboardCardWidget
                  primary="Integrity Risks Profile Summary"
                  secondary=""
                  iconPrimary={RedditOutlined}
                  color="secondary.dark"
                />
              </NavLink>
            </Box>
          </Stack>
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

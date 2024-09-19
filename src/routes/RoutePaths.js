const RoutePaths = {
  login: '/api/UserManagement/login',
  checkToken: '/api/HeathCheck',
  searchAdUser: 'api/UserManagement/get-ad-details/',
  createProfile: 'api/IntegrityRiskAssessment/create-risk-profile',
  createIntegrityRisk: 'api/IntegrityRiskAssessment/create-risk',
  updateRiskProfile: 'api/IntegrityRiskAssessment/update-risk-profile',
  fetchUserProfile: 'api/IntegrityRiskAssessment/list-risk-profiles',
  identifiedRisksList: 'api/IntegrityRiskAssessment/list-risks',
  teamRiskList: 'api/IntegrityRiskAssessment/list-detailed-risks',
  fetchMenuItemList: 'api/ConfigurationItem/get-items',
  deleteIntegrityRisk: 'api/IntegrityRiskAssessment/update-risk',
  getIntegrityRiskProfile: 'api/IntegrityRiskAssessment/get-risk-profile',
  updateIntegrityRisk: 'api/IntegrityRiskAssessment/update-risk',
  updateUserRiskProfile: 'api/IntegrityRiskAssessment/update-risk-profile',

  //user mgt routes
  getUsersList: '/api/UserManagement/get-users',
  getRolesList: '/api/RoleManagement/all-roles',
  createUser: '/api/UserManagement/create-user',
  updateUser: '/api/UserManagement/update-user',
  getUserByName: '/api/UserManagement/get-by-username/',
  getRoleClaims: '/api/RoleManagement/list-role-claims',
  addRoleClaims: '/api/RoleManagement/add-role-claims',
  deleteRole: '/api/RoleManagement/delete-role',
  allRoleClaims: '/api/RoleManagement/all-claims'
};

export default RoutePaths;

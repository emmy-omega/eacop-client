import axiosInstance from 'utils/axios';  // adjust to your actual axios import

// Fetch grouped users → returns Array< { id, firstName, lastName, email, username, enabled, … } >
export const fetchGroupedUsers = async () => {
    const { data: envelope } = await axiosInstance.get('/users/grouped');
    return Array.isArray(envelope.data) ? envelope.data : [];
};

// Fetch one user’s groups → returns Array<string> of group names
export const fetchUserGroups = async (username) => {
    if (!username) throw new Error('username is required');
    const { data: envelope } = await axiosInstance.get(
        `/users/groups/${encodeURIComponent(username)}`
    );
    const raw = Array.isArray(envelope.data) ? envelope.data : [];
    // each raw element is an object; return its `.name`
    return raw.map((g) => g.name);
};

// Fetch all available roles → returns Array<string>
export const fetchAvailableRoles = async () => {
    const { data: envelope } = await axiosInstance.get('/users/available-roles');
    const raw = Array.isArray(envelope.data) ? envelope.data : [];
    return raw.map((r) => r.name);
};

// Fetch all available groups → returns Array<string>
export const fetchAvailableGroups = async () => {
    const { data: envelope } = await axiosInstance.get('/users/available-groups');
    const raw = Array.isArray(envelope.data) ? envelope.data : [];
    return raw.map((g) => g.name);
};

// Actions
export const enableUser = async (username) => axiosInstance.post(`/users/${encodeURIComponent(username)}/enable`);
export const disableUser = async (username) => axiosInstance.post(`/users/${encodeURIComponent(username)}/disable`);
export const removeRole = async ({ username, role }) => axiosInstance.delete(`/users/${encodeURIComponent(username)}/roles/${encodeURIComponent(role)}`);
export const assignRole = async ({ username, role }) => axiosInstance.post(`/users/${encodeURIComponent(username)}/roles`, { role });
export const removeGroup = async ({ username, group }) => axiosInstance.delete(`/users/${encodeURIComponent(username)}/groups/${encodeURIComponent(group)}`);
export const assignGroup = async ({ username, group }) => axiosInstance.post(`/users/${encodeURIComponent(username)}/groups`, { group });

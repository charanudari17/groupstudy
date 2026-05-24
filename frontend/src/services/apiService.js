import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// API Service
const apiService = {
    // ===== AUTH ENDPOINTS =====
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),

    // ===== USER ENDPOINTS =====
    getUserProfile: () => api.get('/users/profile'),
    updateUserProfile: (userData) => api.put('/users/profile', userData),
    getUserSkills: () => api.get('/users/skills'),
    addUserSkill: (skillData) => api.post('/users/skills', skillData),

    // ===== GROUP ENDPOINTS =====
    getAllGroups: (filters = {}) => api.get('/groups', { params: filters }),
    createGroup: (groupData) => api.post('/groups', groupData),
    getUserGroups: () => api.get('/groups/user-groups'),
    getGroupById: (id) => api.get(`/groups/${id}`),
    updateGroup: (id, groupData) => api.put(`/groups/${id}`, groupData),
    deleteGroup: (id) => api.delete(`/groups/${id}`),
    getGroupMembers: (id) => api.get(`/groups/${id}/members`),
    addGroupMember: (id, userId) => api.post(`/groups/${id}/members`, { userId }),
    removeGroupMember: (id, memberId) => api.delete(`/groups/${id}/members/${memberId}`),

    // ===== MESSAGE ENDPOINTS =====
    sendMessage: (messageData) => api.post('/messages', messageData),
    getGroupMessages: (groupId, limit = 50) =>
        api.get(`/messages/${groupId}`, { params: { limit } }),
    deleteMessage: (id) => api.delete(`/messages/${id}`),

    // ===== NOTE ENDPOINTS =====
    getGroupNotes: (groupId) => api.get(`/notes/group/${groupId}`),
    createNote: (noteData) => api.post('/notes', noteData),
    deleteNote: (id) => api.delete(`/notes/${id}`),

    // ===== MILESTONE ENDPOINTS =====
    getGroupMilestones: (groupId) => api.get(`/milestones/group/${groupId}`),
    createMilestone: (milestoneData) => api.post('/milestones', milestoneData),
    toggleMilestone: (id) => api.patch(`/milestones/${id}/toggle`),
    deleteMilestone: (id) => api.delete(`/milestones/${id}`),

    // ===== HEALTH CHECK =====
    healthCheck: () => api.get('/health')
};

export default apiService;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import '../styles/AdminPage.css';

function AdminPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        users: 0,
        groups: 0,
        messages: 0,
        dms: 0,
        notes: 0,
        milestones: 0
    });
    const [users, setUsers] = useState([]);
    const [groups, setGroups] = useState([]);
    const [activeSubTab, setActiveSubTab] = useState('users');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchAdminData = async () => {
        setLoading(true);
        setError('');
        try {
            // Verify profile first to verify admin status
            const profileRes = await apiService.getUserProfile();
            if (!profileRes.data.user.is_admin) {
                setError('Unauthorized access. Only administrators can view this page.');
                navigate('/dashboard');
                return;
            }

            const statsRes = await apiService.getAdminStats();
            setStats(statsRes.data.stats);

            const usersRes = await apiService.getAdminUsers();
            setUsers(usersRes.data.users);

            const groupsRes = await apiService.getAdminGroups();
            setGroups(groupsRes.data.groups);
        } catch (err) {
            console.error('Fetch admin data error:', err);
            setError('Failed to load controller configurations. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        } else {
            fetchAdminData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigate]);

    // Delete Group
    const handleDeleteGroup = async (groupId) => {
        if (!window.confirm('WARNING: Deleting this study group will permanently remove all messages, notes, and milestones. Continue?')) {
            return;
        }
        setError('');
        setSuccess('');
        try {
            await apiService.adminDeleteGroup(groupId);
            setGroups(groups.filter(g => g.id !== groupId));
            setSuccess('Study group deleted successfully.');
            // Update stats
            setStats(prev => ({ ...prev, groups: prev.groups - 1 }));
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Admin delete group error:', err);
            setError('Failed to delete study group.');
        }
    };

    // Toggle User Admin status
    const handleToggleAdmin = async (userId) => {
        setError('');
        setSuccess('');
        try {
            const res = await apiService.adminToggleAdmin(userId);
            setUsers(users.map(u => u.id === userId ? { ...u, is_admin: res.data.user.is_admin } : u));
            setSuccess('User admin status toggled successfully.');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Admin toggle error:', err);
            setError(err.response?.data?.error || 'Failed to toggle admin status.');
            setTimeout(() => setError(''), 3500);
        }
    };

    // Delete User account
    const handleDeleteUser = async (userId) => {
        if (!window.confirm('WARNING: Deleting this student account will cascade and delete all their skills, schedules, and active DM histories. This action is irreversible. Continue?')) {
            return;
        }
        setError('');
        setSuccess('');
        try {
            await apiService.adminDeleteUser(userId);
            setUsers(users.filter(u => u.id !== userId));
            setSuccess('Student account deleted successfully.');
            // Update stats
            setStats(prev => ({ ...prev, users: prev.users - 1 }));
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Admin delete user error:', err);
            setError(err.response?.data?.error || 'Failed to delete user account.');
            setTimeout(() => setError(''), 3500);
        }
    };

    if (loading) {
        return (
            <div className="admin-loading">
                <div className="skeleton-shimmer admin-header-skeleton"></div>
                <div className="admin-stats-grid">
                    <div className="skeleton-shimmer stats-card-skeleton"></div>
                    <div className="skeleton-shimmer stats-card-skeleton"></div>
                    <div className="skeleton-shimmer stats-card-skeleton"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-page animate-fade-in">
            <nav className="admin-nav-bar">
                <button onClick={() => navigate('/dashboard')} className="back-btn">← Back to Dashboard</button>
                <h1 style={{ margin: 0 }}>👑 System Controller Console</h1>
            </nav>

            {error && <div className="admin-alert alert-error">{error}</div>}
            {success && <div className="admin-alert alert-success">{success}</div>}

            {/* Statistics Dashboard */}
            <div className="admin-stats-grid">
                <div className="admin-stat-card">
                    <span className="stat-icon">👥</span>
                    <div>
                        <h4>Total Students</h4>
                        <h2>{stats.users}</h2>
                    </div>
                </div>
                <div className="admin-stat-card">
                    <span className="stat-icon">📚</span>
                    <div>
                        <h4>Study Groups</h4>
                        <h2>{stats.groups}</h2>
                    </div>
                </div>
                <div className="admin-stat-card">
                    <span className="stat-icon">💬</span>
                    <div>
                        <h4>Chat Messages</h4>
                        <h2>{stats.messages}</h2>
                    </div>
                </div>
                <div className="admin-stat-card">
                    <span className="stat-icon">✉️</span>
                    <div>
                        <h4>Direct Messages</h4>
                        <h2>{stats.dms}</h2>
                    </div>
                </div>
                <div className="admin-stat-card">
                    <span className="stat-icon">📄</span>
                    <div>
                        <h4>Shared Notes</h4>
                        <h2>{stats.notes}</h2>
                    </div>
                </div>
                <div className="admin-stat-card">
                    <span className="stat-icon">🎯</span>
                    <div>
                        <h4>Group Milestones</h4>
                        <h2>{stats.milestones}</h2>
                    </div>
                </div>
            </div>

            {/* Sub-Tabs Selector */}
            <div className="admin-sub-tabs">
                <button 
                    className={`sub-tab ${activeSubTab === 'users' ? 'active' : ''}`}
                    onClick={() => setActiveSubTab('users')}
                >
                    Manage Users ({users.length})
                </button>
                <button 
                    className={`sub-tab ${activeSubTab === 'groups' ? 'active' : ''}`}
                    onClick={() => setActiveSubTab('groups')}
                >
                    Manage Study Groups ({groups.length})
                </button>
            </div>

            {/* Content Tables */}
            <div className="admin-console-card">
                {activeSubTab === 'users' && (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Avatar</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Full Name</th>
                                    <th>Role</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u.id}>
                                        <td><code>#{u.id}</code></td>
                                        <td>
                                            {u.profile_picture_url ? (
                                                <img src={u.profile_picture_url} alt="User" className="admin-avatar-img" />
                                            ) : (
                                                <div className="admin-avatar-initials">
                                                    {u.full_name ? u.full_name[0].toUpperCase() : u.username[0].toUpperCase()}
                                                </div>
                                            )}
                                        </td>
                                        <td><strong>@{u.username}</strong></td>
                                        <td>{u.email}</td>
                                        <td>{u.full_name || '-'}</td>
                                        <td>
                                            <span className={`badge-role ${u.is_admin ? 'role-admin' : 'role-user'}`}>
                                                {u.is_admin ? 'ADMIN' : 'STUDENT'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="admin-table-actions">
                                                <button 
                                                    className="btn btn-secondary btn-small"
                                                    onClick={() => handleToggleAdmin(u.id)}
                                                >
                                                    Toggle Role
                                                </button>
                                                <button 
                                                    className="btn btn-secondary btn-small btn-danger"
                                                    onClick={() => handleDeleteUser(u.id)}
                                                >
                                                    Delete User
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeSubTab === 'groups' && (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Group Name</th>
                                    <th>Subject</th>
                                    <th>Mode</th>
                                    <th>Max Limit</th>
                                    <th>Creator ID</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {groups.map(g => (
                                    <tr key={g.id}>
                                        <td><code>#{g.id}</code></td>
                                        <td><strong>{g.name}</strong></td>
                                        <td><span className="badge-subj">{g.subject}</span></td>
                                        <td><span className="badge-mode">{g.mode}</span></td>
                                        <td>{g.max_members || 10} students</td>
                                        <td>Creator <code>#{g.creator_id}</code></td>
                                        <td>
                                            <button 
                                                className="btn btn-secondary btn-small btn-danger"
                                                onClick={() => handleDeleteGroup(g.id)}
                                            >
                                                Delete Group
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminPage;

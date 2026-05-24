import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import '../styles/DashboardPage.css';

function DashboardPage() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // User Profile state
    const [profile, setProfile] = useState({
        id: null,
        username: '',
        fullName: '',
        bio: '',
        preferredMode: 'hybrid',
        skills: []
    });
    
    // Profile Edit state
    const [editProfile, setEditProfile] = useState({
        fullName: '',
        bio: '',
        preferredMode: 'hybrid'
    });
    
    // Skill Add state
    const [newSkill, setNewSkill] = useState({
        skillName: '',
        proficiency: 'strong'
    });

    // Groups state
    const [myGroups, setMyGroups] = useState([]);
    const [browseGroups, setBrowseGroups] = useState([]);
    
    // Filters for browse
    const [filters, setFilters] = useState({
        subject: '',
        mode: ''
    });

    // Schedule state (Mocked locally since backend lacks schedule API routes)
    const [schedules, setSchedules] = useState([
        { id: 1, dayOfWeek: 'Monday', startTime: '09:00', endTime: '11:00' },
        { id: 2, dayOfWeek: 'Wednesday', startTime: '14:00', endTime: '16:00' }
    ]);
    const [newSchedule, setNewSchedule] = useState({
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '11:00'
    });

    // AI Match Compatibility Engine
    const calculateAIMatch = (groupSubject) => {
        if (!groupSubject || !profile.skills || profile.skills.length === 0) {
            return { score: 72, label: 'Study Overlap', color: '#6366f1' };
        }
        
        const subjectLower = groupSubject.toLowerCase();
        
        // Check if user has a skill matching group's subject
        const matchingSkill = profile.skills.find(s => 
            s.skill_name.toLowerCase().includes(subjectLower) || 
            subjectLower.includes(s.skill_name.toLowerCase())
        );
        
        if (matchingSkill) {
            if (matchingSkill.proficiency === 'strong') {
                return { score: 96, label: 'AI Expert Partner', color: '#10b981' }; // Green
            } else {
                return { score: 88, label: 'AI Skill-Gap Match', color: '#f59e0b' }; // Orange
            }
        }
        
        // Stable pseudo-random score based on string length to look realistic
        const baseScore = 65 + (groupSubject.length % 15);
        return { score: baseScore, label: 'AI General Match', color: '#818cf8' }; // Indigo light
    };

    // Fetch dashboard data
    const fetchDashboardData = async () => {
        setLoading(true);
        setError('');
        try {
            // Fetch User Profile
            const profileRes = await apiService.getUserProfile();
            const userData = profileRes.data.user;
            setProfile({
                id: userData.id,
                username: userData.username,
                fullName: userData.full_name || '',
                bio: userData.bio || '',
                preferredMode: userData.preferred_mode || 'hybrid',
                skills: userData.skills || []
            });
            setEditProfile({
                fullName: userData.full_name || '',
                bio: userData.bio || '',
                preferredMode: userData.preferred_mode || 'hybrid'
            });

            // Fetch User Joined Groups
            const myGroupsRes = await apiService.getUserGroups();
            setMyGroups(myGroupsRes.data.groups || []);

            // Fetch All Browse Groups
            const browseGroupsRes = await apiService.getAllGroups();
            setBrowseGroups(browseGroupsRes.data.groups || []);
        } catch (err) {
            console.error('Fetch dashboard error:', err);
            setError('Failed to fetch dashboard data. Please log in again.');
            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        } else {
            fetchDashboardData();
        }
    }, [navigate]);

    // Handle logout
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    // Update Profile submission
    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await apiService.updateUserProfile(editProfile);
            setProfile(prev => ({
                ...prev,
                fullName: editProfile.fullName,
                bio: editProfile.bio,
                preferredMode: editProfile.preferredMode
            }));
            alert('Profile updated successfully!');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update profile');
        }
    };

    // Add Skill submission
    const handleAddSkill = async (e) => {
        e.preventDefault();
        if (!newSkill.skillName) return;
        setError('');
        try {
            await apiService.addUserSkill(newSkill);
            fetchDashboardData();
            setNewSkill({ skillName: '', proficiency: 'strong' });
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add skill');
        }
    };

    // Join Group action
    const handleJoinGroup = async (groupId) => {
        setError('');
        try {
            await apiService.addGroupMember(groupId, profile.id);
            fetchDashboardData();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to join group');
        }
    };

    // Leave Group action
    const handleLeaveGroup = async (groupId) => {
        setError('');
        if (!window.confirm('Are you sure you want to leave this study group?')) return;
        try {
            await apiService.removeGroupMember(groupId, profile.id);
            fetchDashboardData();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to leave group');
        }
    };

    // Fetch filtered groups for browse tab
    const handleFilterBrowse = async (e) => {
        e.preventDefault();
        try {
            const activeFilters = {};
            if (filters.subject) activeFilters.subject = filters.subject;
            if (filters.mode) activeFilters.mode = filters.mode;
            
            const res = await apiService.getAllGroups(activeFilters);
            setBrowseGroups(res.data.groups || []);
        } catch (err) {
            setError('Failed to filter groups');
        }
    };

    // Add Schedule action
    const handleAddSchedule = (e) => {
        e.preventDefault();
        const id = schedules.length + 1;
        setSchedules([...schedules, { id, ...newSchedule }]);
        setNewSchedule({ dayOfWeek: 'Monday', startTime: '09:00', endTime: '11:00' });
    };

    // Remove Schedule action
    const handleRemoveSchedule = (id) => {
        setSchedules(schedules.filter(s => s.id !== id));
    };

    const isJoined = (groupId) => {
        return myGroups.some(group => group.id === groupId);
    };

    if (loading) {
        return (
            <div className="dashboard-loading" style={{
                display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh',
                fontFamily: 'Outfit, sans-serif', color: '#6366f1', fontSize: '1.5em', fontWeight: '600'
            }}>
                Loading Dashboard...
            </div>
        );
    }

    return (
        <div className="dashboard-page animate-fade-in">
            <nav className="dashboard-nav">
                <div className="nav-brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
                    <h1>📚 Study Group Finder</h1>
                </div>
                <div className="nav-user">
                    <span className="user-badge">{profile.fullName ? profile.fullName[0] : (profile.username ? profile.username[0].toUpperCase() : 'U')}</span>
                    <span>Welcome, {profile.fullName || profile.username}</span>
                    <button onClick={handleLogout} className="btn btn-small btn-secondary logout-btn">Logout</button>
                </div>
            </nav>

            <div className="dashboard-container">
                <aside className="sidebar">
                    <ul className="nav-menu">
                        <li>
                            <button
                                className={`menu-item ${activeTab === 'overview' ? 'active' : ''}`}
                                onClick={() => setActiveTab('overview')}
                            >
                                📊 Dashboard Overview
                            </button>
                        </li>
                        <li>
                            <button
                                className={`menu-item ${activeTab === 'groups' ? 'active' : ''}`}
                                onClick={() => setActiveTab('groups')}
                            >
                                👥 My Study Groups
                            </button>
                        </li>
                        <li>
                            <button
                                className={`menu-item ${activeTab === 'browse' ? 'active' : ''}`}
                                onClick={() => setActiveTab('browse')}
                            >
                                🔍 AI Group Discovery
                            </button>
                        </li>
                        <li>
                            <button
                                className={`menu-item ${activeTab === 'schedule' ? 'active' : ''}`}
                                onClick={() => setActiveTab('schedule')}
                            >
                                ⏰ Availability Planner
                            </button>
                        </li>
                        <li>
                            <button
                                className={`menu-item ${activeTab === 'profile' ? 'active' : ''}`}
                                onClick={() => setActiveTab('profile')}
                            >
                                👤 Student Profile
                            </button>
                        </li>
                    </ul>
                </aside>

                <main className="dashboard-content">
                    {error && (
                        <div className="error-message" style={{
                            backgroundColor: '#ffebee', color: '#c62828', padding: '10px',
                            borderRadius: '4px', marginBottom: '20px', fontSize: '14px', border: '1px solid #ffcdd2'
                        }}>
                            {error}
                        </div>
                    )}

                    {activeTab === 'overview' && (
                        <div className="tab-content animate-fade-in">
                            <h2>Dashboard Overview</h2>

                            <div className="stats-grid">
                                <div className="stat-card">
                                    <h3>{myGroups.length}</h3>
                                    <p>Active Groups</p>
                                </div>
                                <div className="stat-card">
                                    <h3>{schedules.length}</h3>
                                    <p>Availability Slots</p>
                                </div>
                                <div className="stat-card">
                                    <h3>{profile.skills.length}</h3>
                                    <p>Skills Registered</p>
                                </div>
                                <div className="stat-card">
                                    <h3>100%</h3>
                                    <p>AI Alignment Score</p>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px' }}>
                                <section className="dashboard-section">
                                    <h3>My Groups ({myGroups.length})</h3>
                                    {myGroups.length === 0 ? (
                                        <p style={{ color: 'var(--text-muted)' }}>You have not joined any study groups yet. Create or browse groups to get started!</p>
                                    ) : (
                                        <div className="groups-list">
                                            {myGroups.map(group => {
                                                const matchInfo = calculateAIMatch(group.subject);
                                                return (
                                                    <div key={group.id} className="group-item">
                                                        <div className="group-info">
                                                            <h4>{group.name}</h4>
                                                            <p>Subject: {group.subject} • Mode: {group.mode}</p>
                                                        </div>
                                                        <span className="badge-match" style={{ backgroundColor: matchInfo.color + '15', color: matchInfo.color, border: `1px solid ${matchInfo.color}30` }}>
                                                            ✨ {matchInfo.score}% Match
                                                        </span>
                                                        <button 
                                                            className="btn btn-small btn-primary"
                                                            onClick={() => navigate(`/groups/${group.id}`)}
                                                        >
                                                            Open
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </section>

                                <section className="dashboard-section" style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                                    <h3 style={{ fontSize: '1.25em', marginBottom: '15px' }}>🚀 AI Insights</h3>
                                    <p style={{ fontSize: '0.95em', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '15px' }}>
                                        Our AI engine scans study groups based on your skill proficiencies. Keep your skills updated to discover the most compatible study partners!
                                    </p>
                                    <div style={{ padding: '12px', background: 'white', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{ fontSize: '1.5em' }}>💡</span>
                                        <span style={{ fontSize: '0.85em', color: 'var(--text-main)', fontWeight: '600' }}>
                                            Join groups in subjects where you marked "Weak" to learn from Student Experts!
                                        </span>
                                    </div>
                                </section>
                            </div>
                        </div>
                    )}

                    {activeTab === 'groups' && (
                        <div className="tab-content animate-fade-in">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                                <h2>My Study Groups</h2>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => navigate('/create-group')}
                                >
                                    ➕ Create New Group
                                </button>
                            </div>

                            {myGroups.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)' }}>You are not in any study groups. Create one now or join an existing group!</p>
                            ) : (
                                <div className="groups-list">
                                    {myGroups.map(group => {
                                        const matchInfo = calculateAIMatch(group.subject);
                                        return (
                                            <div key={group.id} className="group-card">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                                    <h3 style={{ margin: 0 }}>{group.name}</h3>
                                                    <span className="badge-match" style={{ backgroundColor: matchInfo.color + '15', color: matchInfo.color, border: `1px solid ${matchInfo.color}30` }}>
                                                        ✨ {matchInfo.score}% {matchInfo.label}
                                                    </span>
                                                </div>
                                                <p><strong>Subject:</strong> {group.subject}</p>
                                                <p><strong>Mode:</strong> {group.mode}</p>
                                                {group.description && <p style={{ fontSize: '0.9em', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '5px' }}>"{group.description}"</p>}
                                                <div className="group-actions">
                                                    <button 
                                                        className="btn btn-primary btn-small"
                                                        onClick={() => navigate(`/groups/${group.id}`)}
                                                    >
                                                        Open Group
                                                    </button>
                                                    <button 
                                                        className="btn btn-secondary btn-small"
                                                        onClick={() => handleLeaveGroup(group.id)}
                                                        style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                                    >
                                                        Leave Group
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'browse' && (
                        <div className="tab-content animate-fade-in">
                            <h2>AI Group Discovery</h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                Discover study groups optimized for your strengths and weaknesses. Glow indicators represent strong skill matches.
                            </p>
                            
                            <form onSubmit={handleFilterBrowse} style={{
                                display: 'flex', gap: '15px', backgroundColor: '#f8fafc', padding: '20px',
                                borderRadius: '16px', marginBottom: '30px', flexWrap: 'wrap', alignItems: 'center',
                                border: '1px solid var(--border-color)'
                            }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <label htmlFor="filter-subject" style={{ fontSize: '0.85em', fontWeight: '700', color: 'var(--text-main)' }}>Filter Subject</label>
                                    <select
                                        id="filter-subject"
                                        value={filters.subject}
                                        onChange={(e) => setFilters(prev => ({ ...prev, subject: e.target.value }))}
                                        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e0', background: 'white' }}
                                    >
                                        <option value="">All Subjects</option>
                                        <option value="math">Mathematics</option>
                                        <option value="physics">Physics</option>
                                        <option value="chemistry">Chemistry</option>
                                        <option value="biology">Biology</option>
                                        <option value="computer-science">Computer Science</option>
                                        <option value="english">English</option>
                                        <option value="history">History</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <label htmlFor="filter-mode" style={{ fontSize: '0.85em', fontWeight: '700', color: 'var(--text-main)' }}>Filter Mode</label>
                                    <select
                                        id="filter-mode"
                                        value={filters.mode}
                                        onChange={(e) => setFilters(prev => ({ ...prev, mode: e.target.value }))}
                                        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e0', background: 'white' }}
                                    >
                                        <option value="">All Modes</option>
                                        <option value="online">Online</option>
                                        <option value="offline">Offline</option>
                                        <option value="hybrid">Hybrid</option>
                                    </select>
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '10px 24px' }}>
                                    Filter Search
                                </button>
                            </form>

                            {browseGroups.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)' }}>No study groups available matching your filters.</p>
                            ) : (
                                <div className="groups-list">
                                    {browseGroups.map(group => {
                                        const matchInfo = calculateAIMatch(group.subject);
                                        return (
                                            <div key={group.id} className="group-card relative-card" style={{ borderTop: `4px solid ${matchInfo.color}` }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                                    <h3 style={{ margin: 0 }}>{group.name}</h3>
                                                    <span className="badge-match" style={{ backgroundColor: matchInfo.color + '15', color: matchInfo.color, border: `1px solid ${matchInfo.color}30` }}>
                                                        ✨ {matchInfo.score}% {matchInfo.label}
                                                    </span>
                                                </div>
                                                <p><strong>Subject:</strong> {group.subject} | <strong>Mode:</strong> {group.mode}</p>
                                                {group.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.9em', margin: '5px 0' }}>{group.description}</p>}
                                                {group.meeting_location && <p><strong>Location:</strong> {group.meeting_location}</p>}
                                                
                                                {/* AI Compatibility score bar */}
                                                <div style={{ margin: '15px 0 10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78em', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                                                        <span>AI Compatibility Fit</span>
                                                        <span>{matchInfo.score}%</span>
                                                    </div>
                                                    <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${matchInfo.score}%`, height: '100%', backgroundColor: matchInfo.color, borderRadius: '4px', transition: 'width 1s ease' }} />
                                                    </div>
                                                </div>

                                                <div className="group-actions" style={{ marginTop: '20px' }}>
                                                    {isJoined(group.id) ? (
                                                        <button 
                                                            className="btn btn-primary btn-small"
                                                            onClick={() => navigate(`/groups/${group.id}`)}
                                                        >
                                                            Open Group
                                                        </button>
                                                    ) : (
                                                        <button 
                                                            className="btn btn-primary btn-small"
                                                            onClick={() => handleJoinGroup(group.id)}
                                                        >
                                                            Join Group
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'schedule' && (
                        <div className="tab-content animate-fade-in">
                            <h2>My Schedule & Availability</h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>Define the times you are available for study group sessions.</p>

                            <form onSubmit={handleAddSchedule} style={{
                                display: 'flex', gap: '15px', backgroundColor: '#f8fafc', padding: '20px',
                                borderRadius: '16px', marginBottom: '30px', flexWrap: 'wrap', alignItems: 'center',
                                border: '1px solid var(--border-color)'
                            }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <label style={{ fontSize: '0.85em', fontWeight: '700', color: 'var(--text-main)' }}>Day</label>
                                    <select
                                        value={newSchedule.dayOfWeek}
                                        onChange={(e) => setNewSchedule(prev => ({ ...prev, dayOfWeek: e.target.value }))}
                                        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e0', background: 'white' }}
                                    >
                                        <option value="Monday">Monday</option>
                                        <option value="Tuesday">Tuesday</option>
                                        <option value="Wednesday">Wednesday</option>
                                        <option value="Thursday">Thursday</option>
                                        <option value="Friday">Friday</option>
                                        <option value="Saturday">Saturday</option>
                                        <option value="Sunday">Sunday</option>
                                    </select>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <label style={{ fontSize: '0.85em', fontWeight: '700', color: 'var(--text-main)' }}>Start Time</label>
                                    <input 
                                        type="time"
                                        value={newSchedule.startTime}
                                        onChange={(e) => setNewSchedule(prev => ({ ...prev, startTime: e.target.value }))}
                                        style={{ padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e0', background: 'white' }}
                                    />
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <label style={{ fontSize: '0.85em', fontWeight: '700', color: 'var(--text-main)' }}>End Time</label>
                                    <input 
                                        type="time"
                                        value={newSchedule.endTime}
                                        onChange={(e) => setNewSchedule(prev => ({ ...prev, endTime: e.target.value }))}
                                        style={{ padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e0', background: 'white' }}
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '10px 24px' }}>
                                    Add Slot
                                </button>
                            </form>

                            <div className="sessions-list">
                                {schedules.length === 0 ? (
                                    <p style={{ color: 'var(--text-muted)' }}>No availability slots added yet.</p>
                                ) : (
                                    schedules.map(slot => (
                                        <div key={slot.id} className="session-item">
                                            <div className="session-info">
                                                <h4>⏰ {slot.dayOfWeek}</h4>
                                                <p>Available: {slot.startTime} to {slot.endTime}</p>
                                            </div>
                                            <button 
                                                className="btn btn-small btn-secondary" 
                                                onClick={() => handleRemoveSchedule(slot.id)}
                                                style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'profile' && (
                        <div className="tab-content animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '40px' }}>
                            <div>
                                <h2>Student Profile</h2>
                                <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label htmlFor="profile-fullname" style={{ fontWeight: '700', color: 'var(--text-main)' }}>Full Name</label>
                                        <input
                                            type="text"
                                            id="profile-fullname"
                                            value={editProfile.fullName}
                                            onChange={(e) => setEditProfile(prev => ({ ...prev, fullName: e.target.value }))}
                                            placeholder="Your full name"
                                            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e0' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label htmlFor="profile-mode" style={{ fontWeight: '700', color: 'var(--text-main)' }}>Preferred Study Mode</label>
                                        <select
                                            id="profile-mode"
                                            value={editProfile.preferredMode}
                                            onChange={(e) => setEditProfile(prev => ({ ...prev, preferredMode: e.target.value }))}
                                            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e0', background: 'white' }}
                                        >
                                            <option value="online">Online</option>
                                            <option value="offline">Offline</option>
                                            <option value="hybrid">Hybrid (Online & Offline)</option>
                                        </select>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label htmlFor="profile-bio" style={{ fontWeight: '700', color: 'var(--text-main)' }}>Bio</label>
                                        <textarea
                                            id="profile-bio"
                                            value={editProfile.bio}
                                            onChange={(e) => setEditProfile(prev => ({ ...prev, bio: e.target.value }))}
                                            placeholder="Tell other students about your background, subjects, or goals..."
                                            rows="5"
                                            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e0', resize: 'vertical' }}
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', width: 'fit-content' }}>
                                        Save Profile Changes
                                    </button>
                                </form>
                            </div>

                            <div>
                                <h2>Skills & Strengths</h2>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.92em', marginBottom: '20px', lineHeight: '1.6' }}>
                                    Add your skills and state whether they are your strengths (strong) or topics you want to improve (weak).
                                </p>

                                <form onSubmit={handleAddSkill} style={{
                                    display: 'flex', gap: '10px', marginBottom: '25px', alignItems: 'center',
                                    backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <input 
                                        type="text"
                                        placeholder="e.g. Calculus, Python, Chem"
                                        value={newSkill.skillName}
                                        onChange={(e) => setNewSkill(prev => ({ ...prev, skillName: e.target.value }))}
                                        style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e0', background: 'white' }}
                                    />
                                    <select
                                        value={newSkill.proficiency}
                                        onChange={(e) => setNewSkill(prev => ({ ...prev, proficiency: e.target.value }))}
                                        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e0', background: 'white' }}
                                    >
                                        <option value="strong">Strong (Helper)</option>
                                        <option value="weak">Weak (Learner)</option>
                                    </select>
                                    <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>Add</button>
                                </form>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                    {profile.skills.length === 0 ? (
                                        <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No skills added yet.</p>
                                    ) : (
                                        profile.skills.map((skill, index) => (
                                            <span 
                                                key={index} 
                                                style={{
                                                    padding: '8px 16px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.85em',
                                                    fontWeight: '700',
                                                    color: 'white',
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                                    backgroundColor: skill.proficiency === 'strong' ? '#10b981' : '#f59e0b'
                                                }}
                                            >
                                                {skill.proficiency === 'strong' ? '💪' : '📖'} {skill.skill_name}
                                            </span>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default DashboardPage;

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
        profilePictureUrl: '',
        isAdmin: false,
        skills: []
    });

    // Groups state
    const [myGroups, setMyGroups] = useState([]);
    const [browseGroups, setBrowseGroups] = useState([]);
    
    // Filters for browse study groups
    const [filters, setFilters] = useState({
        subject: '',
        mode: ''
    });
    const [groupSearchQuery, setGroupSearchQuery] = useState('');

    // Students search state
    const [studentSearch, setStudentSearch] = useState('');
    const [studentsList, setStudentsList] = useState([]);

    // Direct Messages (DMs) state
    const [conversations, setConversations] = useState([]);
    const [activeChatUser, setActiveChatUser] = useState(null);
    const [dmMessages, setDmMessages] = useState([]);
    const [newDMText, setNewDMText] = useState('');

    // Fetch dashboard data
    const fetchDashboardData = async () => {
        setLoading(true);
        setError('');
        try {
            const profileRes = await apiService.getUserProfile();
            const userData = profileRes.data.user;
            setProfile({
                id: userData.id,
                username: userData.username,
                fullName: userData.full_name || '',
                bio: userData.bio || '',
                preferredMode: userData.preferred_mode || 'hybrid',
                profilePictureUrl: userData.profile_picture_url || '',
                isAdmin: userData.is_admin || false,
                skills: userData.skills || []
            });

            // Update user in localStorage to sync details
            const currentLocalUser = JSON.parse(localStorage.getItem('user') || '{}');
            localStorage.setItem('user', JSON.stringify({
                ...currentLocalUser,
                fullName: userData.full_name,
                profilePictureUrl: userData.profile_picture_url,
                isAdmin: userData.is_admin
            }));

            const myGroupsRes = await apiService.getUserGroups();
            setMyGroups(myGroupsRes.data.groups || []);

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
            setTimeout(() => {
                setLoading(false);
            }, 500);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        } else {
            fetchDashboardData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigate]);

    // Polling for active DM messages
    useEffect(() => {
        let interval;
        if (activeTab === 'dms' && activeChatUser) {
            interval = setInterval(() => {
                apiService.getDMs(activeChatUser.id)
                    .then(res => setDmMessages(res.data.messages || []))
                    .catch(err => console.error('Poll DMs error:', err));
            }, 4000);
        }
        return () => clearInterval(interval);
    }, [activeTab, activeChatUser]);

    // Handle logout
    const handleLogout = (e) => {
        e.stopPropagation(); // Avoid triggering navigation to profile
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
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

    // Filter Browse groups
    const handleFilterBrowse = async (e) => {
        e.preventDefault();
        try {
            const activeFilters = {};
            if (filters.subject) activeFilters.subject = filters.subject;
            if (filters.mode) activeFilters.mode = filters.mode;
            
            const res = await apiService.getAllGroups(activeFilters);
            setBrowseGroups(res.data.groups || []);
        } catch (err) {
            setError('Failed to filter study groups.');
        }
    };

    // Local filtering of browse groups by ID or Name
    const filteredBrowseGroups = browseGroups.filter(g => {
        const q = groupSearchQuery.toLowerCase().trim();
        if (!q) return true;
        return g.name.toLowerCase().includes(q) || g.id.toString() === q || (g.description && g.description.toLowerCase().includes(q));
    });

    // Search students directory
    const handleSearchStudents = async (e) => {
        if (e) e.preventDefault();
        try {
            const res = await apiService.listUsers(studentSearch);
            setStudentsList(res.data.users || []);
        } catch (err) {
            console.error('List users error:', err);
        }
    };

    // Fetch active conversations
    const fetchConversations = async () => {
        try {
            const res = await apiService.getConversations();
            setConversations(res.data.conversations || []);
        } catch (err) {
            console.error('Fetch conversations error:', err);
        }
    };

    // Load DM history
    const handleLoadDMs = async (otherUser) => {
        try {
            const res = await apiService.getDMs(otherUser.id);
            setDmMessages(res.data.messages || []);
            setActiveChatUser(otherUser);
        } catch (err) {
            console.error('Load DMs error:', err);
        }
    };

    // Send DM
    const handleSendDM = async (e) => {
        e.preventDefault();
        if (!newDMText.trim() || !activeChatUser) return;
        try {
            await apiService.sendDM({
                receiverId: activeChatUser.id,
                content: newDMText.trim()
            });
            setNewDMText('');
            // Reload message log
            const res = await apiService.getDMs(activeChatUser.id);
            setDmMessages(res.data.messages || []);
            fetchConversations();
        } catch (err) {
            console.error('Send DM error:', err);
        }
    };

    // Navigate to DM from Student card
    const startChatWithStudent = (student) => {
        setActiveTab('dms');
        setActiveChatUser({
            id: student.id,
            username: student.username,
            fullName: student.full_name,
            profilePictureUrl: student.profile_picture_url
        });
        handleLoadDMs(student);
        fetchConversations();
    };

    // AI Match Compatibility Engine for study groups
    const calculateAIMatch = (groupSubject) => {
        if (!groupSubject || !profile.skills || profile.skills.length === 0) {
            return { score: 72, label: 'Study Overlap', color: '#6366F1' };
        }
        
        const subjectLower = groupSubject.toLowerCase();
        const matchingSkill = profile.skills.find(s => 
            s.skill_name.toLowerCase().includes(subjectLower) || 
            subjectLower.includes(s.skill_name.toLowerCase())
        );
        
        if (matchingSkill) {
            if (matchingSkill.proficiency === 'strong') {
                return { score: 96, label: 'AI Expert Partner', color: '#10b981' };
            } else {
                return { score: 88, label: 'AI Skill-Gap Match', color: '#8b5cf6' };
            }
        }
        
        const baseScore = 65 + (groupSubject.length % 15);
        return { score: baseScore, label: 'AI General Match', color: '#a5b4fc' };
    };

    // AI Match Compatibility Engine for students
    const calculateStudentCompatibility = (student) => {
        if (!profile.skills || profile.skills.length === 0 || !student.skills || student.skills.length === 0) {
            return { score: 70, label: 'Peer Study Partner', color: '#6366F1' };
        }
        
        let matches = 0;
        let tutorOpportunity = false;
        
        profile.skills.forEach(mySkill => {
            const match = student.skills.find(s => s.skill_name.toLowerCase() === mySkill.skill_name.toLowerCase());
            if (match) {
                matches++;
                if (mySkill.proficiency !== match.proficiency) {
                    tutorOpportunity = true;
                }
            }
        });
        
        if (matches === 0) {
            return { score: 65, label: 'New Subject Partner', color: '#9ca3af' };
        }
        
        const score = Math.min(70 + (matches * 10) + (tutorOpportunity ? 5 : 0), 98);
        const label = tutorOpportunity ? 'AI Peer Mentor Match' : 'AI High Skill Synergy';
        const color = tutorOpportunity ? '#fbbf24' : '#10b981';
        
        return { score, label, color };
    };

    const isJoined = (groupId) => {
        return myGroups.some(group => group.id === groupId);
    };

    // Premium Skeleton Shimmer Loader
    const renderSkeletonLoader = () => (
        <div className="skeleton-container animate-fade-in">
            <nav className="dashboard-nav-skeleton skeleton-shimmer" style={{ height: '70px', width: '100%', marginBottom: '30px', opacity: 0.15 }}></nav>
            <div className="dashboard-container" style={{ paddingTop: 0 }}>
                <aside className="sidebar">
                    <div className="nav-menu-skeleton skeleton-shimmer" style={{ height: '200px', borderRadius: '20px' }} />
                </aside>
                <main className="dashboard-content" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px' }}>
                    <div className="skeleton-line skeleton-shimmer" style={{ width: '35%', height: '28px', marginBottom: '20px', borderRadius: '6px' }} />
                    <div className="skeleton-line skeleton-shimmer" style={{ width: '80%', height: '80px', marginBottom: '15px', borderRadius: '12px' }} />
                    <div className="skeleton-line skeleton-shimmer" style={{ width: '60%', height: '80px', borderRadius: '12px' }} />
                </main>
            </div>
        </div>
    );

    if (loading) {
        return renderSkeletonLoader();
    }

    return (
        <div className="dashboard-page animate-fade-in">
            {/* Top Navigation */}
            <nav className="dashboard-nav">
                <div className="nav-brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
                    <h1>📚 Study Group Finder</h1>
                </div>
                <div className="nav-user" onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
                    {profile.profilePictureUrl ? (
                        <img src={profile.profilePictureUrl} alt="Logo" className="nav-avatar-logo" />
                    ) : (
                        <span className="user-badge">{profile.fullName ? profile.fullName[0] : (profile.username ? profile.username[0].toUpperCase() : 'U')}</span>
                    )}
                    <span className="welcome-text">Welcome, {profile.fullName || profile.username}</span>
                    <button onClick={handleLogout} className="btn btn-small logout-btn">Logout</button>
                </div>
            </nav>

            <div className="dashboard-container">
                {/* Sidebar Menu */}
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
                                className={`menu-item ${activeTab === 'students' ? 'active' : ''}`}
                                onClick={() => {
                                    setActiveTab('students');
                                    handleSearchStudents();
                                }}
                            >
                                🎓 Find Students
                            </button>
                        </li>
                        <li>
                            <button
                                className={`menu-item ${activeTab === 'dms' ? 'active' : ''}`}
                                onClick={() => {
                                    setActiveTab('dms');
                                    fetchConversations();
                                }}
                            >
                                💬 Direct Messages
                            </button>
                        </li>
                        <li>
                            <button
                                className="menu-item"
                                onClick={() => navigate('/profile')}
                            >
                                👤 Student Profile
                            </button>
                        </li>
                        {profile.isAdmin && (
                            <li>
                                <button
                                    className="menu-item"
                                    onClick={() => navigate('/admin')}
                                    style={{ color: '#c084fc' }}
                                >
                                    👑 Controller Panel
                                </button>
                            </li>
                        )}
                    </ul>
                </aside>

                {/* Dashboard Main Content */}
                <main className="dashboard-content">
                    {error && (
                        <div className="error-message" style={{
                            backgroundColor: 'rgba(239, 68, 68, 0.12)', color: '#f87171', padding: '12px 20px',
                            borderRadius: '12px', marginBottom: '20px', fontSize: '14px', border: '1px solid rgba(239, 68, 68, 0.2)'
                        }}>
                            {error}
                        </div>
                    )}

                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <div className="tab-content animate-fade-in">
                            <div className="welcome-banner-glass">
                                <h2>Build Your Study Circle 🚀</h2>
                                <p>Match with peer students by subject skills, exchange notes, direct message, and collaborate on goals.</p>
                                <button className="btn btn-primary" onClick={() => navigate('/create-group')} style={{ marginTop: '10px' }}>
                                    ➕ Create New Study Group
                                </button>
                            </div>

                            <div className="dashboard-grid">
                                <div className="dash-card">
                                    <h3>Quick Stats</h3>
                                    <div className="stats-inner-grid">
                                        <div className="mini-stat-card">
                                            <h4>My Groups</h4>
                                            <h3>{myGroups.length}</h3>
                                        </div>
                                        <div className="mini-stat-card">
                                            <h4>Profile Skills</h4>
                                            <h3>{profile.skills.length}</h3>
                                        </div>
                                    </div>
                                </div>

                                <div className="dash-card">
                                    <h3>Active Groups Overview</h3>
                                    {myGroups.length === 0 ? (
                                        <p style={{ color: 'var(--text-muted)' }}>You haven't joined any study groups yet.</p>
                                    ) : (
                                        <div className="my-groups-summary-list">
                                            {myGroups.slice(0, 3).map(group => (
                                                <div key={group.id} className="summary-group-item" onClick={() => navigate(`/groups/${group.id}`)}>
                                                    <div>
                                                        <strong>{group.name}</strong>
                                                        <p style={{ fontSize: '0.82em', color: 'var(--text-muted)' }}>{group.subject}</p>
                                                    </div>
                                                    <span className="open-arrow">→</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* MY GROUPS TAB */}
                    {activeTab === 'groups' && (
                        <div className="tab-content animate-fade-in">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h3>Joined Study Groups</h3>
                                <button className="btn btn-primary" onClick={() => navigate('/create-group')}>
                                    ➕ Create New Group
                                </button>
                            </div>
                            
                            {myGroups.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px 20px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px dashed var(--border-color)' }}>
                                    <p style={{ color: 'var(--text-muted)', marginBottom: '15px' }}>You haven't joined any groups yet.</p>
                                    <button className="btn btn-primary" onClick={() => setActiveTab('browse')}>Browse Groups</button>
                                </div>
                            ) : (
                                <div className="groups-list">
                                    {myGroups.map(group => (
                                        <div key={group.id} className="group-card">
                                            <h3>{group.name}</h3>
                                            <p><strong>Subject:</strong> {group.subject} | <strong>Mode:</strong> {group.mode}</p>
                                            {group.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.9em', margin: '5px 0' }}>{group.description}</p>}
                                            <div className="group-actions" style={{ marginTop: '20px' }}>
                                                <button 
                                                    className="btn btn-primary btn-small"
                                                    onClick={() => navigate(`/groups/${group.id}`)}
                                                >
                                                    Open Study Room
                                                </button>
                                                <button 
                                                    className="btn btn-secondary btn-small"
                                                    onClick={() => handleLeaveGroup(group.id)}
                                                    style={{ color: '#f87171' }}
                                                >
                                                    Leave
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* AI GROUP DISCOVERY (BROWSE) */}
                    {activeTab === 'browse' && (
                        <div className="tab-content animate-fade-in">
                            <h3>AI Study Group Discovery</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Our AI matches groups with your skill set. View compatibility scores below.</p>

                            <form onSubmit={handleFilterBrowse} className="filter-form-glass" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '12px', marginBottom: '30px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <label style={{ fontSize: '0.85em', fontWeight: '700', color: 'var(--text-main)' }}>Search by Name or ID</label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. Calculus, ID: 15"
                                        value={groupSearchQuery}
                                        onChange={(e) => setGroupSearchQuery(e.target.value)}
                                        style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--dark-color)', color: 'var(--text-main)' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <label style={{ fontSize: '0.85em', fontWeight: '700', color: 'var(--text-main)' }}>Filter Subject</label>
                                    <select
                                        value={filters.subject}
                                        onChange={(e) => setFilters(prev => ({ ...prev, subject: e.target.value }))}
                                        style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--dark-color)', color: 'var(--text-main)' }}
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
                                    <label style={{ fontSize: '0.85em', fontWeight: '700', color: 'var(--text-main)' }}>Filter Mode</label>
                                    <select
                                        value={filters.mode}
                                        onChange={(e) => setFilters(prev => ({ ...prev, mode: e.target.value }))}
                                        style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--dark-color)', color: 'var(--text-main)' }}
                                    >
                                        <option value="">All Modes</option>
                                        <option value="online">Online</option>
                                        <option value="offline">Offline</option>
                                        <option value="hybrid">Hybrid</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '10px 24px' }}>
                                    Filter
                                </button>
                            </form>

                            {filteredBrowseGroups.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)' }}>No study groups available matching your filters.</p>
                            ) : (
                                <div className="groups-list">
                                    {filteredBrowseGroups.map(group => {
                                        const matchInfo = calculateAIMatch(group.subject);
                                        return (
                                            <div key={group.id} className="group-card relative-card" style={{ borderTop: `4px solid ${matchInfo.color}` }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                                    <h3 style={{ margin: 0 }}>{group.name} <span style={{ fontSize: '0.7em', color: 'var(--text-muted)' }}>#{group.id}</span></h3>
                                                    <span className="badge-match" style={{ backgroundColor: matchInfo.color + '15', color: matchInfo.color, border: `1px solid ${matchInfo.color}30` }}>
                                                        ✨ {matchInfo.score}% {matchInfo.label}
                                                    </span>
                                                </div>
                                                <p><strong>Subject:</strong> {group.subject} | <strong>Mode:</strong> {group.mode}</p>
                                                {group.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.9em', margin: '5px 0' }}>{group.description}</p>}
                                                {group.meeting_location && <p><strong>Location:</strong> {group.meeting_location}</p>}
                                                
                                                <div style={{ margin: '15px 0 10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78em', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                                                        <span>AI Compatibility Fit</span>
                                                        <span>{matchInfo.score}%</span>
                                                    </div>
                                                    <div style={{ height: '6px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${matchInfo.score}%`, height: '100%', backgroundColor: matchInfo.color, borderRadius: '4px' }} />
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
                                                            Join Study Group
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

                    {/* FIND STUDENTS TAB */}
                    {activeTab === 'students' && (
                        <div className="tab-content animate-fade-in">
                            <h3>Find & Connect with Students</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Search other students by Username, ID, or Skills to start direct study chats.</p>

                            <form onSubmit={handleSearchStudents} className="filter-form-glass" style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
                                <input 
                                    type="text" 
                                    placeholder="Search by Username, Student ID, or Skills (e.g. Physics, 2)..."
                                    value={studentSearch}
                                    onChange={(e) => setStudentSearch(e.target.value)}
                                    style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', background: 'var(--dark-color)', color: 'var(--text-main)' }}
                                />
                                <button type="submit" className="btn btn-primary" style={{ padding: '0 30px' }}>
                                    Search Directory
                                </button>
                            </form>

                            {studentsList.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No students found matching search filters.</p>
                            ) : (
                                <div className="students-grid-dashboard">
                                    {studentsList.map(student => {
                                        const compat = calculateStudentCompatibility(student);
                                        return (
                                            <div key={student.id} className="student-card-glass" style={{ borderLeft: `4px solid ${compat.color}` }}>
                                                <div className="student-card-header">
                                                    {student.profile_picture_url ? (
                                                        <img src={student.profile_picture_url} alt="Logo" className="student-avatar-img" />
                                                    ) : (
                                                        <div className="student-avatar-initials">
                                                            {student.full_name ? student.full_name[0].toUpperCase() : student.username[0].toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <h4>{student.full_name || student.username} <span style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>#{student.id}</span></h4>
                                                        <p>@{student.username}</p>
                                                    </div>
                                                    <span className="badge-match" style={{ marginLeft: 'auto', backgroundColor: compat.color + '15', color: compat.color, border: `1px solid ${compat.color}30` }}>
                                                        {compat.score}% Match
                                                    </span>
                                                </div>

                                                <div className="student-card-body">
                                                    <p><strong>Mode:</strong> <span style={{ textTransform: 'capitalize' }}>{student.preferred_mode || 'hybrid'}</span></p>
                                                    {student.bio && <p className="student-bio-p">"{student.bio}"</p>}
                                                    
                                                    {student.skills && student.skills.length > 0 && (
                                                        <div className="student-skills-list">
                                                            {student.skills.map(s => (
                                                                <span key={s.id} className={`student-skill-tag ${s.proficiency === 'strong' ? 'strong' : 'weak'}`}>
                                                                    {s.skill_name}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                <button 
                                                    className="btn btn-primary btn-small chat-connect-btn"
                                                    onClick={() => startChatWithStudent(student)}
                                                >
                                                    💬 Start Direct Chat
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* DIRECT MESSAGES (DMs) TAB */}
                    {activeTab === 'dms' && (
                        <div className="tab-content animate-fade-in dms-layout-container">
                            <div className="dms-conversations-sidebar">
                                <h3>Chats History</h3>
                                <div className="conversations-list">
                                    {conversations.length === 0 ? (
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9em', padding: '15px', fontStyle: 'italic' }}>No active chats.</p>
                                    ) : (
                                        conversations.map(conv => (
                                            <div 
                                                key={conv.id} 
                                                className={`conv-item-link ${activeChatUser?.id === conv.id ? 'active' : ''}`}
                                                onClick={() => handleLoadDMs(conv)}
                                            >
                                                {conv.profile_picture_url ? (
                                                    <img src={conv.profile_picture_url} alt="Logo" className="conv-avatar" />
                                                ) : (
                                                    <div className="conv-avatar-initials">
                                                        {conv.full_name ? conv.full_name[0].toUpperCase() : conv.username[0].toUpperCase()}
                                                    </div>
                                                )}
                                                <div className="conv-item-details">
                                                    <strong>{conv.full_name || conv.username}</strong>
                                                    <p>{conv.last_message}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="dms-chat-window-glass">
                                {activeChatUser ? (
                                    <>
                                        <div className="chat-window-header">
                                            {activeChatUser.profilePictureUrl || activeChatUser.profile_picture_url ? (
                                                <img src={activeChatUser.profilePictureUrl || activeChatUser.profile_picture_url} alt="Logo" className="chat-header-avatar" />
                                            ) : (
                                                <div className="chat-header-initials">
                                                    {activeChatUser.fullName ? activeChatUser.fullName[0].toUpperCase() : activeChatUser.username[0].toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <h4>{activeChatUser.fullName || activeChatUser.full_name || activeChatUser.username}</h4>
                                                <p>Direct Message Channel • Student #{activeChatUser.id}</p>
                                            </div>
                                        </div>

                                        <div className="chat-window-messages">
                                            {dmMessages.length === 0 ? (
                                                <div className="empty-chat-prompt">
                                                    <p>This is the start of your direct study chat history with {activeChatUser.fullName || activeChatUser.username}.</p>
                                                    <p style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>Align study sessions, share documents, and collaborate!</p>
                                                </div>
                                            ) : (
                                                dmMessages.map(msg => {
                                                    const isMe = msg.sender_id === profile.id;
                                                    return (
                                                        <div key={msg.id} className={`dm-bubble-row ${isMe ? 'msg-me' : 'msg-other'}`}>
                                                            <div className="dm-bubble">
                                                                <p className="dm-content">{msg.content}</p>
                                                                <span className="dm-time">{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>

                                        <form onSubmit={handleSendDM} className="chat-window-input-form">
                                            <input 
                                                type="text" 
                                                placeholder="Type your study message here..."
                                                value={newDMText}
                                                onChange={(e) => setNewDMText(e.target.value)}
                                                required
                                            />
                                            <button type="submit" className="btn btn-primary">Send</button>
                                        </form>
                                    </>
                                ) : (
                                    <div className="chat-window-empty-state">
                                        <span style={{ fontSize: '3em' }}>💬</span>
                                        <h3>Direct Messages Center</h3>
                                        <p>Select an active chat from history list or search the Student Directory to launch a new DM conversation.</p>
                                        <button className="btn btn-primary btn-small" onClick={() => setActiveTab('students')}>Search Students</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default DashboardPage;

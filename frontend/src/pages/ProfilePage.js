import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import '../styles/ProfilePage.css';

function ProfilePage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    // User profile state
    const [profile, setProfile] = useState({
        username: '',
        email: '',
        fullName: '',
        bio: '',
        preferredMode: 'hybrid',
        profilePictureUrl: '',
        isAdmin: false
    });

    // Form inputs
    const [fullName, setFullName] = useState('');
    const [bio, setBio] = useState('');
    const [preferredMode, setPreferredMode] = useState('hybrid');
    const [profilePictureUrl, setProfilePictureUrl] = useState('');

    // Skills
    const [skills, setSkills] = useState([]);
    const [newSkillName, setNewSkillName] = useState('');
    const [newSkillProficiency, setNewSkillProficiency] = useState('strong');

    // Schedules
    const [schedules, setSchedules] = useState([]);
    const [newDay, setNewDay] = useState('Monday');
    const [newStart, setNewStart] = useState('09:00');
    const [newEnd, setNewEnd] = useState('11:00');

    // Curated Avatars List
    const curatedAvatars = [
        { name: 'Coder Girl', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
        { name: 'Tech Guy', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' },
        { name: 'Math Wiz', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80' },
        { name: 'Science Explorer', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80' },
        { name: 'Creative Designer', url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80' }
    ];

    const fetchProfileData = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiService.getUserProfile();
            const userData = res.data.user;
            setProfile({
                username: userData.username,
                email: userData.email,
                fullName: userData.full_name || '',
                bio: userData.bio || '',
                preferredMode: userData.preferred_mode || 'hybrid',
                profilePictureUrl: userData.profile_picture_url || '',
                isAdmin: userData.is_admin || false
            });

            setFullName(userData.full_name || '');
            setBio(userData.bio || '');
            setPreferredMode(userData.preferred_mode || 'hybrid');
            setProfilePictureUrl(userData.profile_picture_url || '');

            // Skills
            const skillsRes = await apiService.getUserSkills();
            setSkills(skillsRes.data.skills || []);

            // Schedules
            const schedRes = await apiService.getUserSchedules();
            setSchedules(schedRes.data.schedules || []);
        } catch (err) {
            console.error('Fetch profile error:', err);
            setError('Failed to load user profile details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        } else {
            fetchProfileData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigate]);

    // Save profile details
    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const res = await apiService.updateUserProfile({
                fullName,
                bio,
                preferredMode,
                profilePictureUrl
            });
            
            // Sync user object in localStorage for avatar updates globally
            const currentLocalUser = JSON.parse(localStorage.getItem('user') || '{}');
            localStorage.setItem('user', JSON.stringify({
                ...currentLocalUser,
                fullName: res.data.user.fullName,
                profilePictureUrl: res.data.user.profilePictureUrl
            }));

            setSuccess('Profile updated successfully!');
            setProfile(prev => ({
                ...prev,
                fullName: res.data.user.fullName,
                bio: res.data.user.bio,
                preferredMode: res.data.user.preferredMode,
                profilePictureUrl: res.data.user.profilePictureUrl
            }));
            
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Update profile error:', err);
            setError('Failed to update profile details.');
        }
    };

    // Add Skill
    const handleAddSkill = async (e) => {
        e.preventDefault();
        if (!newSkillName.trim()) return;
        setError('');
        try {
            await apiService.addUserSkill({
                skillName: newSkillName.trim(),
                proficiency: newSkillProficiency
            });
            setNewSkillName('');
            // Reload skills list
            const skillsRes = await apiService.getUserSkills();
            setSkills(skillsRes.data.skills || []);
        } catch (err) {
            console.error('Add skill error:', err);
            setError('Failed to add new skill.');
        }
    };

    // Delete Skill
    const handleDeleteSkill = async (skillId) => {
        setError('');
        try {
            await apiService.deleteUserSkill(skillId);
            setSkills(skills.filter(s => s.id !== skillId));
        } catch (err) {
            console.error('Delete skill error:', err);
            setError('Failed to delete skill.');
        }
    };

    // Add Schedule
    const handleAddSchedule = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await apiService.addUserSchedule({
                dayOfWeek: newDay,
                startTime: newStart,
                endTime: newEnd
            });
            // Reload schedules list
            const schedRes = await apiService.getUserSchedules();
            setSchedules(schedRes.data.schedules || []);
        } catch (err) {
            console.error('Add schedule error:', err);
            setError('Failed to add schedule time.');
        }
    };

    // Delete Schedule
    const handleDeleteSchedule = async (schedId) => {
        setError('');
        try {
            await apiService.deleteUserSchedule(schedId);
            setSchedules(schedules.filter(s => s.id !== schedId));
        } catch (err) {
            console.error('Delete schedule error:', err);
            setError('Failed to delete schedule slot.');
        }
    };

    // Select Curated Avatar
    const handleSelectAvatar = (url) => {
        setProfilePictureUrl(url);
    };

    const getInitials = () => {
        const name = fullName || profile.username;
        return name ? name[0].toUpperCase() : 'U';
    };

    if (loading) {
        return (
            <div className="profile-loading">
                <div className="skeleton-shimmer profile-header-skeleton"></div>
                <div className="skeleton-shimmer profile-card-skeleton"></div>
            </div>
        );
    }

    return (
        <div className="profile-page animate-fade-in">
            <nav className="profile-nav">
                <button onClick={() => navigate('/dashboard')} className="back-btn">← Back to Dashboard</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    {profile.isAdmin && (
                        <button className="btn btn-secondary admin-btn" onClick={() => navigate('/admin')}>
                            👑 Controller Panel
                        </button>
                    )}
                    <h1 style={{ margin: 0, fontSize: '1.5em' }}>User Settings</h1>
                </div>
            </nav>

            {error && <div className="profile-alert alert-error">{error}</div>}
            {success && <div className="profile-alert alert-success">{success}</div>}

            <div className="profile-layout">
                {/* Profile Image & Avatar Selection */}
                <div className="profile-sidebar-glass">
                    <div className="profile-avatar-display">
                        {profilePictureUrl ? (
                            <img src={profilePictureUrl} alt="User Avatar" className="profile-logo-img" />
                        ) : (
                            <div className="profile-logo-initials">{getInitials()}</div>
                        )}
                        <h3>@{profile.username}</h3>
                        <p>{profile.email}</p>
                    </div>

                    <div className="curated-avatars-box">
                        <h4>Select Premium Avatar</h4>
                        <div className="avatars-grid">
                            {curatedAvatars.map((av, idx) => (
                                <img 
                                    key={idx}
                                    src={av.url} 
                                    alt={av.name} 
                                    title={av.name}
                                    className={`avatar-choice ${profilePictureUrl === av.url ? 'active' : ''}`}
                                    onClick={() => handleSelectAvatar(av.url)}
                                />
                            ))}
                        </div>
                        <div className="custom-url-input">
                            <label>Or Paste Custom Image URL</label>
                            <input 
                                type="text" 
                                placeholder="https://example.com/image.png" 
                                value={profilePictureUrl} 
                                onChange={(e) => setProfilePictureUrl(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Edit Form & Skills/Schedules */}
                <div className="profile-main-content">
                    {/* General Settings */}
                    <div className="profile-card-glass">
                        <h3>General Settings</h3>
                        <form onSubmit={handleSaveProfile} className="profile-form">
                            <div className="form-group-profile">
                                <label>Full Name</label>
                                <input 
                                    type="text" 
                                    placeholder="Enter your name" 
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                />
                            </div>

                            <div className="form-group-profile">
                                <label>Bio / Description</label>
                                <textarea 
                                    placeholder="Tell us about yourself..." 
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    rows="4"
                                />
                            </div>

                            <div className="form-group-profile">
                                <label>Preferred Study Mode</label>
                                <select 
                                    value={preferredMode}
                                    onChange={(e) => setPreferredMode(e.target.value)}
                                >
                                    <option value="online">Online</option>
                                    <option value="offline">Offline</option>
                                    <option value="hybrid">Hybrid</option>
                                </select>
                            </div>

                            <button type="submit" className="btn btn-primary save-btn">Save Changes</button>
                        </form>
                    </div>

                    {/* Skills Management */}
                    <div className="profile-card-glass">
                        <h3>Skill Preferences</h3>
                        <form onSubmit={handleAddSkill} className="skills-inline-form">
                            <input 
                                type="text" 
                                placeholder="Add skill name (e.g. Physics, Python)" 
                                value={newSkillName}
                                onChange={(e) => setNewSkillName(e.target.value)}
                                required
                            />
                            <select 
                                value={newSkillProficiency}
                                onChange={(e) => setNewSkillProficiency(e.target.value)}
                            >
                                <option value="strong">Expert / Strong</option>
                                <option value="weak">Learning / Weak</option>
                            </select>
                            <button type="submit" className="btn btn-primary">Add Skill</button>
                        </form>

                        <div className="skills-chips-wrapper">
                            {skills.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9em' }}>No skill tags registered yet.</p>
                            ) : (
                                skills.map(skill => (
                                    <div 
                                        key={skill.id} 
                                        className={`skill-chip ${skill.proficiency === 'strong' ? 'skill-strong' : 'skill-weak'}`}
                                    >
                                        <span>{skill.skill_name}</span>
                                        <button 
                                            type="button" 
                                            onClick={() => handleDeleteSkill(skill.id)}
                                            className="delete-skill-btn"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Schedule Manager */}
                    <div className="profile-card-glass">
                        <h3>Weekly Study Times</h3>
                        <form onSubmit={handleAddSchedule} className="schedule-inline-form">
                            <div className="sched-col">
                                <label>Day</label>
                                <select value={newDay} onChange={(e) => setNewDay(e.target.value)}>
                                    <option value="Monday">Monday</option>
                                    <option value="Tuesday">Tuesday</option>
                                    <option value="Wednesday">Wednesday</option>
                                    <option value="Thursday">Thursday</option>
                                    <option value="Friday">Friday</option>
                                    <option value="Saturday">Saturday</option>
                                    <option value="Sunday">Sunday</option>
                                </select>
                            </div>
                            <div className="sched-col">
                                <label>Start</label>
                                <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} required />
                            </div>
                            <div className="sched-col">
                                <label>End</label>
                                <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} required />
                            </div>
                            <button type="submit" className="btn btn-primary sched-btn">Add Slot</button>
                        </form>

                        <div className="schedules-list-profile">
                            {schedules.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9em' }}>No study sessions configured yet.</p>
                            ) : (
                                <div className="schedules-grid">
                                    {schedules.map(sched => (
                                        <div key={sched.id} className="schedule-card-profile">
                                            <div>
                                                <strong>{sched.day_of_week}</strong>
                                                <p>{sched.start_time.substring(0, 5)} - {sched.end_time.substring(0, 5)}</p>
                                            </div>
                                            <button 
                                                type="button" 
                                                className="delete-sched-btn" 
                                                onClick={() => handleDeleteSchedule(sched.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default ProfilePage;

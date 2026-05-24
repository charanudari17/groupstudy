import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import '../styles/GroupDetailsPage.css';

function GroupDetailsPage() {
    const { groupId } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('chat');
    
    // Group details state
    const [group, setGroup] = useState(null);
    const [members, setMembers] = useState([]);
    
    // Chat state
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    // Notes state
    const [notes, setNotes] = useState([]);
    const [showNoteForm, setShowNoteForm] = useState(false);
    const [newNote, setNewNote] = useState({
        title: '',
        content: '',
        fileUrl: ''
    });
    const [viewingNote, setViewingNote] = useState(null);

    // Milestones state
    const [milestones, setMilestones] = useState([]);
    const [showMilestoneForm, setShowMilestoneForm] = useState(false);
    const [newMilestone, setNewMilestone] = useState({
        title: '',
        description: '',
        targetDate: ''
    });

    // Loading & Error states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Load group data
    const fetchGroupData = async () => {
        try {
            const groupRes = await apiService.getGroupById(groupId);
            setGroup(groupRes.data.group);
            setMembers(groupRes.data.group.members || []);
            
            const notesRes = await apiService.getGroupNotes(groupId);
            setNotes(notesRes.data.notes || []);

            const milestonesRes = await apiService.getGroupMilestones(groupId);
            setMilestones(milestonesRes.data.milestones || []);

            const messagesRes = await apiService.getGroupMessages(groupId);
            setMessages(messagesRes.data.messages || []);
        } catch (err) {
            console.error('Fetch group data error:', err);
            setError('Failed to load group details.');
        } finally {
            // Emulate loading delay for premium shimmer loaders
            setTimeout(() => {
                setLoading(false);
            }, 600);
        }
    };

    // Load messages only (used for polling/refreshing)
    const fetchMessagesOnly = async () => {
        try {
            const res = await apiService.getGroupMessages(groupId);
            setMessages(res.data.messages || []);
        } catch (err) {
            console.error('Fetch messages error:', err);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        
        fetchGroupData();

        const interval = setInterval(() => {
            fetchMessagesOnly();
        }, 4000);

        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId, navigate]);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // Send chat message
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        try {
            await apiService.sendMessage({
                groupId: parseInt(groupId, 10),
                content: newMessage
            });
            setNewMessage('');
            fetchMessagesOnly();
        } catch (err) {
            console.error('Send message error:', err);
            setError('Failed to send message.');
        }
    };

    // Create Note submission
    const handleCreateNote = async (e) => {
        e.preventDefault();
        if (!newNote.title) return;
        try {
            await apiService.createNote({
                groupId: parseInt(groupId, 10),
                title: newNote.title,
                content: newNote.content,
                fileUrl: newNote.fileUrl
            });
            setNewNote({ title: '', content: '', fileUrl: '' });
            setShowNoteForm(false);
            
            const notesRes = await apiService.getGroupNotes(groupId);
            setNotes(notesRes.data.notes || []);
        } catch (err) {
            console.error('Create note error:', err);
            setError('Failed to save note.');
        }
    };

    // Delete Note action
    const handleDeleteNote = async (noteId) => {
        if (!window.confirm('Are you sure you want to delete this note?')) return;
        try {
            await apiService.deleteNote(noteId);
            setNotes(notes.filter(note => note.id !== noteId));
            if (viewingNote && viewingNote.id === noteId) {
                setViewingNote(null);
            }
        } catch (err) {
            console.error('Delete note error:', err);
            setError('Failed to delete note.');
        }
    };

    // Create Milestone submission
    const handleCreateMilestone = async (e) => {
        e.preventDefault();
        if (!newMilestone.title) return;
        try {
            await apiService.createMilestone({
                groupId: parseInt(groupId, 10),
                title: newMilestone.title,
                description: newMilestone.description,
                targetDate: newMilestone.targetDate
            });
            setNewMilestone({ title: '', description: '', targetDate: '' });
            setShowMilestoneForm(false);

            const milestonesRes = await apiService.getGroupMilestones(groupId);
            setMilestones(milestonesRes.data.milestones || []);
        } catch (err) {
            console.error('Create milestone error:', err);
            setError('Failed to save milestone.');
        }
    };

    // Toggle Milestone Completion action
    const handleToggleMilestone = async (milestoneId) => {
        try {
            await apiService.toggleMilestone(milestoneId);
            const milestonesRes = await apiService.getGroupMilestones(groupId);
            setMilestones(milestonesRes.data.milestones || []);
        } catch (err) {
            console.error('Toggle milestone error:', err);
            setError('Failed to update milestone status.');
        }
    };

    // Delete Milestone action
    const handleDeleteMilestone = async (milestoneId) => {
        if (!window.confirm('Are you sure you want to delete this milestone?')) return;
        try {
            await apiService.deleteMilestone(milestoneId);
            setMilestones(milestones.filter(m => m.id !== milestoneId));
        } catch (err) {
            console.error('Delete milestone error:', err);
            setError('Failed to delete milestone.');
        }
    };

    const formatDateTime = (isoString) => {
        if (!isoString) return '';
        const d = new Date(isoString);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' on ' + d.toLocaleDateString();
    };

    const formatDateOnly = (dateString) => {
        if (!dateString) return '';
        const d = new Date(dateString);
        return d.toLocaleDateString();
    };

    // Overlapping Avatar Stack renderer
    const renderAvatarStack = () => (
        <div className="avatar-stack" style={{ display: 'flex', paddingLeft: '10px', marginBottom: '20px' }}>
            {members.slice(0, 5).map((member, idx) => {
                const name = member.full_name || member.username;
                const initials = name ? name[0].toUpperCase() : 'U';
                const hues = [250, 280, 310, 210, 190];
                const bg = `hsl(${hues[idx % hues.length]}, 65%, 55%)`;
                return member.profile_picture_url ? (
                    <img 
                        key={member.id} 
                        src={member.profile_picture_url} 
                        alt={name} 
                        title={name} 
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            border: '2px solid #161f30',
                            marginLeft: '-10px',
                            zIndex: 10 - idx,
                            boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                            objectFit: 'cover',
                            cursor: 'default'
                        }}
                    />
                ) : (
                    <div 
                        key={member.id} 
                        className="stack-avatar" 
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            backgroundColor: bg,
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: '800',
                            fontSize: '0.85em',
                            border: '2px solid #161f30',
                            marginLeft: '-10px',
                            zIndex: 10 - idx,
                            boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                            cursor: 'default'
                        }}
                        title={name}
                    >
                        {initials}
                    </div>
                );
            })}
            {members.length > 5 && (
                <div 
                    className="stack-avatar-more"
                    style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: '#1e293b',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: '800',
                        fontSize: '0.8em',
                        border: '2px solid #161f30',
                        marginLeft: '-10px',
                        zIndex: 0,
                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                    }}
                >
                    +{members.length - 5}
                </div>
            )}
        </div>
    );

    // Premium Skeleton Shimmer Loader
    const renderSkeletonLoader = () => (
        <div className="skeleton-container animate-fade-in">
            <nav className="dashboard-nav-skeleton skeleton-shimmer" style={{ height: '70px', width: '100%', marginBottom: '30px', opacity: 0.15 }}></nav>
            <div className="group-container" style={{ paddingTop: 0 }}>
                <aside className="group-sidebar">
                    <div className="nav-menu-skeleton skeleton-shimmer" style={{ height: '180px', borderRadius: '20px', marginBottom: '20px' }} />
                    <div className="nav-menu-skeleton skeleton-shimmer" style={{ height: '240px', borderRadius: '20px' }} />
                </aside>
                <main className="group-content" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px' }}>
                    <div className="tabs-skeleton" style={{ display: 'flex', gap: '5px', padding: '10px', background: 'rgba(0,0,0,0.2)' }}>
                        <div className="skeleton-shimmer" style={{ flex: 1, height: '40px', borderRadius: '8px' }} />
                        <div className="skeleton-shimmer" style={{ flex: 1, height: '40px', borderRadius: '8px' }} />
                        <div className="skeleton-shimmer" style={{ flex: 1, height: '40px', borderRadius: '8px' }} />
                    </div>
                    <div className="tab-pane">
                        <div className="skeleton-line skeleton-shimmer" style={{ width: '40%', height: '24px', marginBottom: '25px', borderRadius: '6px' }} />
                        <div className="skeleton-line skeleton-shimmer" style={{ width: '85%', height: '50px', marginBottom: '15px', borderRadius: '12px' }} />
                        <div className="skeleton-line skeleton-shimmer" style={{ width: '60%', height: '50px', marginBottom: '15px', borderRadius: '12px' }} />
                        <div className="skeleton-line skeleton-shimmer" style={{ width: '75%', height: '50px', borderRadius: '12px' }} />
                    </div>
                </main>
            </div>
        </div>
    );

    if (loading) {
        return renderSkeletonLoader();
    }

    if (!group) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'Outfit, sans-serif', color: '#ef4444', gap: '15px' }}>
                <h3>Study Group not found!</h3>
                <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            </div>
        );
    }

    return (
        <div className="group-details-page animate-fade-in">
            <nav className="group-nav">
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <button onClick={() => navigate('/dashboard')} className="back-btn">← Back to Dashboard</button>
                    <h1 style={{ marginLeft: '20px' }}>📚 {group.name}</h1>
                    <span className="subject-tag" style={{ marginLeft: '15px' }}>
                        {group.subject.toUpperCase()}
                    </span>
                </div>
                <div className="nav-user" onClick={() => navigate('/profile')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {loggedInUser.profilePictureUrl || loggedInUser.profile_picture_url ? (
                        <img 
                            src={loggedInUser.profilePictureUrl || loggedInUser.profile_picture_url} 
                            alt="Logo" 
                            className="nav-avatar-logo" 
                            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} 
                        />
                    ) : (
                        <span className="user-badge">{loggedInUser.fullName ? loggedInUser.fullName[0] : (loggedInUser.username ? loggedInUser.username[0].toUpperCase() : 'U')}</span>
                    )}
                </div>
            </nav>

            {error && (
                <div className="error-message" style={{
                    backgroundColor: '#ffebee', color: '#c62828', padding: '10px 40px',
                    fontSize: '14px', borderBottom: '1px solid #ffcdd2', textAlign: 'center'
                }}>
                    {error}
                </div>
            )}

            <div className="group-container">
                <aside className="group-sidebar">
                    <div className="group-info-box">
                        <h3>Group Info</h3>
                        <ul className="info-list">
                            <li>👥 {members.length} / {group.max_members || 10} members</li>
                            <li>📍 Mode: {group.mode}</li>
                            {group.meeting_location && <li>📍 Location: {group.meeting_location}</li>}
                            {group.description && <li style={{ fontSize: '0.9em', fontStyle: 'italic', lineHeight: '1.4' }}>"{group.description}"</li>}
                        </ul>
                    </div>

                    <div className="members-box">
                        <h3>Members List</h3>
                        {renderAvatarStack()}
                        <ul className="members-list">
                            {members.map(member => (
                                <li key={member.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>{member.full_name || member.username}</span>
                                    <span style={{
                                        fontSize: '0.75em', padding: '3px 8px', borderRadius: '10px',
                                        backgroundColor: member.role === 'admin' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.05)',
                                        color: member.role === 'admin' ? '#f87171' : 'var(--text-muted)',
                                        fontWeight: 'bold',
                                        border: member.role === 'admin' ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(255,255,255,0.05)'
                                    }}>
                                        {member.role}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                <main className="group-content">
                    <div className="tabs">
                        <button
                            className={`tab ${activeTab === 'chat' ? 'active' : ''}`}
                            onClick={() => setActiveTab('chat')}
                        >
                            💬 Chat & Messages
                        </button>
                        <button
                            className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
                            onClick={() => setActiveTab('notes')}
                        >
                            📝 Notes Sharing
                        </button>
                        <button
                            className={`tab ${activeTab === 'milestones' ? 'active' : ''}`}
                            onClick={() => setActiveTab('milestones')}
                        >
                            🎯 Milestones
                        </button>
                        <button
                            className={`tab ${activeTab === 'schedule' ? 'active' : ''}`}
                            onClick={() => setActiveTab('schedule')}
                        >
                            ⏰ Sessions Calendar
                        </button>
                    </div>

                    {/* CHAT TAB */}
                    {activeTab === 'chat' && (
                        <div className="tab-pane">
                            <div className="chat-container">
                                <div className="messages-list">
                                    {messages.length === 0 ? (
                                        <p style={{ textAlign: 'center', color: '#a0aec0', marginTop: '50px', fontStyle: 'italic' }}>
                                            No messages yet. Send a note or message to start the conversation!
                                        </p>
                                    ) : (
                                        messages.map(msg => {
                                            const isMe = msg.user_id === loggedInUser?.id || msg.username === loggedInUser?.username;
                                            return (
                                                <div key={msg.id} className={`message-bubble ${isMe ? 'message-me' : 'message-other'}`}>
                                                     {!isMe && (
                                                         <div className="chat-avatar" style={{ overflow: 'hidden', padding: 0 }}>
                                                             {msg.profile_picture_url ? (
                                                                 <img 
                                                                     src={msg.profile_picture_url} 
                                                                     alt="Avatar" 
                                                                     style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                                                 />
                                                             ) : (
                                                                 msg.full_name ? msg.full_name[0] : (msg.username ? msg.username[0].toUpperCase() : 'U')
                                                             )}
                                                         </div>
                                                     )}
                                                    <div className="message-content-wrapper">
                                                        <div className="message-header">
                                                            <strong>{isMe ? 'You' : (msg.full_name || msg.username)}</strong>
                                                            <span className="timestamp">{formatDateTime(msg.created_at)}</span>
                                                        </div>
                                                        <p className="message-text">{msg.content}</p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                <form onSubmit={handleSendMessage} className="message-input-form">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Type a message to share with the group..."
                                        className="message-input"
                                    />
                                    <button type="submit" className="btn btn-primary btn-small" style={{ padding: '12px 25px' }}>
                                        Send
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* NOTES TAB */}
                    {activeTab === 'notes' && (
                        <div className="tab-pane">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                <h3>Shared Study Notes</h3>
                                <button className="btn btn-primary" onClick={() => setShowNoteForm(!showNoteForm)}>
                                    {showNoteForm ? 'Cancel' : '➕ Upload / Create Note'}
                                </button>
                            </div>

                            {showNoteForm && (
                                <form onSubmit={handleCreateNote} style={{
                                    backgroundColor: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '8px',
                                    marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '12px',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Note Title *</label>
                                        <input 
                                            type="text"
                                            placeholder="e.g. Practice Exam Solutions"
                                            value={newNote.title}
                                            onChange={(e) => setNewNote(prev => ({ ...prev, title: e.target.value }))}
                                            required
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Note Contents</label>
                                        <textarea 
                                            placeholder="Type the note content or summary here..."
                                            value={newNote.content}
                                            onChange={(e) => setNewNote(prev => ({ ...prev, content: e.target.value }))}
                                            rows="5"
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)', resize: 'vertical' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>External File Link / URL (Google Drive, Dropbox, PDF)</label>
                                        <input 
                                            type="url"
                                            placeholder="https://drive.google.com/..."
                                            value={newNote.fileUrl}
                                            onChange={(e) => setNewNote(prev => ({ ...prev, fileUrl: e.target.value }))}
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', padding: '8px 25px' }}>
                                        Publish Note
                                    </button>
                                </form>
                            )}

                            {viewingNote && (
                                <div style={{
                                    backgroundColor: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '25px',
                                    borderRadius: '16px', marginBottom: '25px'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                        <h3 style={{ margin: 0, color: '#f59e0b' }}>📄 {viewingNote.title}</h3>
                                        <button className="btn btn-secondary btn-small" onClick={() => setViewingNote(null)}>Close View</button>
                                    </div>
                                    <p style={{ fontSize: '0.9em', color: 'var(--text-muted)', marginBottom: '15px' }}>
                                        Shared by {viewingNote.full_name || viewingNote.username} on {formatDateOnly(viewingNote.created_at)}
                                    </p>
                                    {viewingNote.content && (
                                        <div style={{
                                            whiteSpace: 'pre-wrap', backgroundColor: 'rgba(0,0,0,0.3)', padding: '15px',
                                            borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '15px',
                                            maxHeight: '200px', overflowY: 'auto'
                                        }}>
                                            {viewingNote.content}
                                        </div>
                                    )}
                                    {viewingNote.file_url && (
                                        <a href={viewingNote.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-small" style={{ textDecoration: 'none', display: 'inline-block' }}>
                                            🔗 Open Attached Document Link
                                        </a>
                                    )}
                                </div>
                            )}

                            <div className="notes-list">
                                {notes.length === 0 ? (
                                    <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No notes shared in this group yet.</p>
                                ) : (
                                    notes.map(note => (
                                        <div key={note.id} className="note-item">
                                            <div className="note-info">
                                                <h4>📄 {note.title}</h4>
                                                <p>By {note.full_name || note.username} • {formatDateOnly(note.created_at)}</p>
                                            </div>
                                            <div className="note-actions">
                                                <button className="btn btn-small btn-primary" onClick={() => setViewingNote(note)}>
                                                    View Note
                                                </button>
                                                <button 
                                                    className="btn btn-small btn-secondary" 
                                                    onClick={() => handleDeleteNote(note.id)}
                                                    style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* MILESTONES TAB */}
                    {activeTab === 'milestones' && (
                        <div className="tab-pane">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                <h3>Group Goals & Milestones</h3>
                                <button className="btn btn-primary" onClick={() => setShowMilestoneForm(!showMilestoneForm)}>
                                    {showMilestoneForm ? 'Cancel' : '➕ Add Milestone'}
                                </button>
                            </div>

                            {showMilestoneForm && (
                                <form onSubmit={handleCreateMilestone} style={{
                                    backgroundColor: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '8px',
                                    marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '12px',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Milestone Title *</label>
                                        <input 
                                            type="text"
                                            placeholder="e.g. Finish past papers 2023"
                                            value={newMilestone.title}
                                            onChange={(e) => setNewMilestone(prev => ({ ...prev, title: e.target.value }))}
                                            required
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Target Date *</label>
                                        <input 
                                            type="date"
                                            value={newMilestone.targetDate}
                                            onChange={(e) => setNewMilestone(prev => ({ ...prev, targetDate: e.target.value }))}
                                            required
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Description</label>
                                        <input 
                                            type="text"
                                            placeholder="Optional details..."
                                            value={newMilestone.description}
                                            onChange={(e) => setNewMilestone(prev => ({ ...prev, description: e.target.value }))}
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', padding: '8px 25px' }}>
                                        Save Milestone
                                    </button>
                                </form>
                            )}

                            <div className="milestones-list">
                                {milestones.length === 0 ? (
                                    <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No goals or milestones created yet.</p>
                                ) : (
                                    milestones.map(milestone => (
                                        <div key={milestone.id} className={`milestone-item ${milestone.is_completed ? 'completed' : ''}`}>
                                            <div className="milestone-checkbox" style={{ display: 'flex', alignItems: 'center' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={milestone.is_completed}
                                                    onChange={() => handleToggleMilestone(milestone.id)}
                                                    style={{ cursor: 'pointer' }}
                                                />
                                            </div>
                                            <div className="milestone-info">
                                                <h4 style={{ textDecoration: milestone.is_completed ? 'line-through' : 'none' }}>
                                                    {milestone.title}
                                                </h4>
                                                <p>Target Date: {formatDateOnly(milestone.target_date)}</p>
                                                {milestone.description && <p style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>{milestone.description}</p>}
                                            </div>
                                            <button 
                                                className="btn btn-small btn-secondary" 
                                                onClick={() => handleDeleteMilestone(milestone.id)}
                                                style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* SCHEDULE TAB */}
                    {activeTab === 'schedule' && (
                        <div className="tab-pane">
                            <h3>Upcoming Group Study Sessions</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                                Gather with your group online or at the designated meeting location.
                            </p>

                            <div className="sessions-list">
                                <div className="session-item">
                                    <div className="session-info">
                                        <h4>📖 Calculus II Weekly Practice</h4>
                                        <p>📅 Every Monday at 10:00 AM</p>
                                        <p>📍 Location: Library 2nd Floor (Or online Zoom)</p>
                                    </div>
                                    <span style={{ padding: '5px 12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '15px', fontSize: '0.85em', fontWeight: 'bold' }}>
                                        Recurring
                                    </span>
                                </div>

                                <div className="session-item">
                                    <div className="session-info">
                                        <h4>🚀 Quiz 2 Preparation Review</h4>
                                        <p>📅 Tomorrow at 2:00 PM</p>
                                        <p>📍 Location: Online (Link shared in Chat)</p>
                                    </div>
                                    <span style={{ padding: '5px 12px', backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', borderRadius: '15px', fontSize: '0.85em', fontWeight: 'bold' }}>
                                        One-Shot
                                    </span>
                                </div>
                            </div>

                            <div style={{ marginTop: '30px', padding: '20px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px dashed rgba(99, 102, 241, 0.3)', textAlign: 'center' }}>
                                <p style={{ fontWeight: '600', color: 'var(--text-main)', margin: '0 0 10px 0' }}>Need to schedule another session?</p>
                                <p style={{ fontSize: '0.9em', color: 'var(--text-muted)', margin: '0 0 15px 0' }}>Align with your group members in the Chat to propose a new time slot.</p>
                                <button className="btn btn-primary" onClick={() => setActiveTab('chat')}>Open Chat to Discuss</button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default GroupDetailsPage;

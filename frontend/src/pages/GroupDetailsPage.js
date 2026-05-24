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
    });

    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Loading & Error states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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
            setLoading(false);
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

        // Start polling for chat messages every 4 seconds to make chat feel live
        const interval = setInterval(() => {
            fetchMessagesOnly();
        }, 4000);

        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId, navigate]);

    // Scroll to bottom of chat whenever messages list updates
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
            
            // Refresh notes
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

            // Refresh milestones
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
            // Refresh milestones list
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

    // Format SQL ISO string dates/times to clean string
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

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'system-ui, sans-serif', color: '#667eea', fontSize: '1.5em' }}>
                Loading study group details...
            </div>
        );
    }

    if (!group) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'system-ui, sans-serif', color: '#e53e3e', gap: '15px' }}>
                <h3>Study Group not found!</h3>
                <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            </div>
        );
    }

    return (
        <div className="group-details-page">
            <nav className="group-nav">
                <button onClick={() => navigate('/dashboard')} className="back-btn">← Back to Dashboard</button>
                <h1 style={{ marginLeft: '20px' }}>📚 {group.name}</h1>
                <span style={{ fontSize: '0.9em', padding: '5px 12px', backgroundColor: '#eef2ff', color: '#667eea', borderRadius: '20px', fontWeight: 'bold' }}>
                    {group.subject.toUpperCase()}
                </span>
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
                        <ul className="members-list">
                            {members.map(member => (
                                <li key={member.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>{member.full_name || member.username}</span>
                                    <span style={{
                                        fontSize: '0.75em', padding: '3px 8px', borderRadius: '10px',
                                        backgroundColor: member.role === 'admin' ? '#ffe8e8' : '#e2e8f0',
                                        color: member.role === 'admin' ? '#c53030' : '#4a5568',
                                        fontWeight: 'bold'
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
                                                        <div className="chat-avatar">
                                                            {msg.full_name ? msg.full_name[0] : (msg.username ? msg.username[0].toUpperCase() : 'U')}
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
                                    backgroundColor: '#f7fafc', padding: '20px', borderRadius: '8px',
                                    marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '12px',
                                    border: '1px solid #e2e8f0'
                                }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Note Title *</label>
                                        <input 
                                            type="text"
                                            placeholder="e.g. Practice Exam Solutions"
                                            value={newNote.title}
                                            onChange={(e) => setNewNote(prev => ({ ...prev, title: e.target.value }))}
                                            required
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Note Contents</label>
                                        <textarea 
                                            placeholder="Type the note content or summary here..."
                                            value={newNote.content}
                                            onChange={(e) => setNewNote(prev => ({ ...prev, content: e.target.value }))}
                                            rows="5"
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0', resize: 'vertical' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>External File Link / URL (Google Drive, Dropbox, PDF)</label>
                                        <input 
                                            type="url"
                                            placeholder="https://drive.google.com/..."
                                            value={newNote.fileUrl}
                                            onChange={(e) => setNewNote(prev => ({ ...prev, fileUrl: e.target.value }))}
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', padding: '8px 25px' }}>
                                        Publish Note
                                    </button>
                                </form>
                            )}

                            {viewingNote && (
                                <div style={{
                                    backgroundColor: '#fffaf0', border: '2px solid #ed8936', padding: '25px',
                                    borderRadius: '8px', marginBottom: '25px'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                        <h3 style={{ margin: 0, color: '#dd6b20' }}>📄 {viewingNote.title}</h3>
                                        <button className="btn btn-secondary btn-small" onClick={() => setViewingNote(null)}>Close View</button>
                                    </div>
                                    <p style={{ fontSize: '0.9em', color: '#718096', marginBottom: '15px' }}>
                                        Shared by {viewingNote.full_name || viewingNote.username} on {formatDateOnly(viewingNote.created_at)}
                                    </p>
                                    {viewingNote.content && (
                                        <div style={{
                                            whiteSpace: 'pre-wrap', backgroundColor: 'white', padding: '15px',
                                            borderRadius: '6px', border: '1px solid #e2e8f0', marginBottom: '15px',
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
                                    <p style={{ color: '#a0aec0', fontStyle: 'italic' }}>No notes shared in this group yet.</p>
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
                                                    style={{ color: '#c62828', borderColor: '#ffcdd2' }}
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
                                    backgroundColor: '#f7fafc', padding: '20px', borderRadius: '8px',
                                    marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '12px',
                                    border: '1px solid #e2e8f0'
                                }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Milestone Title *</label>
                                        <input 
                                            type="text"
                                            placeholder="e.g. Finish past papers 2023"
                                            value={newMilestone.title}
                                            onChange={(e) => setNewMilestone(prev => ({ ...prev, title: e.target.value }))}
                                            required
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Target Date *</label>
                                        <input 
                                            type="date"
                                            value={newMilestone.targetDate}
                                            onChange={(e) => setNewMilestone(prev => ({ ...prev, targetDate: e.target.value }))}
                                            required
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <label style={{ fontWeight: 'bold', fontSize: '0.9em' }}>Description</label>
                                        <input 
                                            type="text"
                                            placeholder="Optional details..."
                                            value={newMilestone.description}
                                            onChange={(e) => setNewMilestone(prev => ({ ...prev, description: e.target.value }))}
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0' }}
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', padding: '8px 25px' }}>
                                        Save Milestone
                                    </button>
                                </form>
                            )}

                            <div className="milestones-list">
                                {milestones.length === 0 ? (
                                    <p style={{ color: '#a0aec0', fontStyle: 'italic' }}>No goals or milestones created yet.</p>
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
                                                {milestone.description && <p style={{ fontSize: '0.85em', color: '#718096' }}>{milestone.description}</p>}
                                            </div>
                                            <button 
                                                className="btn btn-small btn-secondary" 
                                                onClick={() => handleDeleteMilestone(milestone.id)}
                                                style={{ color: '#c62828', borderColor: '#ffcdd2' }}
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
                            <p style={{ color: '#718096', marginBottom: '20px' }}>
                                Gather with your group online or at the designated meeting location.
                            </p>

                            <div className="sessions-list">
                                <div className="session-item">
                                    <div className="session-info">
                                        <h4>📖 Calculus II Weekly Practice</h4>
                                        <p>📅 Every Monday at 10:00 AM</p>
                                        <p>📍 Location: Library 2nd Floor (Or online Zoom)</p>
                                    </div>
                                    <span style={{ padding: '5px 12px', backgroundColor: '#e2e8f0', borderRadius: '15px', fontSize: '0.85em', fontWeight: 'bold' }}>
                                        Recurring
                                    </span>
                                </div>

                                <div className="session-item">
                                    <div className="session-info">
                                        <h4>🚀 Quiz 2 Preparation Review</h4>
                                        <p>📅 Tomorrow at 2:00 PM</p>
                                        <p>📍 Location: Online (Link shared in Chat)</p>
                                    </div>
                                    <span style={{ padding: '5px 12px', backgroundColor: '#fed7d7', color: '#9b2c2c', borderRadius: '15px', fontSize: '0.85em', fontWeight: 'bold' }}>
                                        One-Shot
                                    </span>
                                </div>
                            </div>

                            <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f7fafc', borderRadius: '8px', border: '1px dashed #667eea', textAlign: 'center' }}>
                                <p style={{ fontWeight: '600', color: '#4a5568', margin: '0 0 10px 0' }}>Need to schedule another session?</p>
                                <p style={{ fontSize: '0.9em', color: '#718096', margin: '0 0 15px 0' }}>Align with your group members in the Chat to propose a new time slot.</p>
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

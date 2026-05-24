import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import '../styles/CreateGroupPage.css';

function CreateGroupPage() {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        subject: '',
        description: '',
        mode: 'hybrid',
        maxMembers: 10,
        location: ''
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await apiService.createGroup({
                name: formData.name,
                subject: formData.subject,
                description: formData.description,
                mode: formData.mode,
                maxMembers: parseInt(formData.maxMembers, 10),
                meetingLocation: formData.location
            });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create group');
        }
    };

    return (
        <div className="create-group-page">
            <nav className="create-group-nav">
                <button onClick={() => navigate('/dashboard')} className="back-btn">← Back</button>
                <h1>Create New Study Group</h1>
            </nav>

            <div className="create-group-container">
                <div className="form-wrapper">
                    {error && (
                        <div className="error-message" style={{
                            backgroundColor: '#ffebee',
                            color: '#c62828',
                            padding: '10px',
                            borderRadius: '4px',
                            marginBottom: '15px',
                            fontSize: '14px',
                            border: '1px solid #ffcdd2'
                        }}>
                            {error}
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="create-group-form">
                        <div className="form-group">
                            <label htmlFor="name">Group Name *</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g., Math - Calculus II"
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="subject">Subject *</label>
                                <select
                                    id="subject"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select a subject</option>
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

                            <div className="form-group">
                                <label htmlFor="mode">Study Mode *</label>
                                <select
                                    id="mode"
                                    name="mode"
                                    value={formData.mode}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="online">Online</option>
                                    <option value="offline">Offline</option>
                                    <option value="hybrid">Hybrid (Online & Offline)</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="maxMembers">Max Members</label>
                                <input
                                    type="number"
                                    id="maxMembers"
                                    name="maxMembers"
                                    value={formData.maxMembers}
                                    onChange={handleChange}
                                    min="2"
                                    max="50"
                                />
                            </div>

                            {formData.mode !== 'online' && (
                                <div className="form-group">
                                    <label htmlFor="location">Meeting Location</label>
                                    <input
                                        type="text"
                                        id="location"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="Library, Coffee shop, etc."
                                    />
                                </div>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Tell others about your group..."
                                rows="5"
                            />
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="btn btn-primary">Create Group</button>
                            <button
                                type="button"
                                onClick={() => navigate('/dashboard')}
                                className="btn btn-secondary"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default CreateGroupPage;

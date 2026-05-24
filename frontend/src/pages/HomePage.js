import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';

function HomePage() {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setIsLoggedIn(true);
        }
    }, []);

    const handleLogin = () => {
        navigate('/login');
    };

    const handleCreateGroup = () => {
        if (isLoggedIn) {
            navigate('/create-group');
        } else {
            navigate('/login');
        }
    };

    const handleBrowseGroups = () => {
        if (isLoggedIn) {
            // Note: Browse groups is a tab inside the dashboard page
            navigate('/dashboard');
        } else {
            navigate('/login');
        }
    };

    return (
        <div className="home-page animate-fade-in">
            <header className="header">
                <div className="header-grid">
                    <div className="header-content">
                        <h1>📚 Study Group Finder</h1>
                        <p>Find your study tribe — connect with classmates, share notes, track milestones, and conquer exams together.</p>
                        <div className="header-buttons">
                            {isLoggedIn ? (
                                <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                                    Go to Dashboard
                                </button>
                            ) : (
                                <button className="btn btn-primary" onClick={handleLogin}>
                                    Get Started Free
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="header-visual">
                        <img 
                            src="/study_group_hero.png" 
                            alt="Study Collaboration" 
                            className="hero-img"
                        />
                    </div>
                </div>
            </header>

            <main className="main-content">
                <section className="cta-section">
                    <div className="cta-card">
                        <span className="cta-badge">Collaborate</span>
                        <h3>🔍 Browse Study Groups</h3>
                        <p>Find existing study groups matching your subject, exam, or project. Connect and learn immediately.</p>
                        <button className="btn btn-secondary" onClick={handleBrowseGroups}>
                            Explore Groups
                        </button>
                    </div>
                    <div className="cta-card">
                        <span className="cta-badge">Organize</span>
                        <h3>➕ Create Your Group</h3>
                        <p>Start your own study group, configure modes, set milestones, and invite your classmates.</p>
                        <button className="btn btn-secondary" onClick={handleCreateGroup}>
                            Create Group
                        </button>
                    </div>
                </section>

                <section className="features">
                    <h2>What You Can Do</h2>
                    <div className="features-grid">
                        <div className="feature-item">
                            <span className="feature-icon">👥</span>
                            <h3>Create & Join Groups</h3>
                            <p>Find or create study groups by subject, exam, or project</p>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">💬</span>
                            <h3>Group Chat & Notes</h3>
                            <p>Communicate with group members and share study materials</p>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">⏰</span>
                            <h3>Schedule Meetings</h3>
                            <p>Set availability and schedule study sessions</p>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">📊</span>
                            <h3>Track Progress</h3>
                            <p>Monitor group milestones and learning progress</p>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">🎯</span>
                            <h3>Skill Matching</h3>
                            <p>Get matched with students who complement your strengths and weaknesses</p>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">🔔</span>
                            <h3>Smart Reminders</h3>
                            <p>Receive notifications for upcoming study sessions</p>
                        </div>
                    </div>
                </section>

                <section className="how-it-works">
                    <h2>How It Works</h2>
                    <div className="steps">
                        <div className="step">
                            <div className="step-number">1</div>
                            <h3>Sign Up</h3>
                            <p>Create your account and set your preferences</p>
                        </div>
                        <div className="step">
                            <div className="step-number">2</div>
                            <h3>Set Your Skills</h3>
                            <p>Tell us your strong and weak subjects</p>
                        </div>
                        <div className="step">
                            <div className="step-number">3</div>
                            <h3>Find or Create</h3>
                            <p>Browse groups or create your own</p>
                        </div>
                        <div className="step">
                            <div className="step-number">4</div>
                            <h3>Connect & Learn</h3>
                            <p>Chat, share notes, and study together</p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default HomePage;

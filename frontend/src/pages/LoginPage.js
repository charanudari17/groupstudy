import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import '../styles/AuthPage.css';

function LoginPage() {
    const navigate = useNavigate();
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        fullName: '',
        confirmPassword: ''
    });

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

        if (isSignUp) {
            if (formData.password !== formData.confirmPassword) {
                setError('Passwords do not match');
                return;
            }
            try {
                // Auto-generate username from email
                const username = formData.email.split('@')[0] + Math.floor(Math.random() * 1000);
                await apiService.register({
                    username,
                    email: formData.email,
                    password: formData.password,
                    fullName: formData.fullName,
                    preferredMode: 'hybrid'
                });
                
                // Auto login after signup
                const loginRes = await apiService.login({
                    email: formData.email,
                    password: formData.password
                });
                localStorage.setItem('token', loginRes.data.token);
                localStorage.setItem('user', JSON.stringify(loginRes.data.user));
                navigate('/dashboard');
            } catch (err) {
                setError(err.response?.data?.error || 'Registration failed');
            }
        } else {
            try {
                const res = await apiService.login({
                    email: formData.email,
                    password: formData.password
                });
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));
                navigate('/dashboard');
            } catch (err) {
                setError(err.response?.data?.error || 'Invalid email or password');
            }
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-form-wrapper">
                    <h1>📚 Study Group Finder</h1>
                    <h2>{isSignUp ? 'Create Account' : 'Login'}</h2>
                    
                    {error && (
                        <div className="error-message" style={{
                            backgroundColor: '#ffebee',
                            color: '#c62828',
                            padding: '10px',
                            borderRadius: '4px',
                            marginBottom: '15px',
                            fontSize: '14px',
                            textAlign: 'center',
                            border: '1px solid #ffcdd2'
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        {isSignUp && (
                            <div className="form-group">
                                <label htmlFor="fullName">Full Name</label>
                                <input
                                    type="text"
                                    id="fullName"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="John Doe"
                                    required
                                />
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        {isSignUp && (
                            <div className="form-group">
                                <label htmlFor="confirmPassword">Confirm Password</label>
                                <input
                                    type="password"
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary btn-block">
                            {isSignUp ? 'Sign Up' : 'Login'}
                        </button>
                    </form>

                    <div className="auth-toggle">
                        <p>
                            {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                            <button
                                type="button"
                                onClick={() => setIsSignUp(!isSignUp)}
                                className="toggle-btn"
                            >
                                {isSignUp ? 'Login' : 'Sign Up'}
                            </button>
                        </p>
                    </div>

                    <button
                        onClick={() => navigate('/')}
                        className="btn btn-secondary back-btn"
                    >
                        ← Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;

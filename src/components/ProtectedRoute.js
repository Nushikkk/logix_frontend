import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: '#0A0A0A',
                color: '#FFFFFF'
            }}>
                <div style={{
                    textAlign: 'center',
                    padding: '40px',
                    background: 'rgba(18, 18, 18, 0.95)',
                    borderRadius: '16px',
                    border: '1px solid #242424'
                }}>
                    <h3>Loading...</h3>
                    <p>Please wait while we authenticate your session.</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/" />;
    }
    
    return children;
};

export default ProtectedRoute;
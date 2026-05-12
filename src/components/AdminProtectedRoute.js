import React from 'react';
import { Navigate } from 'react-router-dom';

const decodeJWT = (token) => {
    try {
        if (!token) return null;
        const payload = token.split('.')[1];
        const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const decodedPayload = atob(base64);
        return JSON.parse(decodedPayload);
    } catch (error) {
        console.error('Error decoding JWT:', error);
        return null;
    }
};

const AdminProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');

    if (!token) {
        return <Navigate to="/admin" />;
    }
    
    const decoded = decodeJWT(token);

    if (!decoded) {
        return <Navigate to="/admin" />;
    }
    
    const isAdmin = decoded.roles && decoded.roles.includes('ADMIN');

    if (!isAdmin) {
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
                    border: '1px solid #242424',
                    maxWidth: '500px'
                }}>
                    <h3 style={{ color: '#F44336', marginBottom: '20px' }}>
                        Access Denied
                    </h3>
                    <p style={{ color: '#9CA3AF', marginBottom: '30px' }}>
                        You do not have access to this page. Admin privileges required.
                    </p>
                    <button
                        onClick={() => window.location.href = '/'}
                        style={{
                            background: 'linear-gradient(90deg, #394999 0%, #5C80F6 100%)',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '12px 24px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 600
                        }}
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }
    
    return children;
};

export default AdminProtectedRoute;
// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import HomePage from './pages/HomePage';
import AboutUsPage from './pages/AboutUsPage';
import EditPage from './pages/EditPage';
import LogosPage from './pages/LogosPage';
import SavedLogosPage from './pages/SavedLogosPage';
import MyEditedLogosPage from './pages/MyEditedLogosPage'; // NEW IMPORT
import AddLogo from './pages/AddLogo';
import AdminLoginPage from './pages/AdminLoginPage';
import ProfilePage from './pages/ProfilePage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import './App.css';

const AppContent = () => {
    return (
        <div className="app-container">
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutUsPage />} />
                <Route path="/admin" element={<AdminLoginPage />} />
                <Route path="/profile" element={<ProfilePage />} />

                {/* NEW ROUTE - My Edited Logos */}
                <Route path="/my-edited-logos" element={
                    <ProtectedRoute>
                        <MyEditedLogosPage />
                    </ProtectedRoute>
                } />

                <Route path="/edit" element={
                    <ProtectedRoute>
                        <EditPage />
                    </ProtectedRoute>
                } />

                <Route path="/logos" element={
                    <ProtectedRoute>
                        <LogosPage />
                    </ProtectedRoute>
                } />

                <Route path="/saved-logos" element={
                    <ProtectedRoute>
                        <SavedLogosPage />
                    </ProtectedRoute>
                } />

                <Route path="/add-logo" element={
                    <AdminProtectedRoute>
                        <AddLogo />
                    </AdminProtectedRoute>
                } />

                <Route path="/login" element={<Navigate to="/" />} />
                <Route path="/signup" element={<Navigate to="/" />} />
                <Route path="/verify-code" element={<Navigate to="/" />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </div>
    );
};

function App() {
    return (
        <Router>
            <LanguageProvider>
                <AuthProvider>
                    <AppContent />
                </AuthProvider>
            </LanguageProvider>
        </Router>
    );
}

export default App;
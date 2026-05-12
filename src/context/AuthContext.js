import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI, formatErrorMessage } from '../services/api';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (token && storedUser) {
            try {
                const userData = JSON.parse(storedUser);
                setUser(userData);
            } catch (error) {
                console.error('Error parsing user data:', error);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            console.log('Logging in user:', email);

            const response = await authAPI.login({ email, password });

            if (response.data && response.data.token) {
                const userData = {
                    email,
                    userName: response.data.userName || email.split('@')[0],
                    token: response.data.token
                };

                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(userData));
                setUser(userData);

                return {
                    success: true,
                    message: 'Login successful!',
                    user: userData
                };
            } else {
                throw new Error('No token received from server');
            }
        } catch (error) {
            console.error('Login error:', error);

            // Use formatErrorMessage to get user-friendly message
            const errorMessage = formatErrorMessage(error);

            return {
                success: false,
                message: errorMessage
            };
        }
    };

    const signup = async (userData) => {
        try {
            console.log('Signing up user:', userData);

            const response = await authAPI.signUp(userData);

            localStorage.setItem('verificationEmail', userData.email);

            return {
                success: true,
                message: response.data?.message || 'Account created successfully! Please verify your email.',
                email: userData.email
            };
        } catch (error) {
            console.error('Signup error details:', error);
            console.error('Error response:', error.response);
            console.error('Error status:', error.response?.status);
            console.error('Error data:', error.response?.data);

            // Use formatErrorMessage to get user-friendly message
            let errorMessage = formatErrorMessage(error);

            // Additional specific handling for username/email conflicts
            if (error.response?.status === 409) {
                const responseData = error.response.data;

                // Check if backend returned specific field information
                if (responseData && typeof responseData === 'object') {
                    if (responseData.field === 'userName' ||
                        (errorMessage.toLowerCase().includes('username') &&
                            (errorMessage.toLowerCase().includes('taken') || errorMessage.toLowerCase().includes('exists')))) {
                        errorMessage = 'This username is already taken. Please use a different username.';
                    } else if (responseData.field === 'email' ||
                        (errorMessage.toLowerCase().includes('email') &&
                            (errorMessage.toLowerCase().includes('registered') || errorMessage.toLowerCase().includes('exists')))) {
                        errorMessage = 'This email is already registered. Please use a different email or login.';
                    } else {
                        errorMessage = responseData.message || 'User with this email or username already exists.';
                    }
                }
            }

            return {
                success: false,
                message: errorMessage || 'Signup failed. Please try again.'
            };
        }
    };

    const verifyEmail = async (email, pin) => {
        try {
            console.log('Verifying email:', email);

            const response = await authAPI.verifyEmail(email, pin);

            localStorage.removeItem('verificationEmail');

            return {
                success: true,
                message: response.data?.message || 'Email verified successfully!'
            };
        } catch (error) {
            console.error('Verify email error:', error);

            const errorMessage = formatErrorMessage(error);

            return {
                success: false,
                message: errorMessage || 'Verification failed. Please try again.'
            };
        }
    };

    const forgotPassword = async (email) => {
        try {
            const response = await authAPI.forgotPassword(email);

            return {
                success: true,
                message: response.data?.message || 'Password reset instructions sent to your email.'
            };
        } catch (error) {
            console.error('Forgot password error:', error);

            const errorMessage = formatErrorMessage(error);

            return {
                success: false,
                message: errorMessage || 'Failed to send reset instructions.'
            };
        }
    };

    const logout = async () => {
        try {
            await authAPI.logout();
        } catch (error) {
            console.warn('Logout error:', error);
        } finally {
            setUser(null);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    };

    const getProfile = async () => {
        try {
            const response = await authAPI.getProfile();
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Get profile error:', error);
            return {
                success: false,
                message: formatErrorMessage(error)
            };
        }
    };

    const checkAuth = async () => {
        if (!user || !user.token) {
            return false;
        }

        try {
            await getProfile();
            return true;
        } catch (error) {
            logout();
            return false;
        }
    };

    const resendVerificationCode = async (email) => {
        try {
            const response = await authAPI.resendVerification(email);
            return {
                success: true,
                message: response.data?.message || 'Verification code resent successfully.'
            };
        } catch (error) {
            console.error('Resend verification error:', error);

            const errorMessage = formatErrorMessage(error);

            return {
                success: false,
                message: errorMessage || 'Failed to resend verification code.'
            };
        }
    };

    const value = {
        user,
        login,
        logout,
        signup,
        verifyEmail,
        forgotPassword,
        resendVerificationCode,
        getProfile,
        checkAuth,
        loading,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
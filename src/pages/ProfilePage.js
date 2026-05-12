// src/pages/ProfilePage.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Typography,
    TextField,
    Alert,
    CircularProgress,
    IconButton,
    InputAdornment,
    Fade,
    Divider,
    Avatar,
    Grid,
    Paper,
    Container,
    Snackbar,
    Menu,
    MenuItem
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Lock as LockIcon,
    Security as SecurityIcon,
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon,
    AccountCircle as AccountCircleIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    Info as InfoIcon,
    Logout as LogoutIcon,
    Create as CreateIcon,
    School as SchoolIcon,
    Info as InfoIconNav,
    Edit as EditIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { alpha } from '@mui/material/styles';
import axios from 'axios';

const BUCKET_API_BASE_URL = 'http://localhost:8081/api/public/bucket';
const USER_API_BASE_URL = 'http://localhost:8081/api/public/user';

const ProfilePage = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });
    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [likedCount, setLikedCount] = useState(0);
    const [userId, setUserId] = useState(null);
    const [loadingUser, setLoadingUser] = useState(true);
    const [isInputFocused, setIsInputFocused] = useState(false);

    const [formData, setFormData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [passwordStrength, setPasswordStrength] = useState({
        hasMinLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
        score: 0
    });

    // Set user initial when user changes
    useEffect(() => {
        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        }
    }, [user]);

    // Background animation
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (isInputFocused) return;
            const x = e.clientX / window.innerWidth;
            const y = e.clientY / window.innerHeight;
            setBackgroundPosition({ x, y });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [isInputFocused]);

    // Fetch user ID and liked count
    useEffect(() => {
        if (user && user.email) {
            fetchUserIdFromEmail();
        }
    }, [user]);

    useEffect(() => {
        if (userId) {
            fetchLikedCount();
        }
    }, [userId]);

    // Check password strength
    useEffect(() => {
        const password = formData.newPassword;

        const strength = {
            hasMinLength: password.length >= 8,
            hasUpperCase: /[A-Z]/.test(password),
            hasLowerCase: /[a-z]/.test(password),
            hasNumber: /[0-9]/.test(password),
            hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
        };

        const score = Object.values(strength).filter(Boolean).length;

        setPasswordStrength({
            ...strength,
            score
        });
    }, [formData.newPassword]);

    const fetchUserIdFromEmail = async () => {
        if (!user || !user.email) {
            setUserId(null);
            setLoadingUser(false);
            return;
        }

        setLoadingUser(true);
        try {
            const token = localStorage.getItem('token');
            const email = user.email;

            const response = await axios.get(`${USER_API_BASE_URL}/get/${encodeURIComponent(email)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && response.data.userId) {
                setUserId(response.data.userId);
            } else if (response.data && response.data.id) {
                setUserId(response.data.id);
            } else {
                setUserId(null);
            }
        } catch (error) {
            console.error('Error fetching user ID:', error);
            setUserId(null);
        } finally {
            setLoadingUser(false);
        }
    };

    const fetchLikedCount = async () => {
        if (!userId) {
            setLikedCount(0);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${BUCKET_API_BASE_URL}/user/${userId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
            });

            if (response.ok) {
                const data = await response.json();
                let count = 0;
                if (data && data.logos && Array.isArray(data.logos)) {
                    count = data.logos.length;
                }
                setLikedCount(count);
            } else {
                setLikedCount(0);
            }
        } catch (error) {
            setLikedCount(0);
        }
    };

    // User profile menu handlers
    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = async () => {
        await logout();
        handleMenuClose();
        setLikedCount(0);
        setUserId(null);
        navigate('/');
    };

    const handleHomeClick = () => {
        navigate('/');
    };

    const handleScrollToSection = (sectionId) => {
        navigate('/');
        setTimeout(() => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    const handleAboutClick = () => {
        navigate('/about');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        setError('');
        setSuccess('');
    };

    const handleInputFocus = () => setIsInputFocused(true);
    const handleInputBlur = () => setIsInputFocused(false);

    const validateForm = () => {
        if (!formData.oldPassword) {
            setError('Current password is required');
            return false;
        }

        if (!formData.newPassword) {
            setError('New password is required');
            return false;
        }

        if (formData.newPassword.length < 8) {
            setError('Password must be at least 8 characters long');
            return false;
        }

        // Check password strength requirements
        if (passwordStrength.score < 4) {
            setError('Password must contain uppercase, lowercase, number, and special character');
            return false;
        }

        if (!formData.confirmPassword) {
            setError('Please confirm your new password');
            return false;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError('New passwords do not match');
            return false;
        }

        if (formData.oldPassword === formData.newPassword) {
            setError('New password cannot be the same as current password');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            console.log('Changing password for user:', user?.email);

            const passwordData = {
                oldPassword: formData.oldPassword,
                newPassword: formData.newPassword,
                newPasswordRepeat: formData.confirmPassword
            };

            const response = await fetch(`http://localhost:8081/api/public/user/changePassword?email=${encodeURIComponent(user?.email)}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(passwordData)
            });

            if (!response.ok) {
                const errorData = await response.text();
                console.error('Error response:', errorData);
                throw new Error(errorData || 'Failed to change password');
            }

            const result = await response.text();
            console.log('Password change response:', result);

            setSuccess('Password changed successfully!');
            setSnackbar({
                open: true,
                message: 'Password updated successfully!',
                severity: 'success'
            });

            // Clear form
            setFormData({
                oldPassword: '',
                newPassword: '',
                confirmPassword: ''
            });

        } catch (err) {
            console.error('Password change error:', err);

            let errorMessage = err.message;

            if (errorMessage.includes('Invalid old password') ||
                errorMessage.includes('Old password is incorrect')) {
                errorMessage = 'Current password is incorrect';
            } else if (errorMessage.includes('new password cannot be the same')) {
                errorMessage = 'New password cannot be the same as current password';
            } else if (errorMessage.includes('Invalid password: password must be contain')) {
                errorMessage = 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
            } else if (errorMessage.includes('Email must be verified')) {
                errorMessage = 'Your email must be verified to change password';
            } else if (errorMessage.includes('400') || errorMessage.includes('Bad Request')) {
                errorMessage = 'Invalid request. Please check your input.';
            }

            setError(errorMessage);
            setSnackbar({
                open: true,
                message: errorMessage,
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            oldPassword: '',
            newPassword: '',
            confirmPassword: ''
        });
        setError('');
        setSuccess('');
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const getPasswordStrengthColor = () => {
        const score = passwordStrength.score;
        if (score <= 2) return '#f44336'; // Weak - Red
        if (score === 3) return '#ff9800'; // Medium - Orange
        if (score === 4) return '#4caf50'; // Strong - Green
        return '#4caf50'; // Very Strong - Green
    };

    const getPasswordStrengthText = () => {
        const score = passwordStrength.score;
        if (score <= 2) return 'Weak';
        if (score === 3) return 'Medium';
        if (score === 4) return 'Strong';
        return 'Very Strong';
    };

    if (!user) {
        return (
            <Box sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#F5F5F7'
            }}>
                <CircularProgress sx={{ color: '#667EEA' }} />
            </Box>
        );
    }

    return (
        <Box sx={{
            minHeight: '100vh',
            background: '#F5F5F7',
            color: '#333333',
            fontFamily: "'Inter', sans-serif",
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated Background */}
            <Box
                sx={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 0,
                    background: `
                        radial-gradient(
                            circle at ${backgroundPosition.x * 100}% ${backgroundPosition.y * 100}%,
                            ${alpha('#667EEA', 0.15)} 0%,
                            transparent 50%
                        ),
                        radial-gradient(
                            circle at ${100 - backgroundPosition.x * 100}% ${100 - backgroundPosition.y * 100}%,
                            ${alpha('#9F7AEA', 0.15)} 0%,
                            transparent 50%
                        ),
                        #F5F5F7
                    `,
                    transition: 'background 0.3s ease-out'
                }}
            />

            {/* Floating particles */}
            <Box
                sx={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 0,
                    pointerEvents: 'none',
                    opacity: isInputFocused ? 0.5 : 0.6,
                    transition: 'opacity 0.3s ease'
                }}
            >
                {[...Array(20)].map((_, i) => (
                    <Box
                        key={i}
                        sx={{
                            position: 'absolute',
                            width: '3px',
                            height: '3px',
                            background: i % 2 === 0 ? alpha('#667EEA', 0.5) : alpha('#9F7AEA', 0.5),
                            borderRadius: '50%',
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: `float ${15 + Math.random() * 10}s infinite ${i * 0.5}s ease-in-out`,
                            boxShadow: `0 0 15px ${i % 2 === 0 ? alpha('#667EEA', 0.5) : alpha('#9F7AEA', 0.5)}`
                        }}
                    />
                ))}
            </Box>

            {/* CSS for animations */}
            <style>
                {`
                @keyframes float {
                    0%, 100% { transform: translateY(0) translateX(0); }
                    25% { transform: translateY(-20px) translateX(10px); }
                    50% { transform: translateY(-40px) translateX(-10px); }
                    75% { transform: translateY(-20px) translateX(10px); }
                }
                
                @keyframes pulse {
                    0%, 100% { opacity: 0.5; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.1); }
                }
                `}
            </style>

            {/* Header - Same as HomePage */}
            <Box
                component="header"
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 1000,
                    backgroundColor: alpha('#F5F5F7', 0.95),
                    backdropFilter: 'blur(10px)',
                    borderBottom: '1px solid rgba(0, 0, 0, 0.1)'
                }}
            >
                <Box sx={{ padding: '0 24px' }}>
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        height: '80px',
                        maxWidth: '1280px',
                        margin: '0 auto'
                    }}>
                        {/* Logo */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Box
                                onClick={handleHomeClick}
                                sx={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    animation: isInputFocused ? 'none' : 'pulse 3s infinite',
                                    cursor: 'pointer',
                                    transition: 'transform 0.3s ease',
                                    '&:hover': {
                                        transform: 'scale(1.1)'
                                    }
                                }}
                            >
                                <CreateIcon sx={{ color: 'white', fontSize: 24 }} />
                            </Box>
                            <Typography
                                variant="h6"
                                onClick={handleHomeClick}
                                sx={{
                                    fontWeight: 700,
                                    background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    cursor: 'pointer',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                LogIx
                            </Typography>
                        </Box>

                        {/* Navigation Links - Same as HomePage */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                            <Button
                                color="inherit"
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#333333',
                                    textTransform: 'uppercase',
                                    '&:hover': {
                                        color: '#667eea',
                                        transform: 'translateY(-2px)'
                                    },
                                    transition: 'all 0.3s ease',
                                    gap: '8px'
                                }}
                                onClick={() => handleScrollToSection('how-it-works')}
                                startIcon={<SchoolIcon sx={{ fontSize: 20 }} />}
                            >
                                HOW IT WORKS
                            </Button>
                            <Button
                                color="inherit"
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#333333',
                                    textTransform: 'uppercase',
                                    '&:hover': {
                                        color: '#667eea',
                                        transform: 'translateY(-2px)'
                                    },
                                    transition: 'all 0.3s ease',
                                    gap: '8px'
                                }}
                                onClick={handleAboutClick}
                                startIcon={<InfoIconNav sx={{ fontSize: 20 }} />}
                            >
                                ABOUT US
                            </Button>
                            <Button
                                color="inherit"
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#4169E1',
                                    textTransform: 'uppercase',
                                    borderBottom: '2px solid #4169E1',
                                    borderRadius: 0,
                                    gap: '8px'
                                }}
                                startIcon={<EditIcon sx={{ fontSize: 20 }} />}
                            >
                                EDITED LOGOS
                            </Button>
                        </Box>

                        {/* User Menu - Language Selector Removed */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {user ? (
                                <>
                                    <IconButton
                                        onClick={handleMenuOpen}
                                        sx={{
                                            color: '#FFFFFF',
                                            background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                            width: '40px',
                                            height: '40px',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #5A67D8 0%, #8B5CF6 100%)',
                                                transform: 'scale(1.05)'
                                            },
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        {userInitial ? (
                                            <Typography sx={{ fontWeight: 600, fontSize: '16px' }}>
                                                {userInitial}
                                            </Typography>
                                        ) : (
                                            <AccountCircleIcon />
                                        )}
                                    </IconButton>
                                    <Menu
                                        anchorEl={anchorEl}
                                        open={Boolean(anchorEl)}
                                        onClose={handleMenuClose}
                                        PaperProps={{
                                            sx: {
                                                backgroundColor: '#FFFFFF',
                                                color: '#333333',
                                                border: '1px solid #E0E0E0',
                                                marginTop: '8px',
                                                minWidth: '150px',
                                                boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                                            }
                                        }}
                                    >
                                        {/* Only Logout option */}
                                        <MenuItem onClick={handleLogout} sx={{ py: 1.5 }}>
                                            <LogoutIcon sx={{ mr: 2, fontSize: '20px', color: '#f44336' }} />
                                            Logout
                                        </MenuItem>
                                    </Menu>
                                </>
                            ) : null}
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* Main Content */}
            <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1, py: 4, mt: 2 }}>
                {/* Profile Content */}
                <Box sx={{ width: '100%' }}>
                    {/* Header - Avatar and User Info */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
                        <Avatar
                            sx={{
                                width: 80,
                                height: 80,
                                background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                fontSize: '32px',
                                fontWeight: 'bold',
                                boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
                            }}
                        >
                            {user?.userName?.charAt(0).toUpperCase() || 'U'}
                        </Avatar>
                        <Box>
                            <Typography variant="h4" sx={{
                                fontSize: { xs: '24px', md: '28px' },
                                fontWeight: 700,
                                color: '#333333',
                                mb: 0.5
                            }}>
                                {user?.userName || 'User'}
                            </Typography>
                            <Typography sx={{
                                color: '#666666',
                                fontSize: '16px'
                            }}>
                                {user?.email || 'user@example.com'}
                            </Typography>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                mt: 1
                            }}>
                                <SecurityIcon sx={{ color: '#667EEA', fontSize: 16 }} />
                                <Typography sx={{
                                    color: '#666666',
                                    fontSize: '12px'
                                }}>
                                    Account Security
                                </Typography>
                            </Box>
                        </Box>
                    </Box>

                    <Divider sx={{ borderColor: '#E0E0E0', mb: 4 }} />

                    {/* Alerts */}
                    {error && (
                        <Fade in={!!error}>
                            <Alert
                                severity="error"
                                icon={<ErrorIcon />}
                                sx={{
                                    mb: 3,
                                    borderRadius: '12px',
                                    bgcolor: '#FED7D7',
                                    color: '#C53030',
                                    border: '1px solid #FEB2B2'
                                }}
                            >
                                {error}
                            </Alert>
                        </Fade>
                    )}

                    {success && (
                        <Fade in={!!success}>
                            <Alert
                                severity="success"
                                icon={<CheckCircleIcon />}
                                sx={{
                                    mb: 3,
                                    borderRadius: '12px',
                                    bgcolor: '#C6F6D5',
                                    color: '#276749',
                                    border: '1px solid #9AE6B4'
                                }}
                            >
                                {success}
                            </Alert>
                        </Fade>
                    )}

                    {/* Security Info */}
                    <Paper
                        sx={{
                            p: 2,
                            mb: 4,
                            background: alpha('#667EEA', 0.08),
                            borderRadius: '12px',
                            border: `1px solid ${alpha('#667EEA', 0.2)}`,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2
                        }}
                    >
                        <InfoIcon sx={{ color: '#667EEA', fontSize: 24 }} />
                        <Typography sx={{ color: '#4A5568', fontSize: '14px' }}>
                            Password must be at least 8 characters long and contain:
                            uppercase, lowercase, number, and special character.
                        </Typography>
                    </Paper>

                    {/* Password Change Form */}
                    <Box component="form" onSubmit={handleSubmit}>
                        <Typography variant="h6" sx={{
                            color: '#333333',
                            fontWeight: 600,
                            mb: 3,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                        }}>
                            <LockIcon sx={{ color: '#667EEA' }} />
                            Change Password
                        </Typography>

                        <Grid container spacing={3}>
                            {/* Current Password */}
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    type={showOldPassword ? 'text' : 'password'}
                                    name="oldPassword"
                                    label="Current Password"
                                    value={formData.oldPassword}
                                    onChange={handleInputChange}
                                    onFocus={handleInputFocus}
                                    onBlur={handleInputBlur}
                                    required
                                    variant="outlined"
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowOldPassword(!showOldPassword)}
                                                    edge="end"
                                                    sx={{ color: '#666666' }}
                                                >
                                                    {showOldPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            background: '#FFFFFF',
                                            color: '#333333',
                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#667EEA',
                                            },
                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#667EEA',
                                            }
                                        },
                                        '& .MuiInputLabel-root': {
                                            color: '#666666',
                                            '&.Mui-focused': {
                                                color: '#667EEA'
                                            }
                                        }
                                    }}
                                />
                            </Grid>

                            {/* New Password */}
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    type={showNewPassword ? 'text' : 'password'}
                                    name="newPassword"
                                    label="New Password"
                                    value={formData.newPassword}
                                    onChange={handleInputChange}
                                    onFocus={handleInputFocus}
                                    onBlur={handleInputBlur}
                                    required
                                    variant="outlined"
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                    edge="end"
                                                    sx={{ color: '#666666' }}
                                                >
                                                    {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            background: '#FFFFFF',
                                            color: '#333333',
                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#667EEA',
                                            },
                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#667EEA',
                                            }
                                        },
                                        '& .MuiInputLabel-root': {
                                            color: '#666666',
                                            '&.Mui-focused': {
                                                color: '#667EEA'
                                            }
                                        }
                                    }}
                                />

                                {/* Password Strength Indicator */}
                                {formData.newPassword && (
                                    <Box sx={{ mt: 2 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography sx={{ color: '#666666', fontSize: '12px' }}>
                                                Password Strength:
                                            </Typography>
                                            <Typography sx={{
                                                color: getPasswordStrengthColor(),
                                                fontSize: '12px',
                                                fontWeight: 600
                                            }}>
                                                {getPasswordStrengthText()}
                                            </Typography>
                                        </Box>
                                        <Box sx={{
                                            width: '100%',
                                            height: '4px',
                                            background: '#E0E0E0',
                                            borderRadius: '2px',
                                            overflow: 'hidden'
                                        }}>
                                            <Box sx={{
                                                width: `${(passwordStrength.score / 5) * 100}%`,
                                                height: '100%',
                                                background: getPasswordStrengthColor(),
                                                transition: 'width 0.3s ease'
                                            }} />
                                        </Box>
                                        <Grid container spacing={1} sx={{ mt: 1 }}>
                                            <Grid item xs={6} md={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Box sx={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        background: passwordStrength.hasMinLength ? '#4CAF50' : '#E0E0E0'
                                                    }} />
                                                    <Typography sx={{ color: '#666666', fontSize: '11px' }}>
                                                        Min 8 chars
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6} md={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Box sx={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        background: passwordStrength.hasUpperCase ? '#4CAF50' : '#E0E0E0'
                                                    }} />
                                                    <Typography sx={{ color: '#666666', fontSize: '11px' }}>
                                                        Uppercase
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6} md={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Box sx={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        background: passwordStrength.hasLowerCase ? '#4CAF50' : '#E0E0E0'
                                                    }} />
                                                    <Typography sx={{ color: '#666666', fontSize: '11px' }}>
                                                        Lowercase
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6} md={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Box sx={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        background: passwordStrength.hasNumber ? '#4CAF50' : '#E0E0E0'
                                                    }} />
                                                    <Typography sx={{ color: '#666666', fontSize: '11px' }}>
                                                        Number
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6} md={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Box sx={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        background: passwordStrength.hasSpecialChar ? '#4CAF50' : '#E0E0E0'
                                                    }} />
                                                    <Typography sx={{ color: '#666666', fontSize: '11px' }}>
                                                        Special char
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                )}
                            </Grid>

                            {/* Confirm Password */}
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    label="Confirm New Password"
                                    value={formData.confirmPassword}
                                    onChange={handleInputChange}
                                    onFocus={handleInputFocus}
                                    onBlur={handleInputBlur}
                                    required
                                    variant="outlined"
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    edge="end"
                                                    sx={{ color: '#666666' }}
                                                >
                                                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            background: '#FFFFFF',
                                            color: '#333333',
                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#667EEA',
                                            },
                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                borderColor: '#667EEA',
                                            }
                                        },
                                        '& .MuiInputLabel-root': {
                                            color: '#666666',
                                            '&.Mui-focused': {
                                                color: '#667EEA'
                                            }
                                        }
                                    }}
                                />
                            </Grid>

                            {/* Action Buttons */}
                            <Grid item xs={12}>
                                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                                    <Button
                                        variant="outlined"
                                        onClick={handleCancel}
                                        startIcon={<CancelIcon />}
                                        disabled={loading}
                                        sx={{
                                            py: 1.5,
                                            px: 3,
                                            borderColor: '#E0E0E0',
                                            color: '#666666',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                borderColor: '#667EEA',
                                                backgroundColor: alpha('#667EEA', 0.05),
                                                color: '#667EEA'
                                            }
                                        }}
                                    >
                                        Reset All
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        disabled={loading}
                                        startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                                        sx={{
                                            py: 1.5,
                                            px: 3,
                                            background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                            borderRadius: '12px',
                                            fontSize: '16px',
                                            fontWeight: 600,
                                            color: '#FFFFFF',
                                            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #5A67D8 0%, #8B5CF6 100%)',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 15px 35px rgba(102, 126, 234, 0.4)'
                                            }
                                        }}
                                    >
                                        {loading ? 'Updating...' : 'Change Password'}
                                    </Button>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>

                    {/* Additional Info */}
                    <Box
                        sx={{
                            mt: 4,
                            p: 2,
                            background: alpha('#667EEA', 0.05),
                            borderRadius: '12px',
                            border: `1px solid ${alpha('#667EEA', 0.2)}`
                        }}
                    >
                        <Typography sx={{
                            color: '#666666',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                        }}>
                            <SecurityIcon sx={{ color: '#667EEA', fontSize: 16 }} />
                            For your security, we recommend using a strong, unique password that you don't use for other services.
                        </Typography>
                    </Box>
                </Box>
            </Container>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbar.severity}
                    sx={{
                        width: '100%',
                        backgroundColor: '#FFFFFF',
                        color: '#333333',
                        border: '1px solid #E0E0E0',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        '& .MuiAlert-icon': {
                            color: snackbar.severity === 'success' ? '#4CAF50' : '#f44336'
                        }
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ProfilePage;
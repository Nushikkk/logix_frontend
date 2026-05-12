import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    TextField,
    Button,
    Typography,
    Box,
    Alert,
    IconButton,
    InputAdornment,
    Fade,
    CircularProgress,
    FormControlLabel,
    Checkbox
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    ArrowBack
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const LogiPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [rememberMe, setRememberMe] = useState(false);

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    // Load remembered email on component mount
    useEffect(() => {
        const rememberedEmail = localStorage.getItem('rememberEmail');
        if (rememberedEmail) {
            setFormData(prev => ({ ...prev, email: rememberedEmail }));
            setRememberMe(true);
        }
    }, []);

    const handleClickShowPassword = () => {
        setShowPassword(!showPassword);
    };

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (error) setError('');
        if (success) setSuccess('');
    };

    const handleRememberMeChange = (event) => {
        setRememberMe(event.target.checked);
        if (!event.target.checked) {
            localStorage.removeItem('rememberEmail');
        }
    };

    const validateForm = () => {
        if (!formData.email.trim()) {
            setError('Email is required');
            return false;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address');
            return false;
        }

        if (!formData.password) {
            setError('Password is required');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault(); // Prevent form refresh
        e.stopPropagation(); // Stop event propagation

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            console.log('Attempting login for:', formData.email);

            const result = await login(formData.email, formData.password);

            console.log('Login result:', result);

            if (result.success) {
                setSuccess(result.message || 'Login successful! Redirecting...');

                // Handle remember me
                if (rememberMe) {
                    localStorage.setItem('rememberEmail', formData.email);
                } else {
                    localStorage.removeItem('rememberEmail');
                }

                // Redirect after successful login (keep success message visible)
                setTimeout(() => {
                    navigate('/', { replace: true });
                }, 2000);
            } else {
                // Display the exact error message from backend
                setError(result.message || 'Invalid email or password. Please try again.');
                setLoading(false); // Stop loading on error
            }
        } catch (err) {
            console.error('Login error:', err);

            // Handle different error types
            if (err.response) {
                const { status, data } = err.response;

                switch (status) {
                    case 400:
                        setError(data?.message || 'Invalid input. Please check your email and password.');
                        break;
                    case 401:
                        setError(data?.message || 'Invalid email or password. Please check your credentials.');
                        break;
                    case 403:
                        setError(data?.message || 'Your account has been locked. Please contact support.');
                        break;
                    case 404:
                        setError(data?.message || 'Account not found. Please sign up first.');
                        break;
                    case 429:
                        setError('Too many failed login attempts. Please try again later.');
                        break;
                    case 500:
                        setError('Server error. Please try again later.');
                        break;
                    default:
                        setError(data?.message || 'Something went wrong. Please try again.');
                }
            } else if (err.request) {
                setError('Network error. Please check your internet connection.');
            } else {
                setError(err.message || 'An unexpected error occurred. Please try again.');
            }
            setLoading(false); // Stop loading on error
        }
        // Don't set loading false here because on success we want to keep loading until redirect
    };

    const handleForgotPassword = (e) => {
        e.preventDefault(); // Prevent any form submission

        if (!formData.email) {
            setError('Please enter your email address first');
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address');
            return;
        }

        // Navigate to forgot password page with email
        navigate('/forgot-password', { state: { email: formData.email } });
    };

    return (
        <div className="login-page-container">
            {/* Background Gradients */}
            <div className="login-gradients">
                <div className="login-ellipse ellipse-right"></div>
                <div className="login-ellipse ellipse-left"></div>
            </div>

            <Box sx={{
                minHeight: '100vh',
                display: 'flex',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Left Side - Image Section */}
                <Box className="login-image-section">
                    {/* Back Button */}
                    <IconButton
                        className="login-back-button"
                        onClick={() => navigate('/')}
                        sx={{
                            position: 'absolute',
                            top: 24,
                            left: 24,
                            zIndex: 10,
                            color: 'white',
                            background: 'rgba(0, 0, 0, 0.3)',
                            '&:hover': {
                                background: 'rgba(0, 0, 0, 0.5)'
                            }
                        }}
                    >
                        <ArrowBack />
                    </IconButton>

                    {/* Image Container */}
                    <Box className="image-container">
                        {/* Your Image */}
                        <img
                            src="/images/login.png"
                            alt="LogoForge Login"
                            className="login-main-image"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://images.unsplash.com/photo-1634942537034-2531766767d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80";
                            }}
                        />

                        {/* Image Overlay for better text visibility */}
                        <Box className="image-overlay"></Box>
                    </Box>

                    {/* Decorative Elements */}
                    <div className="image-decoration-1"></div>
                    <div className="image-decoration-2"></div>
                    <div className="image-decoration-3"></div>
                </Box>

                {/* Right Side - Login Form */}
                <Box className="login-form-section">
                    {/* Logo */}
                    <Box className="login-logo-container">
                        <div className="login-logo-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="white"/>
                                <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2"/>
                                <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2"/>
                            </svg>
                        </div>
                        <Typography variant="h5" className="login-logo-text">
                            LogIx
                        </Typography>
                    </Box>

                    {/* Main Form Container */}
                    <Box className="login-form-container">
                        {/* Alerts - Will stay visible until user dismisses or types */}
                        {error && (
                            <Fade in={!!error} timeout={300}>
                                <Alert
                                    severity="error"
                                    className="login-alert"
                                    onClose={() => setError('')}
                                    sx={{
                                        mb: 3,
                                        borderRadius: '12px',
                                        fontSize: '13px',
                                        '& .MuiAlert-icon': {
                                            alignItems: 'center'
                                        }
                                    }}
                                >
                                    {error}
                                </Alert>
                            </Fade>
                        )}

                        {success && (
                            <Fade in={!!success} timeout={300}>
                                <Alert
                                    severity="success"
                                    className="login-alert"
                                    onClose={() => setSuccess('')}
                                    sx={{
                                        mb: 3,
                                        borderRadius: '12px',
                                        fontSize: '13px',
                                        '& .MuiAlert-icon': {
                                            alignItems: 'center'
                                        }
                                    }}
                                >
                                    {success}
                                </Alert>
                            </Fade>
                        )}

                        {/* Login Form */}
                        <Box component="form" onSubmit={handleSubmit} className="login-form" noValidate>
                            {/* Email Field */}
                            <Box className="form-field-group">
                                <Typography className="form-field-label">
                                    Email Address
                                </Typography>
                                <TextField
                                    fullWidth
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Enter Your Email"
                                    required
                                    variant="outlined"
                                    className="form-input-field"
                                    disabled={loading}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '12px',
                                            '&:hover fieldset': {
                                                borderColor: '#667EEA',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: '#5A67D8',
                                            }
                                        }
                                    }}
                                />
                            </Box>

                            {/* Password Field */}
                            <Box className="form-field-group">
                                <Typography className="form-field-label">
                                    Password
                                </Typography>
                                <TextField
                                    fullWidth
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="Enter Your Password"
                                    required
                                    variant="outlined"
                                    className="form-input-field"
                                    disabled={loading}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label="toggle password visibility"
                                                    onClick={handleClickShowPassword}
                                                    onMouseDown={handleMouseDownPassword}
                                                    edge="end"
                                                    className="password-toggle"
                                                    disabled={loading}
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '12px',
                                            '&:hover fieldset': {
                                                borderColor: '#667EEA',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: '#5A67D8',
                                            }
                                        }
                                    }}
                                />
                            </Box>

                            {/* Remember Me and Forgot Password */}
                            <Box className="form-options">
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={rememberMe}
                                            onChange={handleRememberMeChange}
                                            className="remember-checkbox"
                                            disabled={loading}
                                            sx={{
                                                '&.Mui-checked': {
                                                    color: '#667EEA',
                                                }
                                            }}
                                        />
                                    }
                                    label="Remember me"
                                />

                                <Button
                                    onClick={handleForgotPassword}
                                    className="forgot-password-link"
                                    disabled={loading}
                                    sx={{
                                        color: '#667EEA',
                                        textTransform: 'none',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        '&:hover': {
                                            background: 'transparent',
                                            textDecoration: 'underline'
                                        }
                                    }}
                                >
                                    Forgot Password?
                                </Button>
                            </Box>

                            {/* Login Button */}
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={loading}
                                className="login-submit-button"
                                sx={{
                                    mt: 2,
                                    mb: 2,
                                    background: 'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)',
                                    padding: '12px',
                                    borderRadius: '12px',
                                    fontSize: '16px',
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #5A67D8 0%, #6B46A1 100%)',
                                        transform: 'translateY(-2px)',
                                    },
                                    '&:disabled': {
                                        background: '#E2E8F0',
                                    }
                                }}
                            >
                                {loading ? (
                                    <CircularProgress size={24} sx={{ color: '#FFFFFF' }} />
                                ) : (
                                    'Sign In'
                                )}
                            </Button>

                            {/* Sign Up Link */}
                            <Box className="signup-link-container">
                                <Typography variant="body2" className="signup-text">
                                    Don't have an account?
                                </Typography>
                                <Button
                                    component={Link}
                                    to="/signup"
                                    className="signup-link-button"
                                    disabled={loading}
                                    sx={{
                                        color: '#667EEA',
                                        textTransform: 'none',
                                        fontSize: '14px',
                                        fontWeight: 700,
                                        '&:hover': {
                                            background: 'transparent',
                                            textDecoration: 'underline'
                                        }
                                    }}
                                >
                                    Create Account
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>

            <style>{`
                .login-page-container {
                    position: relative;
                    min-height: 100vh;
                    overflow: hidden;
                    font-family: 'Inter', sans-serif;
                }

                .login-gradients {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    pointer-events: none;
                }

                .login-ellipse {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(100px);
                }

                .ellipse-right {
                    width: 600px;
                    height: 600px;
                    background: rgba(102, 126, 234, 0.3);
                    top: -200px;
                    right: -200px;
                }

                .ellipse-left {
                    width: 500px;
                    height: 500px;
                    background: rgba(118, 75, 162, 0.2);
                    bottom: -200px;
                    left: -200px;
                }

                .login-image-section {
                    flex: 1;
                    position: relative;
                    overflow: hidden;
                    background: linear-gradient(135deg, #667EEA 0%, #764BA2 100%);
                }

                .image-container {
                    position: relative;
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .login-main-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    position: relative;
                    z-index: 1;
                }

                .image-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
                    z-index: 2;
                }

                .image-decoration-1,
                .image-decoration-2,
                .image-decoration-3 {
                    position: absolute;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 50%;
                    z-index: 3;
                }

                .image-decoration-1 {
                    width: 300px;
                    height: 300px;
                    top: 10%;
                    left: -100px;
                }

                .image-decoration-2 {
                    width: 200px;
                    height: 200px;
                    bottom: 15%;
                    right: -50px;
                }

                .image-decoration-3 {
                    width: 150px;
                    height: 150px;
                    top: 60%;
                    left: 20%;
                }

                .login-form-section {
                    width: 500px;
                    background: white;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    padding: 60px 40px;
                    position: relative;
                    z-index: 5;
                }

                .login-logo-container {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 60px;
                }

                .login-logo-icon {
                    width: 40px;
                    height: 40px;
                    background: linear-gradient(135deg, #667EEA 0%, #764BA2 100%);
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .login-logo-text {
                    font-weight: 700;
                    font-size: 24px;
                    background: linear-gradient(135deg, #667EEA 0%, #764BA2 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                .login-form-container {
                    width: 100%;
                    max-width: 400px;
                    margin: 0 auto;
                }

                .form-field-group {
                    margin-bottom: 24px;
                }

                .form-field-label {
                    font-size: 14px;
                    font-weight: 600;
                    color: #4A5568;
                    margin-bottom: 8px;
                    display: block;
                }

                .form-options {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                }

                .signup-link-container {
                    text-align: center;
                    margin-top: 24px;
                    padding-top: 24px;
                    border-top: 1px solid #E2E8F0;
                }

                .signup-text {
                    color: #4A5568;
                    display: inline-block;
                    margin-right: 8px;
                }

                @media (max-width: 968px) {
                    .login-image-section {
                        display: none;
                    }
                    
                    .login-form-section {
                        width: 100%;
                        padding: 40px 20px;
                    }
                }
            `}</style>
        </div>
    );
};

export default LoginPage;
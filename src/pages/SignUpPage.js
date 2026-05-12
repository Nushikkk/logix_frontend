import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
    Checkbox,
    Paper,
    Avatar
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    PersonOutline,
    EmailOutlined,
    LockOutlined,
    HowToRegOutlined,
    Close
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const SignUpPage = ({ isModal = false, onClose, onSwitchToLogin, onSuccess }) => {
    const navigate = useNavigate();
    const { signup } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [acceptTerms, setAcceptTerms] = useState(false);

    const [formData, setFormData] = useState({
        userName: '',
        email: '',
        password: '',
        repeatPassword: ''
    });

    useEffect(() => {
        const rememberedEmail = localStorage.getItem('rememberEmail');
        if (rememberedEmail) {
            setFormData(prev => ({ ...prev, email: rememberedEmail }));
        }
    }, []);

    const handleClickShowPassword = () => {
        setShowPassword(!showPassword);
    };

    const handleClickShowConfirmPassword = () => {
        setShowConfirmPassword(!showConfirmPassword);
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
        setError('');
    };

    const validateForm = () => {
        if (!formData.userName.trim()) {
            setError('Username is required');
            return false;
        }

        if (formData.userName.length < 3) {
            setError('Username must be at least 3 characters');
            return false;
        }

        if (formData.userName.length > 20) {
            setError('Username must be less than 20 characters');
            return false;
        }

        if (!formData.email) {
            setError('Email is required');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address');
            return false;
        }

        if (!formData.email.endsWith('@gmail.com')) {
            setError('Please use a Gmail address (example@gmail.com)');
            return false;
        }

        if (!formData.password) {
            setError('Password is required');
            return false;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return false;
        }

        if (!formData.repeatPassword) {
            setError('Please confirm your password');
            return false;
        }

        if (formData.password !== formData.repeatPassword) {
            setError('Passwords do not match');
            return false;
        }

        if (!acceptTerms) {
            setError('Please accept the terms and conditions');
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

        try {
            const result = await signup(formData);

            if (result.success) {
                setSuccess(result.message || 'Account created! Please check your email for verification code.');

                if (onSuccess) {
                    onSuccess(formData.email);
                } else if (isModal && onClose) {
                    onClose();
                    setTimeout(() => {
                        navigate('/verify-code', {
                            state: {
                                email: formData.email,
                                autoSend: true,
                                fromSignUp: true
                            }
                        });
                    }, 300);
                } else {
                    navigate('/verify-code', {
                        state: {
                            email: formData.email,
                            autoSend: true,
                            fromSignUp: true
                        }
                    });
                }
            } else {
                // Display the exact error message from backend
                console.log('Signup failed with message:', result.message);
                setError(result.message || 'Registration failed. Please try again.');
            }
        } catch (err) {
            console.error('Submit error:', err);
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptTermsChange = (event) => {
        setAcceptTerms(event.target.checked);
    };

    const handleSignInClick = (e) => {
        e.preventDefault();
        if (isModal && onSwitchToLogin) {
            onSwitchToLogin();
        } else if (isModal && onClose) {
            onClose();
            setTimeout(() => navigate('/login'), 100);
        } else {
            navigate('/login');
        }
    };

    const handleClose = () => {
        if (onClose) onClose();
    };

    const inputStyles = {
        '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '12px',
            color: '#2D3748',
            fontSize: '0.95rem',
            transition: 'all 0.3s ease',
            '& fieldset': {
                borderColor: '#E2E8F0',
                borderWidth: '1px'
            },
            '&:hover fieldset': {
                borderColor: '#667EEA',
                borderWidth: '2px'
            },
            '&.Mui-focused fieldset': {
                borderColor: '#5A67D8',
                borderWidth: '2px'
            },
        },
        '& .MuiInputLabel-root': {
            color: '#718096',
            '&.Mui-focused': {
                color: '#5A67D8'
            }
        },
        '& .MuiOutlinedInput-input': {
            padding: '14px 16px',
        }
    };

    return (
        <Box sx={{
            width: '100%',
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            fontFamily: "'Inter', sans-serif",
            py: 4,
            backgroundImage: `url('/images/background2.png')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                zIndex: 1
            }
        }}>
            <Paper
                elevation={0}
                sx={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: '500px',
                    margin: '0 20px',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '32px',
                    padding: { xs: '30px 24px', sm: '40px 32px' },
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    zIndex: 2,
                    animation: 'fadeInUp 0.6s ease-out'
                }}
            >
                {isModal && onClose && (
                    <IconButton
                        onClick={handleClose}
                        sx={{
                            position: 'absolute',
                            right: 16,
                            top: 16,
                            color: '#A0AEC0',
                            zIndex: 10,
                            '&:hover': {
                                color: '#667EEA',
                                backgroundColor: 'rgba(102, 126, 234, 0.1)'
                            },
                            transition: 'all 0.3s ease'
                        }}
                    >
                        <Close />
                    </IconButton>
                )}

                <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Avatar
                        sx={{
                            width: 70,
                            height: 70,
                            margin: '0 auto 16px',
                            background: 'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)',
                            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
                        }}
                    >
                        <HowToRegOutlined sx={{ fontSize: 35 }} />
                    </Avatar>

                    <Typography variant="h4" sx={{
                        fontWeight: 800,
                        fontSize: { xs: '28px', sm: '32px' },
                        background: 'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 1
                    }}>
                        Create Account
                    </Typography>

                    <Typography sx={{
                        color: '#4A5568',
                        fontSize: '15px',
                        fontWeight: 500
                    }}>
                        Sign up to get started with LogIx
                    </Typography>
                </Box>

                {error && (
                    <Fade in={!!error}>
                        <Alert
                            severity="error"
                            sx={{
                                mb: 3,
                                borderRadius: '12px',
                                fontSize: '13px',
                                backgroundColor: '#FED7D7',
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
                            sx={{
                                mb: 3,
                                borderRadius: '12px',
                                fontSize: '13px',
                                backgroundColor: '#C6F6D5',
                                color: '#276749',
                                border: '1px solid #9AE6B4'
                            }}
                        >
                            {success}
                        </Alert>
                    </Fade>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                    <Box sx={{ mb: 3 }}>
                        <Typography sx={{
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#4A5568',
                            mb: 1,
                            ml: 1
                        }}>
                            Username
                        </Typography>
                        <TextField
                            fullWidth
                            type="text"
                            name="userName"
                            value={formData.userName}
                            onChange={handleInputChange}
                            placeholder="Enter your username (3-20 characters)"
                            required
                            variant="outlined"
                            sx={inputStyles}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <PersonOutline sx={{ color: '#A0AEC0', fontSize: 20 }} />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Box>

                    <Box sx={{ mb: 3 }}>
                        <Typography sx={{
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#4A5568',
                            mb: 1,
                            ml: 1
                        }}>
                            Email Address
                        </Typography>
                        <TextField
                            fullWidth
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="example@gmail.com"
                            required
                            variant="outlined"
                            sx={inputStyles}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailOutlined sx={{ color: '#A0AEC0', fontSize: 20 }} />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Typography sx={{
                            fontSize: '12px',
                            color: '#A0AEC0',
                            mt: 1,
                            ml: 1
                        }}>
                            Must be a Gmail address
                        </Typography>
                    </Box>

                    <Box sx={{ mb: 3 }}>
                        <Typography sx={{
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#4A5568',
                            mb: 1,
                            ml: 1
                        }}>
                            Password
                        </Typography>
                        <TextField
                            fullWidth
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder="Minimum 6 characters"
                            required
                            variant="outlined"
                            sx={inputStyles}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockOutlined sx={{ color: '#A0AEC0', fontSize: 20 }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={handleClickShowPassword}
                                            onMouseDown={handleMouseDownPassword}
                                            edge="end"
                                            sx={{ color: '#A0AEC0' }}
                                        >
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Typography sx={{
                            fontSize: '12px',
                            color: '#A0AEC0',
                            mt: 1,
                            ml: 1
                        }}>
                            Password must be at least 6 characters long
                        </Typography>
                    </Box>

                    <Box sx={{ mb: 3 }}>
                        <Typography sx={{
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#4A5568',
                            mb: 1,
                            ml: 1
                        }}>
                            Confirm Password
                        </Typography>
                        <TextField
                            fullWidth
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="repeatPassword"
                            value={formData.repeatPassword}
                            onChange={handleInputChange}
                            placeholder="Confirm your password"
                            required
                            variant="outlined"
                            sx={inputStyles}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockOutlined sx={{ color: '#A0AEC0', fontSize: 20 }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={handleClickShowConfirmPassword}
                                            onMouseDown={handleMouseDownPassword}
                                            edge="end"
                                            sx={{ color: '#A0AEC0' }}
                                        >
                                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={acceptTerms}
                                    onChange={handleAcceptTermsChange}
                                    sx={{
                                        color: '#CBD5E0',
                                        '&.Mui-checked': {
                                            color: '#667EEA',
                                        },
                                        '& .MuiSvgIcon-root': {
                                            fontSize: 20
                                        }
                                    }}
                                />
                            }
                            label={
                                <Typography sx={{
                                    color: '#4A5568',
                                    fontSize: '14px',
                                    fontWeight: 500
                                }}>
                                    I agree to the{' '}
                                    <Box
                                        component="span"
                                        sx={{
                                            color: '#667EEA',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            '&:hover': {
                                                textDecoration: 'underline'
                                            }
                                        }}
                                    >
                                        Terms of Service
                                    </Box>{' '}
                                    and{' '}
                                    <Box
                                        component="span"
                                        sx={{
                                            color: '#667EEA',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            '&:hover': {
                                                textDecoration: 'underline'
                                            }
                                        }}
                                    >
                                        Privacy Policy
                                    </Box>
                                </Typography>
                            }
                        />
                    </Box>

                    <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{
                            background: 'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)',
                            color: '#FFFFFF',
                            padding: '14px',
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: 700,
                            textTransform: 'none',
                            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #5A67D8 0%, #6B46A1 100%)',
                                transform: 'translateY(-2px)',
                                boxShadow: '0 15px 35px rgba(102, 126, 234, 0.4)'
                            },
                            '&:disabled': {
                                background: '#E2E8F0',
                                color: '#A0AEC0',
                                boxShadow: 'none'
                            },
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {loading ? (
                            <CircularProgress size={24} sx={{ color: '#FFFFFF' }} />
                        ) : (
                            'Create Account'
                        )}
                    </Button>

                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                        mt: 4,
                        pt: 3,
                        borderTop: '1px solid #E2E8F0'
                    }}>
                        <Typography sx={{
                            color: '#4A5568',
                            fontSize: '15px',
                            fontWeight: 500
                        }}>
                            Already have an account?
                        </Typography>
                        <Button
                            onClick={handleSignInClick}
                            sx={{
                                color: '#667EEA',
                                textTransform: 'none',
                                fontSize: '15px',
                                fontWeight: 700,
                                padding: 0,
                                minWidth: 'auto',
                                '&:hover': {
                                    background: 'transparent',
                                    textDecoration: 'underline'
                                }
                            }}
                        >
                            Sign In
                        </Button>
                    </Box>
                </Box>
            </Paper>

            <style>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </Box>
    );
};

export default SignUpPage;
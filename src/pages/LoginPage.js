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
    FormHelperText,
    Paper,
    Avatar
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    LockOutlined,
    EmailOutlined,
    Close
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const LoginPage = ({ isModal = false, onClose, onSwitchToSignup }) => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [isNotRobot, setIsNotRobot] = useState(false);
    const [robotError, setRobotError] = useState(false);

    const [fieldErrors, setFieldErrors] = useState({
        email: '',
        password: ''
    });

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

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

        if (fieldErrors[name]) {
            setFieldErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }

        if (error) {
            setError('');
        }
        setRobotError(false);
    };

    const handleRememberMeChange = (event) => {
        setRememberMe(event.target.checked);
        if (event.target.checked && formData.email) {
            localStorage.setItem('rememberEmail', formData.email);
        } else {
            localStorage.removeItem('rememberEmail');
        }
    };

    const handleSignUpClick = (e) => {
        e.preventDefault();
        if (isModal && onSwitchToSignup) {
            onSwitchToSignup();
        } else if (isModal && onClose) {
            onClose();
            setTimeout(() => navigate('/signup'), 100);
        } else {
            navigate('/signup');
        }
    };

    const handleForgotPassword = () => {
        if (!formData.email) {
            setFieldErrors(prev => ({ ...prev, email: 'Please enter your email address first' }));
            setError('Please enter your email address first');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setFieldErrors(prev => ({ ...prev, email: 'Please enter a valid email address' }));
            setError('Please enter a valid email address');
            return;
        }

        if (isModal && onClose) {
            onClose();
            setTimeout(() => navigate('/forgot-password', {
                state: { email: formData.email }
            }), 100);
        } else {
            navigate('/forgot-password', {
                state: { email: formData.email }
            });
        }
    };

    const validateForm = () => {
        let isValid = true;
        const newFieldErrors = {
            email: '',
            password: ''
        };

        if (!formData.email) {
            newFieldErrors.email = 'Email is required';
            isValid = false;
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                newFieldErrors.email = 'Please enter a valid email address';
                isValid = false;
            }
        }

        if (!formData.password) {
            newFieldErrors.password = 'Password is required';
            isValid = false;
        }

        if (!isNotRobot) {
            setRobotError(true);
            isValid = false;
        }

        setFieldErrors(newFieldErrors);

        if (!isValid) {
            if (!isNotRobot) {
                setError('Please confirm that you are not a robot');
            } else if (newFieldErrors.email) {
                setError(newFieldErrors.email);
            } else if (newFieldErrors.password) {
                setError(newFieldErrors.password);
            }
        } else {
            setError('');
        }

        return isValid;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        console.log('🔵 Form submitted');

        setSuccess('');
        setRobotError(false);

        if (!validateForm()) {
            console.log('🔴 Validation failed, modal stays open');
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            const result = await login(formData.email, formData.password);
            console.log('📡 Login result:', result);

            if (result.success) {
                console.log('✅ SUCCESS - will close modal in 2 seconds');
                setSuccess(result.message || 'Login successful! Redirecting...');
                setError('');

                if (rememberMe) {
                    localStorage.setItem('rememberEmail', formData.email);
                } else {
                    localStorage.removeItem('rememberEmail');
                }

                if (result.user) {
                    localStorage.setItem('user', JSON.stringify(result.user));
                }

                if (isModal && onClose) {
                    setTimeout(() => {
                        console.log('🚪 Closing modal after success');
                        onClose();
                    }, 2000);
                }

                setTimeout(() => {
                    navigate('/', { replace: true });
                }, 2000);
            } else {
                console.log('❌ ERROR - modal WILL NOT close');
                setError(result.message || 'Invalid email or password. Please try again.');
                setLoading(false);
            }
        } catch (err) {
            console.log('❌ CATCH ERROR - modal WILL NOT close');
            console.error('Login error:', err);

            let errorMessage = 'Something went wrong. Please try again.';

            if (err.response?.data) {
                if (typeof err.response.data === 'string') {
                    errorMessage = err.response.data;
                } else if (err.response.data.message) {
                    errorMessage = err.response.data.message;
                }
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
            setLoading(false);
        }
    };

    const handleClose = () => {
        console.log('🟢 Manual close button clicked');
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
            '&.Mui-error fieldset': {
                borderColor: '#F56565'
            }
        },
        '& .MuiInputLabel-root': {
            color: '#718096',
            '&.Mui-focused': {
                color: '#5A67D8'
            },
            '&.Mui-error': {
                color: '#F56565'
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
                    maxWidth: '480px',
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
                        <LockOutlined sx={{ fontSize: 35 }} />
                    </Avatar>

                    <Typography variant="h4" sx={{
                        fontWeight: 800,
                        fontSize: { xs: '28px', sm: '32px' },
                        background: 'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 1
                    }}>
                        Welcome Back
                    </Typography>

                    <Typography sx={{
                        color: '#4A5568',
                        fontSize: '15px',
                        fontWeight: 500
                    }}>
                        Sign in to continue to your account
                    </Typography>
                </Box>

                {error && (
                    <Fade in={!!error}>
                        <Alert
                            severity="error"
                            onClose={() => setError('')}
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
                            onClose={() => setSuccess('')}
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

                <Box component="form" onSubmit={handleSubmit} noValidate>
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
                            placeholder="Enter your email"
                            variant="outlined"
                            error={!!fieldErrors.email}
                            helperText={fieldErrors.email}
                            sx={inputStyles}
                            disabled={loading}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailOutlined sx={{ color: fieldErrors.email ? '#F56565' : '#A0AEC0', fontSize: 20 }} />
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
                            Password
                        </Typography>
                        <TextField
                            fullWidth
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder="Enter your password"
                            variant="outlined"
                            error={!!fieldErrors.password}
                            helperText={fieldErrors.password}
                            sx={inputStyles}
                            disabled={loading}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockOutlined sx={{ color: fieldErrors.password ? '#F56565' : '#A0AEC0', fontSize: 20 }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={handleClickShowPassword}
                                            onMouseDown={handleMouseDownPassword}
                                            edge="end"
                                            sx={{ color: '#A0AEC0' }}
                                            disabled={loading}
                                        >
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Box>

                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                        mb: 2
                    }}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={rememberMe}
                                    onChange={handleRememberMeChange}
                                    disabled={loading}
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
                                    Remember me
                                </Typography>
                            }
                        />

                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={isNotRobot}
                                    onChange={(e) => {
                                        setIsNotRobot(e.target.checked);
                                        setRobotError(false);
                                        setError('');
                                    }}
                                    disabled={loading}
                                    sx={{
                                        color: robotError ? '#FC8181' : '#CBD5E0',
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
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Typography sx={{
                                        color: robotError ? '#C53030' : '#4A5568',
                                        fontSize: '14px',
                                        fontWeight: 500
                                    }}>
                                        I am not a robot
                                    </Typography>
                                    <Box
                                        component="span"
                                        sx={{
                                            fontSize: '18px',
                                            animation: isNotRobot ? 'none' : 'pulse 2s infinite'
                                        }}
                                    >
                                        🤖
                                    </Box>
                                </Box>
                            }
                        />
                    </Box>

                    {robotError && (
                        <FormHelperText error sx={{ mb: 2, ml: 1 }}>
                            Please confirm you are not a robot
                        </FormHelperText>
                    )}

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                        <Button
                            onClick={handleForgotPassword}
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
                            'Sign In'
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
                            Don't have an account?
                        </Typography>
                        <Button
                            onClick={handleSignUpClick}
                            disabled={loading}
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
                            Sign Up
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
                
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.2); }
                }
            `}</style>
        </Box>
    );
};

export default LoginPage;
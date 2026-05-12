import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    TextField,
    Button,
    Typography,
    Box,
    Alert,
    Fade,
    CircularProgress,
    Paper,
    Avatar,
    Backdrop,
    IconButton
} from '@mui/material';
import {
    MarkEmailReadOutlined,
    Close
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const VerifyCodePage = ({ isModal = false, onClose, email: propEmail }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { verifyEmail } = useAuth();

    const [pin, setPin] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [countdown, setCountdown] = useState(120);
    const [resendAttempts, setResendAttempts] = useState(0);
    const MAX_RESEND_ATTEMPTS = 3;
    const [isAutoResending, setIsAutoResending] = useState(false);

    const email = propEmail || location.state?.email || localStorage.getItem('verificationEmail') || '';

    useEffect(() => {
        if (!email && !isModal) {
            navigate('/signup');
        } else if (email && !isModal) {
            localStorage.setItem('verificationEmail', email);
        }

        if (location.state?.autoSend) {
            handleManualResendCode();
        }
    }, [email, location.state, isModal, navigate]);

    useEffect(() => {
        if (email) {
            const savedAttempts = localStorage.getItem(`resendAttempts_${email}`);
            if (savedAttempts) {
                setResendAttempts(parseInt(savedAttempts, 10));
            }

            const attempts = savedAttempts ? parseInt(savedAttempts, 10) : 0;
            if (attempts >= MAX_RESEND_ATTEMPTS) {
                handleMaxAttemptsReached();
            }
        }
    }, [email]);

    useEffect(() => {
        if (countdown === 0 && resendAttempts < MAX_RESEND_ATTEMPTS && !isAutoResending) {
            handleAutoResendCode();
        }
    }, [countdown]);

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => {
                setCountdown(countdown - 1);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const handleMaxAttemptsReached = () => {
        setError('Maximum verification attempts reached. Redirecting to signup...');

        localStorage.removeItem('verificationEmail');
        localStorage.removeItem(`resendAttempts_${email}`);

        if (isModal && onClose) {
            setTimeout(() => {
                onClose();
            }, 2000);
        } else {
            setTimeout(() => {
                navigate('/signup', {
                    state: {
                        message: 'Maximum verification attempts reached. Please sign up again.'
                    }
                });
            }, 2000);
        }
    };

    const handleAutoResendCode = async () => {
        if (resendAttempts >= MAX_RESEND_ATTEMPTS) {
            handleMaxAttemptsReached();
            return;
        }

        setIsAutoResending(true);

        try {
            const newAttempts = resendAttempts + 1;
            setResendAttempts(newAttempts);
            localStorage.setItem(`resendAttempts_${email}`, newAttempts.toString());

            const response = await fetch('/api/public/user/resend-verification', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            if (!response.ok) {
                throw new Error('Failed to resend code');
            }

            setSuccess(`New verification code sent automatically (Attempt ${newAttempts}/${MAX_RESEND_ATTEMPTS})`);
            setCountdown(120);
            setPin(['', '', '', '', '', '']);

            if (newAttempts === MAX_RESEND_ATTEMPTS) {
                setError('This is your last attempt. After this, you will be redirected to signup.');
            }

        } catch (err) {
            setError('Failed to auto-resend code. Please try manually.');
        } finally {
            setIsAutoResending(false);
        }
    };

    const handlePinChange = (index, value) => {
        if (value.length <= 1 && /^\d*$/.test(value)) {
            const newPin = [...pin];
            newPin[index] = value;
            setPin(newPin);

            if (value && index < 5) {
                const nextInput = document.getElementById(`pin-input-${index + 1}`);
                if (nextInput) nextInput.focus();
            }

            setError('');
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !pin[index] && index > 0) {
            const prevInput = document.getElementById(`pin-input-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text');
        const numbers = pastedData.replace(/\D/g, '').split('').slice(0, 6);

        const newPin = [...pin];
        numbers.forEach((num, index) => {
            if (index < 6) {
                newPin[index] = num;
            }
        });
        setPin(newPin);

        const lastFilledIndex = Math.min(numbers.length - 1, 5);
        const lastInput = document.getElementById(`pin-input-${lastFilledIndex}`);
        if (lastInput) lastInput.focus();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const pinCode = pin.join('');
        if (pinCode.length !== 6) {
            setError('Please enter a 6-digit verification code');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const result = await verifyEmail(email, pinCode);

            if (result.success) {
                setSuccess('Email verified successfully! Redirecting to login...');

                localStorage.removeItem('verificationEmail');
                localStorage.removeItem(`resendAttempts_${email}`);

                if (isModal && onClose) {
                    setTimeout(() => {
                        onClose();
                    }, 2000);
                } else {
                    setTimeout(() => {
                        navigate('/login', {
                            state: {
                                message: 'Email verified successfully! Please login.',
                                verifiedEmail: email
                            }
                        });
                    }, 2000);
                }
            } else {
                setError(result.message || 'Verification failed. Please try again.');
            }
        } catch (err) {
            setError('Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleManualResendCode = async () => {
        if (resendAttempts >= MAX_RESEND_ATTEMPTS) {
            handleMaxAttemptsReached();
            return;
        }

        setResendLoading(true);
        setError('');

        try {
            const newAttempts = resendAttempts + 1;
            setResendAttempts(newAttempts);
            localStorage.setItem(`resendAttempts_${email}`, newAttempts.toString());

            const response = await fetch('/api/public/user/resend-verification', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            if (!response.ok) {
                throw new Error('Failed to resend code');
            }

            setSuccess(`Verification code resent manually (Attempt ${newAttempts}/${MAX_RESEND_ATTEMPTS})`);
            setCountdown(120);
            setPin(['', '', '', '', '', '']);

        } catch (err) {
            setError('Failed to resend code. Please try again.');
        } finally {
            setResendLoading(false);
        }
    };

    const handleClose = () => {
        if (onClose) onClose();
    };

    // For non-modal (full page) mode
    if (!isModal && !email) {
        return (
            <Box sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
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
                <CircularProgress sx={{ color: '#667EEA', zIndex: 2 }} />
            </Box>
        );
    }
    
    return (
        <Box sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
        }}>
            {/* Backdrop for loading */}
            <Backdrop
                sx={{
                    color: '#fff',
                    zIndex: (theme) => theme.zIndex.drawer + 1,
                    backdropFilter: 'blur(5px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    position: 'fixed'
                }}
                open={loading || isAutoResending}
            >
                <CircularProgress sx={{ color: '#667EEA' }} />
            </Backdrop>

            {/* Main Content - Paper with glass effect - exactly like LoginPage */}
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
                {/* Close Button */}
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

                {/* Logo and Header */}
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
                        <MarkEmailReadOutlined sx={{ fontSize: 35 }} />
                    </Avatar>

                    <Typography variant="h4" sx={{
                        fontWeight: 800,
                        fontSize: { xs: '28px', sm: '32px' },
                        background: 'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 1
                    }}>
                        Verify Your Email
                    </Typography>

                    <Typography sx={{
                        color: '#4A5568',
                        fontSize: '15px',
                        fontWeight: 500,
                        mb: 1
                    }}>
                        Enter the 6-digit code sent to
                    </Typography>

                    <Typography sx={{
                        color: '#667EEA',
                        fontSize: '16px',
                        fontWeight: 700,
                        background: 'rgba(102, 126, 234, 0.1)',
                        padding: '8px 16px',
                        borderRadius: '30px',
                        display: 'inline-block'
                    }}>
                        {email}
                    </Typography>
                </Box>

                {/* Attempts counter */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '20px'
                }}>
                    <Typography sx={{
                        color: '#4A5568',
                        fontSize: '14px',
                        padding: '4px 12px',
                        background: 'rgba(102, 126, 234, 0.08)',
                        borderRadius: '16px',
                        border: '1px solid rgba(102, 126, 234, 0.2)',
                        fontWeight: 600
                    }}>
                        Attempts: {resendAttempts}/{MAX_RESEND_ATTEMPTS}
                    </Typography>

                    {resendAttempts < MAX_RESEND_ATTEMPTS && countdown > 0 && (
                        <Typography sx={{
                            color: '#667EEA',
                            fontSize: '13px',
                            fontStyle: 'italic',
                            background: 'rgba(102, 126, 234, 0.05)',
                            padding: '4px 12px',
                            borderRadius: '16px'
                        }}>
                            Next code will be sent automatically in {Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')}
                        </Typography>
                    )}
                </Box>

                {/* Alerts */}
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

                {/* PIN Input Form */}
                <Box component="form" onSubmit={handleSubmit}>
                    {/* PIN Inputs */}
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: { xs: '8px', sm: '12px' },
                        mb: 4,
                        flexWrap: 'wrap'
                    }}>
                        {pin.map((digit, index) => (
                            <TextField
                                key={index}
                                id={`pin-input-${index}`}
                                type="text"
                                inputMode="numeric"
                                value={digit}
                                onChange={(e) => handlePinChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                onPaste={index === 0 ? handlePaste : undefined}
                                disabled={resendAttempts >= MAX_RESEND_ATTEMPTS}
                                inputProps={{
                                    maxLength: 1,
                                    style: {
                                        textAlign: 'center',
                                        fontSize: '24px',
                                        fontWeight: 600,
                                        padding: '12px 4px',
                                        color: '#2D3748'
                                    }
                                }}
                                sx={{
                                    width: { xs: '45px', sm: '56px' },
                                    height: { xs: '45px', sm: '56px' },
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                        borderRadius: '12px',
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
                                            borderWidth: '2px',
                                            boxShadow: '0 0 10px rgba(102, 126, 234, 0.3)'
                                        },
                                    },
                                    '&.Mui-disabled': {
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#EDF2F7',
                                            '& fieldset': {
                                                borderColor: '#CBD5E0'
                                            }
                                        }
                                    }
                                }}
                            />
                        ))}
                    </Box>

                    {/* Verify Email Button */}
                    <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        disabled={loading || pin.join('').length !== 6 || resendAttempts >= MAX_RESEND_ATTEMPTS}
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
                            transition: 'all 0.3s ease',
                            mb: 3
                        }}
                    >
                        {loading ? (
                            <CircularProgress size={24} sx={{ color: '#FFFFFF' }} />
                        ) : (
                            'Verify Email'
                        )}
                    </Button>

                    {/* Manual Resend Section */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 2,
                        pt: 2,
                        borderTop: '1px solid #E2E8F0'
                    }}>
                        <Typography sx={{
                            color: '#4A5568',
                            fontSize: '14px',
                            textAlign: 'center'
                        }}>
                            Didn't receive the code?
                        </Typography>

                        <Button
                            onClick={handleManualResendCode}
                            disabled={resendLoading || resendAttempts >= MAX_RESEND_ATTEMPTS}
                            sx={{
                                color: '#667EEA',
                                textTransform: 'none',
                                fontSize: '15px',
                                fontWeight: 600,
                                padding: '8px 24px',
                                borderRadius: '30px',
                                border: '1px solid #667EEA',
                                '&:hover': {
                                    background: 'rgba(102, 126, 234, 0.1)',
                                    transform: 'translateY(-2px)'
                                },
                                '&:disabled': {
                                    color: '#A0AEC0',
                                    borderColor: '#E2E8F0',
                                    background: 'transparent'
                                },
                                transition: 'all 0.3s ease'
                            }}
                        >
                            {resendLoading ? (
                                <CircularProgress size={20} sx={{ color: '#667EEA' }} />
                            ) : resendAttempts >= MAX_RESEND_ATTEMPTS ? (
                                'Max attempts reached'
                            ) : (
                                'Manual Resend'
                            )}
                        </Button>
                    </Box>
                </Box>

                {/* Info Message */}
                <Box sx={{
                    mt: 3,
                    p: 2,
                    background: 'rgba(102, 126, 234, 0.08)',
                    borderRadius: '12px',
                    border: '1px solid rgba(102, 126, 234, 0.2)'
                }}>
                    <Typography sx={{
                        color: '#4A5568',
                        fontSize: '13px',
                        lineHeight: 1.6,
                        textAlign: 'center'
                    }}>
                        <strong>📧 Auto-Resend Active:</strong> A new code will be automatically sent every 2 minutes.
                        You have <span style={{ color: '#667EEA', fontWeight: 600 }}>{MAX_RESEND_ATTEMPTS - resendAttempts}</span> attempts remaining.
                        {resendAttempts === MAX_RESEND_ATTEMPTS - 1 && ' ⚠️ This is your last attempt!'}
                    </Typography>
                </Box>
            </Paper>

            {/* Animations */}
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

export default VerifyCodePage;
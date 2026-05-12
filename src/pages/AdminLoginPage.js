import React, { useState } from 'react';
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
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const AdminLoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({ email: '', password: '' });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (error) setError('');
    };

    const decodeJWT = (token) => {
        try {
            const payload = token.split('.')[1];
            return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
        } catch (error) {
            return null;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await login(formData.email, formData.password);
            if (result.success) {
                const token = result.user?.token || localStorage.getItem('token');
                const decoded = decodeJWT(token);
                if (decoded?.roles?.includes('ADMIN')) {
                    navigate('/add-logo');
                } else {
                    setError('Admin privileges required.');
                    setTimeout(() => navigate('/'), 3000);
                }
            } else {
                setError(result.message || 'Invalid credentials');
            }
        } catch (err) {
            setError('Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    const inputStyles = {
        '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(30, 30, 46, 0.7)',
            borderRadius: '8px',
            color: '#fff',
            backdropFilter: 'blur(10px)',
            '& fieldset': { border: 'none' },
            '&:hover fieldset': { border: '1px solid #394999' },
            '&.Mui-focused fieldset': { border: '1px solid #5C80F6' },
        },
        '& input::placeholder': { color: '#9CA3AF', opacity: 1 }
    };

    return (
        <Box sx={{
            display: 'flex',
            minHeight: '100vh',
            width: '100vw',
            backgroundImage: "url('/images/backgroud.png')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundAttachment: 'fixed',
            color: '#fff',
            fontFamily: 'Inter, sans-serif',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                zIndex: 0
            }
        }}>
            {/* Logo Top Right - Clickable to go Home */}
            <Box
                onClick={() => navigate('/')}
                sx={{
                    position: 'absolute',
                    top: '40px',
                    right: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    zIndex: 10,
                    cursor: 'pointer',
                    transition: 'transform 0.2s ease, opacity 0.2s ease',
                    '&:hover': {
                        transform: 'scale(1.05)',
                        opacity: 0.9
                    }
                }}
            >
                <Box sx={{
                    width: 32, height: 32,
                    background: 'linear-gradient(135deg, #394999, #5C80F6)',
                    borderRadius: '8px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 15px rgba(57, 73, 153, 0.4)'
                }}>
                    <span style={{ fontSize: '16px', fontWeight: 'bold' }}>✨</span>
                </Box>
                <Typography sx={{
                    fontWeight: 800,
                    fontSize: '1.6rem',
                    letterSpacing: '1px',
                    background: 'linear-gradient(to right, #fff, #D1D5DB)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                }}>
                    Loglx
                </Typography>
            </Box>

            {/* Ձախ մաս - Admin Image */}
            <Box sx={{
                flex: 1.2,
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1
            }}>
                <img
                    src="/images/admin.png"
                    alt="Admin Access"
                    style={{
                        width: '85%',
                        maxWidth: '550px',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0px 20px 40px rgba(0,0,0,0.5))'
                    }}
                />
            </Box>

            {/* Աջ մաս - Form */}
            <Box sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: { xs: '20px', md: '40px', lg: '80px' },
                zIndex: 1,
                backgroundColor: 'rgba(0, 0, 0, 0.1)',
                backdropFilter: 'blur(2px)'
            }}>
                <Box sx={{ maxWidth: '420px', width: '100%', mx: 'auto' }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 1.5, fontSize: { xs: '2.2rem', md: '2.8rem' } }}>
                        Admin Access
                    </Typography>
                    <Typography sx={{ color: '#D1D5DB', mb: 5, fontSize: '1.1rem' }}>
                        Admin privileges required to access this page
                    </Typography>

                    {error && (
                        <Fade in={!!error}>
                            <Alert severity="error" sx={{ mb: 3, borderRadius: '8px', backgroundColor: 'rgba(211, 47, 47, 0.2)', color: '#fff' }}>
                                {error}
                            </Alert>
                        </Fade>
                    )}

                    <form onSubmit={handleSubmit}>
                        <Box sx={{ mb: 3 }}>
                            <Typography sx={{ mb: 1.5, fontWeight: 600, color: '#F3F4F6' }}>Email Address</Typography>
                            <TextField
                                fullWidth
                                name="email"
                                placeholder="Enter Your Email"
                                value={formData.email}
                                onChange={handleInputChange}
                                sx={inputStyles}
                                required
                            />
                        </Box>

                        <Box sx={{ mb: 5 }}>
                            <Typography sx={{ mb: 1.5, fontWeight: 600, color: '#F3F4F6' }}>Password</Typography>
                            <TextField
                                fullWidth
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="Enter Your Password"
                                value={formData.password}
                                onChange={handleInputChange}
                                sx={inputStyles}
                                required
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() => setShowPassword(!showPassword)}
                                                sx={{ color: '#9CA3AF' }}
                                            >
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>

                        <Button
                            fullWidth
                            type="submit"
                            variant="contained"
                            disabled={loading}
                            sx={{
                                py: 2,
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #394999 0%, #5C80F6 100%)',
                                textTransform: 'none',
                                fontSize: '1.1rem',
                                fontWeight: 700,
                                boxShadow: '0 10px 20px rgba(57, 73, 153, 0.3)',
                                '&:hover': {
                                    opacity: 0.9,
                                    transform: 'translateY(-1px)',
                                    boxShadow: '0 12px 25px rgba(57, 73, 153, 0.4)'
                                },
                                transition: 'all 0.2s'
                            }}
                        >
                            {loading ? <CircularProgress size={26} color="inherit" /> : 'Login'}
                        </Button>
                    </form>
                </Box>
            </Box>
        </Box>
    );
};

export default AdminLoginPage;
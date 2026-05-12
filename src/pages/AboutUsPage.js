import React, { useState, useEffect } from 'react';
import {
    Button,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Box,
    IconButton,
    Menu,
    MenuItem,
    Badge,
    Tooltip,
    Avatar,
    Divider,
    Modal,
    Alert,
    Snackbar
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CreateIcon from '@mui/icons-material/Create';
import SearchIcon from '@mui/icons-material/Search';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import SpeedIcon from '@mui/icons-material/Speed';
import PsychologyIcon from '@mui/icons-material/Psychology';
import StorageIcon from '@mui/icons-material/Storage';
import BrushIcon from '@mui/icons-material/Brush';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import StarIcon from '@mui/icons-material/Star';
import SchoolIcon from '@mui/icons-material/School';
import InfoIcon from '@mui/icons-material/Info';
import EditIcon from '@mui/icons-material/Edit';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LoginPage from './LoginPage';
import SignUpPage from './SignUpPage';
import VerifyCodePage from './VerifyCodePage';
import axios from 'axios';

const BUCKET_API_BASE_URL = 'http://localhost:8080/api/public/bucket';
const USER_API_BASE_URL = 'http://localhost:8080/api/public/user';

function AboutUsPage() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { language, t } = useLanguage();
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [likedCount, setLikedCount] = useState(0);
    const [isLikedHovered, setIsLikedHovered] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [userId, setUserId] = useState(null);
    const [isLoadingLikedCount, setIsLoadingLikedCount] = useState(false);
    const [loginModalOpen, setLoginModalOpen] = useState(false);
    const [signupModalOpen, setSignupModalOpen] = useState(false);
    const [verifyModalOpen, setVerifyModalOpen] = useState(false);
    const [verifyEmail, setVerifyEmail] = useState('');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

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

    useEffect(() => {
        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        } else {
            setUserInitial('');
        }
        if (user && user.email) {
            fetchUserIdFromEmail();
        } else {
            setUserId(null);
        }
    }, [user]);

    useEffect(() => {
        if (userId) {
            fetchLikedCount();
        } else {
            setLikedCount(0);
        }
    }, [userId]);

    const fetchUserIdFromEmail = async () => {
        if (!user || !user.email) {
            setUserId(null);
            return;
        }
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
            console.error('Error fetching user by email:', error);
            setUserId(null);
        }
    };

    const fetchLikedCount = async () => {
        if (!userId) {
            setLikedCount(0);
            return;
        }
        setIsLoadingLikedCount(true);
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
            console.error('Error fetching liked items:', error);
            setLikedCount(0);
        } finally {
            setIsLoadingLikedCount(false);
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
        setSnackbar({
            open: true,
            message: t('loggedOut'),
            severity: 'success'
        });
        navigate('/');
    };

    const handleProfile = () => {
        handleMenuClose();
        setSnackbar({
            open: true,
            message: t('profileComingSoon'),
            severity: 'info'
        });
    };

    const handleDashboard = () => {
        handleMenuClose();
        navigate('/dashboard');
    };

    const handleEditedLogos = () => {
        if (!user) {
            setSnackbar({
                open: true,
                message: t('pleaseSignInBrowse'),
                severity: 'warning'
            });
            handleOpenLoginModal();
            return;
        }
        navigate('/my-edited-logos');
    };

    const handleLikedClick = () => {
        if (!user) {
            setSnackbar({
                open: true,
                message: t('pleaseSignInSaved'),
                severity: 'warning'
            });
            handleOpenLoginModal();
            return;
        }
        navigate('/saved-logos');
    };

    const handleNavbarSearchClick = () => {
        if (!user) {
            setSnackbar({
                open: true,
                message: t('pleaseSignInBrowse'),
                severity: 'warning'
            });
            handleOpenLoginModal();
            return;
        }
        navigate('/logos', {
            state: { filters: {} }
        });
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

    const handleOpenLoginModal = () => {
        setLoginModalOpen(true);
    };

    const handleCloseLoginModal = () => {
        setLoginModalOpen(false);
    };

    const handleOpenSignupModal = () => {
        setSignupModalOpen(true);
    };

    const handleCloseSignupModal = () => {
        setSignupModalOpen(false);
    };

    const handleSwitchToSignup = () => {
        handleCloseLoginModal();
        setTimeout(() => {
            handleOpenSignupModal();
        }, 300);
    };

    const handleSwitchToLogin = () => {
        handleCloseSignupModal();
        setTimeout(() => {
            handleOpenLoginModal();
        }, 300);
    };

    const handleSignupSuccess = (email) => {
        handleCloseSignupModal();
        setTimeout(() => {
            setVerifyEmail(email);
            setVerifyModalOpen(true);
        }, 300);
    };

    const handleCloseSnackbar = () => {
        setSnackbar({...snackbar, open: false});
    };

    const features = [
        {
            icon: <SearchIcon sx={{ fontSize: 32 }} />,
            title: "Smart Search",
            description: "Filter logos by category, shape, colors, and style for precise results",
            gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        },
        {
            icon: <ColorLensIcon sx={{ fontSize: 32 }} />,
            title: "Visual Customization",
            description: "Edit and customize logos to match your brand identity perfectly",
            gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
        },
        {
            icon: <SpeedIcon sx={{ fontSize: 32 }} />,
            title: "Lightning Fast",
            description: "Get instant results with our optimized filtering system",
            gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
        },
        {
            icon: <PsychologyIcon sx={{ fontSize: 32 }} />,
            title: "Structured Database",
            description: "Every logo is categorized by key attributes for organized discovery",
            gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
        },
        {
            icon: <StorageIcon sx={{ fontSize: 32 }} />,
            title: "Organized Management",
            description: "Save favorites and maintain design consistency across projects",
            gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
        },
        {
            icon: <BrushIcon sx={{ fontSize: 32 }} />,
            title: "Practical Application",
            description: "Ready-to-use designs for various branding scenarios",
            gradient: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)"
        }
    ];

    const values = [
        {
            title: "Accessibility",
            description: "Making professional logo selection accessible to businesses of all sizes",
            icon: <EmojiObjectsIcon />,
            color: "#667eea"
        },
        {
            title: "Efficiency",
            description: "Streamlining the creative process to save time and resources",
            icon: <TrendingUpIcon />,
            color: "#f093fb"
        },
        {
            title: "Innovation",
            description: "Driven by innovation, we continuously evolve and enhance our platform by leveraging the full potential of modern technologies.",
            icon: <AutoAwesomeIcon />,
            color: "#4facfe"
        },
        {
            title: "Quality",
            description: "Maintaining high standards in every logo and feature we offer",
            icon: <StarIcon />,
            color: "#43e97b"
        }
    ];

    return (
        <div style={{
            position: 'relative',
            minHeight: '100vh',
            backgroundColor: '#F5F5F7',
            color: '#333333',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            overflowX: 'hidden'
        }}>
            {/* Animated Background */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                background: `
                    radial-gradient(
                        circle at ${backgroundPosition.x * 100}% ${backgroundPosition.y * 100}%,
                        rgba(102, 126, 234, ${isInputFocused ? '0.1' : '0.15'}) 0%,
                        transparent 50%
                    ),
                    radial-gradient(
                        circle at ${100 - backgroundPosition.x * 100}% ${100 - backgroundPosition.y * 100}%,
                        rgba(118, 75, 162, ${isInputFocused ? '0.1' : '0.15'}) 0%,
                        transparent 50%
                    ),
                    #F5F5F7
                `,
                transition: isInputFocused ? 'background 0.5s ease-out' : 'background 0.3s ease-out'
            }}/>

            {/* Floating particles */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                pointerEvents: 'none',
                opacity: isInputFocused ? 0.3 : 0.5,
                transition: 'opacity 0.5s ease-out'
            }}>
                {[...Array(15)].map((_, i) => (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            width: '2px',
                            height: '2px',
                            background: `rgba(102, 126, 234, ${isInputFocused ? '0.2' : '0.3'})`,
                            borderRadius: '50%',
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: isInputFocused ? 'none' : `float 20s infinite ${i * 0.3}s ease-in-out`,
                            boxShadow: `0 0 10px rgba(102, 126, 234, ${isInputFocused ? '0.2' : '0.3'})`
                        }}
                    />
                ))}
            </div>

            {/* CSS for animations */}
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) translateX(0); }
                    25% { transform: translateY(-20px) translateX(10px); }
                    50% { transform: translateY(-30px) translateX(-10px); }
                    75% { transform: translateY(-20px) translateX(10px); }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 0.6; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.05); }
                }
                @keyframes slideInLeft {
                    from { opacity: 0; transform: translateX(-30px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(30px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes heartbeat {
                    0% { transform: scale(1); }
                    25% { transform: scale(1.1); }
                    50% { transform: scale(1); }
                    75% { transform: scale(1.1); }
                    100% { transform: scale(1); }
                }
            `}</style>

            {/* Header/Navbar - Same as HomePage */}
            <header style={{
                position: 'sticky',
                top: 0,
                zIndex: 1000,
                backgroundColor: 'rgba(245, 245, 247, 0.95)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(0, 0, 0, 0.1)'
            }}>
                <nav style={{padding: '0 24px'}}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        height: '80px',
                        maxWidth: '1280px',
                        margin: '0 auto'
                    }}>
                        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                animation: isInputFocused ? 'none' : 'pulse 3s infinite',
                                cursor: 'pointer'
                            }} onClick={() => navigate('/')}>
                                <CreateIcon sx={{color: 'white', fontSize: 24}}/>
                            </div>
                            <Typography variant="h6" sx={{
                                fontWeight: 700,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                cursor: 'pointer'
                            }} onClick={() => navigate('/')}>
                                LogIx
                            </Typography>
                        </div>

                        {/* Navigation Links with Icons - ALL CAPS */}
                        <div style={{display: 'flex', alignItems: 'center', gap: '32px'}}>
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
                                    color: '#667eea',
                                    textTransform: 'uppercase',
                                    borderBottom: '2px solid #667eea',
                                    borderRadius: 0,
                                    paddingBottom: '4px',
                                    '&:hover': {
                                        color: '#667eea',
                                        transform: 'translateY(-2px)'
                                    },
                                    transition: 'all 0.3s ease',
                                    gap: '8px'
                                }}
                                onClick={() => navigate('/about')}
                                startIcon={<InfoIcon sx={{ fontSize: 20 }} />}
                            >
                                ABOUT US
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
                                onClick={handleEditedLogos}
                                startIcon={<EditIcon sx={{ fontSize: 20 }} />}
                            >
                                EDITED LOGOS
                            </Button>
                        </div>

                        <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                            {user ? (
                                <>
                                    <Box sx={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                                        {/* Search Button */}
                                        <Tooltip title={t('search')}>
                                            <IconButton
                                                onClick={handleNavbarSearchClick}
                                                sx={{
                                                    color: '#666666',
                                                    '&:hover': {
                                                        color: '#5C80F6',
                                                        backgroundColor: 'rgba(92, 128, 246, 0.1)'
                                                    },
                                                    transition: 'all 0.3s ease'
                                                }}
                                            >
                                                <SearchIcon/>
                                            </IconButton>
                                        </Tooltip>

                                        {/* Liked Icon */}
                                        <IconButton
                                            onClick={handleLikedClick}
                                            onMouseEnter={() => setIsLikedHovered(true)}
                                            onMouseLeave={() => setIsLikedHovered(false)}
                                            sx={{
                                                color: '#333333',
                                                position: 'relative',
                                                '&:hover': {
                                                    color: '#FF69B4',
                                                    transform: 'scale(1.1)',
                                                    animation: 'heartbeat 0.5s ease'
                                                },
                                                transition: 'all 0.3s ease'
                                            }}
                                        >
                                            <Badge
                                                badgeContent={likedCount}
                                                color="primary"
                                                sx={{
                                                    '& .MuiBadge-badge': {
                                                        backgroundColor: '#FF69B4',
                                                        color: '#FFFFFF',
                                                        fontWeight: 'bold',
                                                        fontSize: '12px',
                                                        minWidth: '20px',
                                                        height: '20px',
                                                        borderRadius: '10px',
                                                        top: 5,
                                                        right: 5,
                                                        border: '2px solid #F5F5F7'
                                                    }
                                                }}
                                            >
                                                {isLoadingLikedCount ? (
                                                    <Box sx={{
                                                        width: 28,
                                                        height: 28,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <Typography sx={{fontSize: 12, color: '#666666'}}>
                                                            ...
                                                        </Typography>
                                                    </Box>
                                                ) : likedCount > 0 ? (
                                                    <FavoriteIcon
                                                        sx={{
                                                            fontSize: 28,
                                                            color: isLikedHovered ? '#FF1493' : '#FF69B4'
                                                        }}
                                                    />
                                                ) : (
                                                    <FavoriteBorderIcon
                                                        sx={{
                                                            fontSize: 28,
                                                            color: isLikedHovered ? '#FF69B4' : '#666666'
                                                        }}
                                                    />
                                                )}
                                            </Badge>
                                        </IconButton>

                                        {/* User Profile */}
                                        <IconButton
                                            onClick={handleMenuOpen}
                                            sx={{
                                                color: '#FFFFFF',
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                '&:hover': {
                                                    background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                                                    transform: 'scale(1.05)'
                                                },
                                                transition: 'all 0.3s ease'
                                            }}
                                        >
                                            {userInitial ? (
                                                <Typography sx={{fontWeight: 600, fontSize: '16px'}}>
                                                    {userInitial}
                                                </Typography>
                                            ) : (
                                                <AccountCircleIcon/>
                                            )}
                                        </IconButton>
                                    </Box>
                                    <Menu
                                        anchorEl={anchorEl}
                                        open={Boolean(anchorEl)}
                                        onClose={handleMenuClose}
                                        sx={{
                                            '& .MuiPaper-root': {
                                                backgroundColor: '#FFFFFF',
                                                color: '#333333',
                                                border: '1px solid #E0E0E0',
                                                marginTop: '8px',
                                                minWidth: '220px',
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                            }
                                        }}
                                    >
                                        <MenuItem onClick={handleProfile}>
                                            <PersonIcon sx={{mr: 2, fontSize: '20px', color: '#666666'}}/>
                                            <Typography sx={{color: '#333333'}}>{t('profile')}</Typography>
                                        </MenuItem>
                                        <MenuItem onClick={handleLogout}>
                                            <LogoutIcon sx={{mr: 2, fontSize: '20px', color: '#666666'}}/>
                                            <Typography sx={{color: '#333333'}}>{t('logout')}</Typography>
                                        </MenuItem>
                                    </Menu>
                                </>
                            ) : (
                                <>
                                    <Button
                                        sx={{
                                            fontWeight: 500,
                                            fontSize: '16px',
                                            color: '#333333',
                                            '&:hover': {
                                                backgroundColor: 'rgba(0, 0, 0, 0.05)'
                                            }
                                        }}
                                        onClick={handleOpenLoginModal}
                                    >
                                        {t('signIn')}
                                    </Button>
                                    <Button
                                        variant="contained"
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: '16px',
                                            padding: '12px 24px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            color: '#FFFFFF',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)'
                                            },
                                            transition: 'all 0.3s ease'
                                        }}
                                        onClick={handleOpenSignupModal}
                                    >
                                        {t('getStarted')}
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </nav>
            </header>

            {/* Main Content */}
            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, py: 8 }}>
                {/* Hero Section - Left aligned (without buttons) */}
                <Grid container spacing={6} alignItems="center" sx={{ mb: 12 }}>
                    <Grid item xs={12} md={7}>
                        <Box sx={{ animation: 'slideInLeft 0.8s ease-out' }}>
                            <Typography
                                variant="overline"
                                sx={{
                                    color: '#667eea',
                                    fontWeight: 600,
                                    letterSpacing: 2,
                                    mb: 2,
                                    display: 'block'
                                }}
                            >
                                ABOUT US
                            </Typography>
                            <Typography variant="h1" sx={{
                                fontSize: { xs: '42px', md: '56px' },
                                fontWeight: 800,
                                mb: 3,
                                lineHeight: 1.2
                            }}>
                                We're on a mission to{' '}
                                <span style={{
                                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}>
                                    transform
                                </span>
                                <br />
                                logo discovery
                            </Typography>
                            <Typography variant="h5" sx={{
                                color: '#666666',
                                mb: 4,
                                lineHeight: 1.6,
                                fontSize: '18px',
                                maxWidth: '600px'
                            }}>
                                LogIx is an automated logo selection system designed to simplify and optimize
                                the process of finding the right visual solution for your brand. We understand
                                that traditional logo creation often requires significant time, professional
                                expertise, and financial resources.
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={5}>
                        <Box sx={{
                            animation: 'slideInRight 0.8s ease-out',
                            position: 'relative'
                        }}>
                            <Box sx={{
                                position: 'relative',
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    top: -20,
                                    right: -20,
                                    width: 200,
                                    height: 200,
                                    background: 'radial-gradient(circle, rgba(102,126,234,0.1) 0%, transparent 70%)',
                                    borderRadius: '50%',
                                    zIndex: -1
                                }
                            }}>
                                <Card sx={{
                                    background: 'rgba(255, 255, 255, 0.95)',
                                    backdropFilter: 'blur(10px)',
                                    borderRadius: '24px',
                                    border: '1px solid rgba(0, 0, 0, 0.1)',
                                    boxShadow: '0 30px 60px rgba(0, 0, 0, 0.15)',
                                    overflow: 'hidden'
                                }}>
                                    <CardContent sx={{ p: 4 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                            <Avatar sx={{ bgcolor: '#667eea', width: 56, height: 56 }}>
                                                <RocketLaunchIcon />
                                            </Avatar>
                                            <Box>
                                                <Typography variant="h6" sx={{ fontWeight: 600, color: '#333333' }}>
                                                    Our Mission
                                                </Typography>
                                                <Typography variant="body2" sx={{ color: '#666666' }}>
                                                    Making logo selection smarter
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Typography variant="body1" sx={{
                                            color: '#333333',
                                            lineHeight: 1.8,
                                            fontStyle: 'italic',
                                            borderLeft: '4px solid #667eea',
                                            pl: 2
                                        }}>
                                            "Our mission is to make logo selection faster, smarter, and more accessible —
                                            empowering businesses to build strong visual identities with efficiency and confidence."
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>

                {/* Features Grid */}
                <Box sx={{ mb: 12 }}>
                    <Typography variant="h2" sx={{
                        fontSize: { xs: '32px', md: '40px' },
                        fontWeight: 700,
                        mb: 2
                    }}>
                        What Makes LogIx <span style={{ color: '#667eea' }}>Special</span>
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#666666', fontSize: '18px', mb: 6, maxWidth: '600px' }}>
                        Discover the powerful features that make logo selection effortless and enjoyable.
                    </Typography>

                    <Grid container spacing={4}>
                        {features.map((feature, index) => (
                            <Grid item xs={12} sm={6} md={4} key={index}>
                                <Card sx={{
                                    height: '100%',
                                    background: 'rgba(255, 255, 255, 0.9)',
                                    backdropFilter: 'blur(10px)',
                                    borderRadius: '20px',
                                    border: '1px solid rgba(0, 0, 0, 0.1)',
                                    transition: 'all 0.3s ease',
                                    animation: `fadeInUp 0.6s ${index * 0.1}s ease-out`,
                                    '&:hover': {
                                        transform: 'translateY(-8px)',
                                        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                                        background: 'rgba(255, 255, 255, 1)'
                                    }
                                }}>
                                    <CardContent sx={{ p: 3 }}>
                                        <Box sx={{
                                            width: 60,
                                            height: 60,
                                            borderRadius: '16px',
                                            background: feature.gradient,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mb: 2,
                                            color: 'white'
                                        }}>
                                            {feature.icon}
                                        </Box>
                                        <Typography variant="h6" sx={{
                                            color: '#333333',
                                            fontWeight: 600,
                                            mb: 1
                                        }}>
                                            {feature.title}
                                        </Typography>
                                        <Typography variant="body2" sx={{
                                            color: '#666666',
                                            lineHeight: 1.7
                                        }}>
                                            {feature.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Box>

                {/* Core Values Section */}
                <Box sx={{ mb: 8 }}>
                    <Grid container spacing={6} alignItems="center">
                        <Grid item xs={12} md={5}>
                            <Typography
                                variant="overline"
                                sx={{
                                    color: '#667eea',
                                    fontWeight: 600,
                                    letterSpacing: 2,
                                    mb: 2,
                                    display: 'block'
                                }}
                            >
                                OUR VALUES
                            </Typography>
                            <Typography variant="h2" sx={{
                                fontSize: { xs: '32px', md: '40px' },
                                fontWeight: 700,
                                mb: 3,
                                lineHeight: 1.2
                            }}>
                                Built on a foundation of{' '}
                                <span style={{ color: '#667eea' }}>trust</span> and{' '}
                                <span style={{ color: '#764ba2' }}>excellence</span>
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#666666', fontSize: '18px', lineHeight: 1.8 }}>
                                Our core values guide every decision we make and shape the way we build
                                products that help businesses thrive.
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={7}>
                            <Grid container spacing={3}>
                                {values.map((value, index) => (
                                    <Grid item xs={12} sm={6} key={index}>
                                        <Box sx={{
                                            p: 3,
                                            background: 'rgba(255, 255, 255, 0.9)',
                                            borderRadius: '16px',
                                            border: '1px solid rgba(0, 0, 0, 0.1)',
                                            transition: 'all 0.3s ease',
                                            animation: `fadeInUp 0.6s ${index * 0.1}s ease-out`,
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: '0 15px 30px rgba(0, 0, 0, 0.1)',
                                                background: 'rgba(255, 255, 255, 1)',
                                                borderColor: value.color
                                            }
                                        }}>
                                            <Box sx={{
                                                color: value.color,
                                                mb: 2,
                                                '& svg': { fontSize: 40 }
                                            }}>
                                                {value.icon}
                                            </Box>
                                            <Typography variant="h6" sx={{
                                                color: '#333333',
                                                fontWeight: 600,
                                                mb: 1
                                            }}>
                                                {value.title}
                                            </Typography>
                                            <Typography variant="body2" sx={{
                                                color: '#666666',
                                                lineHeight: 1.7
                                            }}>
                                                {value.description}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        </Grid>
                    </Grid>
                </Box>
            </Container>

            {/* Footer */}
            <Box sx={{
                position: 'relative',
                zIndex: 1,
                py: 4,
                mt: 4,
                borderTop: '1px solid rgba(0, 0, 0, 0.05)',
                background: 'rgba(245, 245, 247, 0.95)',
                backdropFilter: 'blur(10px)'
            }}>
                <Container maxWidth="lg">
                    <Box sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box sx={{
                                width: 36,
                                height: 36,
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <CreateIcon sx={{ color: 'white', fontSize: 20 }} />
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#333333' }}>
                                LogIx
                            </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ color: '#666666' }}>
                            © 2026 LogIx. All rights reserved.
                        </Typography>
                    </Box>
                </Container>
            </Box>

            {/* Modals */}
            <Modal
                open={loginModalOpen}
                onClose={handleCloseLoginModal}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(8px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                }}
            >
                <LoginPage
                    isModal={true}
                    onClose={handleCloseLoginModal}
                    onSwitchToSignup={handleSwitchToSignup}
                />
            </Modal>

            <Modal
                open={signupModalOpen}
                onClose={handleCloseSignupModal}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(8px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                }}
            >
                <SignUpPage
                    isModal={true}
                    onClose={handleCloseSignupModal}
                    onSwitchToLogin={handleSwitchToLogin}
                    onSuccess={handleSignupSuccess}
                />
            </Modal>

            <Modal
                open={verifyModalOpen}
                onClose={() => setVerifyModalOpen(false)}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(8px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                }}
            >
                <VerifyCodePage
                    isModal={true}
                    onClose={() => setVerifyModalOpen(false)}
                    email={verifyEmail}
                />
            </Modal>

            {/* Snackbar */}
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
                            color: snackbar.severity === 'success' ? '#4CAF50' :
                                snackbar.severity === 'error' ? '#F44336' :
                                    snackbar.severity === 'warning' ? '#FF9800' : '#2196F3'
                        }
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
}

export default AboutUsPage;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Box,
    Typography,
    Grid,
    Card,
    CardMedia,
    CardContent,
    CardActions,
    Button,
    Chip,
    IconButton,
    Alert,
    CircularProgress,
    Tooltip,
    Badge,
    Snackbar,
    Paper,
    Menu,
    MenuItem,
    Avatar,
    Divider,
    Modal
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import DownloadIcon from '@mui/icons-material/Download';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import CreateIcon from '@mui/icons-material/Create';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ImageIcon from '@mui/icons-material/Image';
import SchoolIcon from '@mui/icons-material/School';
import InfoIcon from '@mui/icons-material/Info';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { alpha } from '@mui/material/styles';
import LoginPage from './LoginPage';
import SignUpPage from './SignUpPage';
import VerifyCodePage from './VerifyCodePage';
import axios from 'axios';

const BUCKET_API_BASE_URL = 'http://localhost:8081/api/public/bucket';
const USER_API_BASE_URL = 'http://localhost:8081/api/public/user';
const SVG_API_BASE_URL = 'http://localhost:8081/api/svg';
const BASE_URL = 'http://localhost:8081';

const getColorValue = (colorName) => {
    const colorMap = {
        'RED': '#f44336',
        'BLUE': '#2F80ED',
        'YELLOW': '#ffeb3b',
        'GREEN': '#4caf50',
        'BLACK': '#000000',
        'WHITE': '#ffffff',
        'ORANGE': '#ff9800',
        'PURPLE': '#9b51e0',
        'PINK': '#FF69B4',
        'BROWN': '#795548',
        'GRAY': '#9e9e9e',
        'AMBER': '#FFBF00',
        'GOLD': '#FFD700',
        'BRONZE': '#CD7F32',
        'ORANGE_DARK': '#FF8C00',
        'ORANGE_LIGHT': '#FFB347',
        'CORAL': '#FF7F50',
        'PEACH': '#FFE5B4',
        'RED_DARK': '#8B0000',
        'RED_LIGHT': '#FF6666',
        'PINK_DARK': '#FF1493',
        'PINK_LIGHT': '#FFB6C1',
        'MAGENTA': '#FF00FF',
        'PURPLE_DARK': '#4B0082',
        'PURPLE_LIGHT': '#9370DB',
        'VIOLET': '#EE82EE',
        'LAVENDER': '#E6E6FA',
        'INDIGO': '#4B0082',
        'BLUE_DARK': '#00008B',
        'BLUE_LIGHT': '#ADD8E6',
        'NAVY': '#000080',
        'CYAN': '#00FFFF',
        'TEAL': '#008080',
        'TURQUOISE': '#40E0D0',
        'GREEN_DARK': '#006400',
        'GREEN_LIGHT': '#90EE90',
        'LIME': '#00FF00',
        'OLIVE': '#808000',
        'BEIGE': '#F5F5DC',
        'GRAY_DARK': '#404040',
        'GRAY_LIGHT': '#D3D3D3',
        'SILVER': '#C0C0C0'
    };
    return colorMap[colorName] || '#FF69B4';
};

const getTextColor = (backgroundColor) => {
    let r, g, b;
    if (backgroundColor.startsWith('#')) {
        const hex = backgroundColor.substring(1);
        if (hex.length === 3) {
            r = parseInt(hex.charAt(0) + hex.charAt(0), 16);
            g = parseInt(hex.charAt(1) + hex.charAt(1), 16);
            b = parseInt(hex.charAt(2) + hex.charAt(2), 16);
        } else {
            r = parseInt(hex.substring(0, 2), 16);
            g = parseInt(hex.substring(2, 4), 16);
            b = parseInt(hex.substring(4, 6), 16);
        }
    } else {
        return '#000000';
    }
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

const SavedLogosPage = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { t } = useLanguage();

    const [savedLogos, setSavedLogos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userId, setUserId] = useState(null);
    const [loadingUser, setLoadingUser] = useState(true);
    const [removingLogos, setRemovingLogos] = useState({});
    const [generatingSvg, setGeneratingSvg] = useState({});
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });
    const [failedImages, setFailedImages] = useState({});

    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [isLikedHovered, setIsLikedHovered] = useState(false);
    const [likedCount, setLikedCount] = useState(0);
    const [isLoadingLikedCount, setIsLoadingLikedCount] = useState(false);

    const [loginModalOpen, setLoginModalOpen] = useState(false);
    const [signupModalOpen, setSignupModalOpen] = useState(false);
    const [verifyModalOpen, setVerifyModalOpen] = useState(false);
    const [verifyEmail, setVerifyEmail] = useState('');

    useEffect(() => {
        console.log('SavedLogosPage: User changed, clearing state');

        setSavedLogos([]);
        setUserId(null);
        setError('');
        setLikedCount(0);
        setFailedImages({});

        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        } else {
            setUserInitial('');
        }

        if (user && user.email) {
            fetchUserIdFromEmail();
        } else {
            setLoadingUser(false);
            setError('Please login to view favorite logos');
            setTimeout(() => navigate('/'), 2000);
        }
    }, [user, navigate]);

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
        if (userId && !loadingUser) {
            fetchSavedLogos();
            fetchLikedCount();
        }
    }, [userId, loadingUser]);

    const fetchUserIdFromEmail = async () => {
        if (!user || !user.email) {
            console.error('No user or email found');
            setUserId(null);
            setLoadingUser(false);
            return;
        }

        setLoadingUser(true);
        try {
            const token = localStorage.getItem('token');
            const email = user.email;

            console.log('🔍 SavedLogosPage: Fetching user by email:', email);

            const response = await axios.get(`${USER_API_BASE_URL}/get/${encodeURIComponent(email)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && response.data.userId) {
                console.log('✅ Found user ID:', response.data.userId);
                setUserId(response.data.userId);
            } else if (response.data && response.data.id) {
                console.log('✅ Found user ID (id field):', response.data.id);
                setUserId(response.data.id);
            } else {
                console.warn('User data found but no ID property');
                setUserId(null);
            }
        } catch (error) {
            console.error('❌ Error fetching user by email:', error);

            try {
                const token = localStorage.getItem('token');
                if (token) {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    if (payload.userId) {
                        console.log('✅ Found userId from token:', payload.userId);
                        setUserId(payload.userId);
                        return;
                    }
                }
            } catch (tokenError) {
                console.error('Error parsing token:', tokenError);
            }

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

        setIsLoadingLikedCount(true);
        try {
            const token = localStorage.getItem('token');
            console.log('Fetching liked count for user ID:', userId);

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
            } else if (response.status === 404) {
                setLikedCount(0);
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

    const fetchSavedLogos = async () => {
        if (!userId) {
            setError('User ID not found');
            setSavedLogos([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            console.log(`🪣 SavedLogosPage: Fetching favorite logos for user ID: ${userId}`);

            const bucketResponse = await axios.get(`${BUCKET_API_BASE_URL}/user/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (bucketResponse.data && bucketResponse.data.logos) {
                console.log(`✅ Found ${bucketResponse.data.logos.length} favorite logos for user ${userId}`);
                const processedLogos = bucketResponse.data.logos.map(logo => ({
                    ...logo,
                    imageUrl: logo.imageUrl ? logo.imageUrl.split('/').pop() : null
                }));
                setSavedLogos(processedLogos);
            } else {
                console.log('No favorite logos found for user', userId);
                setSavedLogos([]);
            }

        } catch (error) {
            console.error('❌ Error fetching favorite logos:', error);

            if (error.response?.status === 404) {
                setError('No favorite logos found. Like some logos first!');
                setSavedLogos([]);
            } else if (error.response?.status === 401 || error.response?.status === 403) {
                setError('Access denied. Please login again.');
                logout();
                setTimeout(() => navigate('/'), 2000);
            } else {
                setError('Failed to load favorite logos. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const removeLogoFromSaved = async (logoId) => {
        if (!userId || !logoId) {
            showSnackbar('User ID or Logo ID missing', 'error');
            return false;
        }

        setRemovingLogos(prev => ({ ...prev, [logoId]: true }));

        try {
            const token = localStorage.getItem('token');
            const requestBody = {
                userId: userId,
                logoId: logoId
            };

            console.log('📤 Removing logo from favorites:', requestBody);

            const response = await axios.delete(`${BUCKET_API_BASE_URL}/remove-logo`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                data: requestBody
            });

            console.log('✅ Logo removed from favorites:', response.data);

            setSavedLogos(prev => prev.filter(logo => logo.id !== logoId));
            setLikedCount(prev => Math.max(0, prev - 1));

            showSnackbar('Logo removed from favorites', 'info');
            return true;

        } catch (error) {
            console.error('❌ Error removing logo from favorites:', error);

            let errorMessage = 'Failed to remove from favorites';
            if (error.response) {
                if (error.response.status === 404) {
                    errorMessage = 'Logo not found in favorites';
                } else {
                    errorMessage = error.response.data?.message || error.response.data || errorMessage;
                }
            }

            showSnackbar(errorMessage, 'error');
            return false;
        } finally {
            setRemovingLogos(prev => ({ ...prev, [logoId]: false }));
        }
    };

    const handleEditLogo = (logo) => {
        navigate('/edit', {
            state: {
                logoToEdit: logo,
                fromSavedPage: true
            }
        });
    };

    const getImageUrl = (imagePath) => {
        if (!imagePath) return '';
        if (imagePath.startsWith('http')) return imagePath;
        let filename = imagePath;
        if (imagePath.includes('/')) {
            filename = imagePath.substring(imagePath.lastIndexOf('/') + 1);
        }
        return `${BASE_URL}/api/uploads/${filename}`;
    };

    const handleImageError = (logoId, imageUrl) => {
        console.error(`❌ Failed to load image for logo ${logoId}: ${imageUrl}`);
        setFailedImages(prev => ({
            ...prev,
            [logoId]: true
        }));
    };

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({
            open: true,
            message,
            severity
        });
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const handleClearAll = async () => {
        if (!userId || savedLogos.length === 0) return;

        if (!window.confirm(`Are you sure you want to remove all ${savedLogos.length} favorite logos?`)) {
            return;
        }

        try {
            const token = localStorage.getItem('token');

            for (const logo of savedLogos) {
                await removeLogoFromSaved(logo.id);
            }

            setSavedLogos([]);
            setLikedCount(0);
            showSnackbar('All favorite logos cleared successfully', 'success');
        } catch (error) {
            console.error('Error clearing favorite logos:', error);
            showSnackbar('Failed to clear favorite logos', 'error');
        }
    };

    const handleDownloadLogo = async (logo) => {
        try {
            const token = localStorage.getItem('token');
            const imageUrl = getImageUrl(logo.imageUrl);

            if (!imageUrl) {
                showSnackbar('No image available for download', 'error');
                return;
            }

            console.log('Downloading PNG from:', imageUrl);

            const response = await axios.get(imageUrl, {
                responseType: 'blob',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `favorite-logo-${logo.id || 'unknown'}-${logo.category || 'logo'}.png`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            showSnackbar('Logo download started!', 'success');
        } catch (error) {
            console.error('Error downloading logo:', error);
            showSnackbar('Failed to download logo. Image may not be accessible.', 'error');
        }
    };

    const handleGenerateAndDownloadSvg = async (logo) => {
        if (!logo || !logo.id) {
            showSnackbar('Invalid logo data', 'error');
            return;
        }

        setGeneratingSvg(prev => ({ ...prev, [logo.id]: true }));

        try {
            const token = localStorage.getItem('token');
            showSnackbar('Generating SVG...', 'info');

            console.log('🎨 Generating SVG for logo ID:', logo.id);

            const response = await axios.get(`${SVG_API_BASE_URL}/generate/${logo.id}`, {
                responseType: 'blob',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                timeout: 30000
            });

            const contentType = response.headers['content-type'];
            if (!contentType || !contentType.includes('svg')) {
                console.warn('Unexpected content type:', contentType);
                showSnackbar('Error generating SVG', 'error');
                return;
            }

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `favorite-logo-${logo.id}-${logo.category || 'logo'}.svg`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            showSnackbar('SVG generated and downloaded successfully!', 'success');
        } catch (error) {
            console.error('Error generating SVG:', error);

            let errorMessage = 'Failed to generate SVG';
            if (error.response) {
                if (error.response.status === 404) {
                    errorMessage = 'Logo not found';
                } else if (error.response.status === 500) {
                    errorMessage = 'Server error while generating SVG';
                } else {
                    errorMessage = error.response.data?.message || errorMessage;
                }
            } else if (error.request) {
                errorMessage = 'Cannot connect to server';
            }

            showSnackbar(errorMessage, 'error');
        } finally {
            setGeneratingSvg(prev => ({ ...prev, [logo.id]: false }));
        }
    };

    const handleOpenLoginModal = () => setLoginModalOpen(true);
    const handleCloseLoginModal = () => setLoginModalOpen(false);
    const handleOpenSignupModal = () => setSignupModalOpen(true);
    const handleCloseSignupModal = () => setSignupModalOpen(false);
    const handleOpenVerifyModal = (email = '') => {
        setVerifyEmail(email);
        setVerifyModalOpen(true);
    };
    const handleCloseVerifyModal = () => {
        setVerifyModalOpen(false);
        setVerifyEmail('');
    };
    const handleSwitchToSignup = () => {
        handleCloseLoginModal();
        setTimeout(() => handleOpenSignupModal(), 300);
    };
    const handleSwitchToLogin = () => {
        handleCloseSignupModal();
        setTimeout(() => handleOpenLoginModal(), 300);
    };
    const handleSignupSuccess = (email) => {
        handleCloseSignupModal();
        setTimeout(() => handleOpenVerifyModal(email), 300);
    };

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
        showSnackbar('Logged out successfully!', 'success');
        navigate('/');
    };

    const handleProfile = () => {
        handleMenuClose();
        navigate('/profile');
    };

    const handleDashboard = () => {
        handleMenuClose();
        navigate('/');
    };

    const handleLikedClick = () => {
        if (!user) {
            showSnackbar('Please sign in to view saved logos', 'warning');
            handleOpenLoginModal();
            return;
        }
        navigate('/saved-logos');
    };

    const handleNavbarSearchClick = () => {
        if (!user) {
            showSnackbar('Please sign in to search logos', 'warning');
            handleOpenLoginModal();
            return;
        }
        navigate('/logos', {
            state: { filters: {} }
        });
    };

    const handleHomeClick = () => {
        navigate('/');
    };

    const handleAboutClick = () => {
        navigate('/about');
    };

    const handleHowItWorksClick = () => {
        navigate('/');
        setTimeout(() => {
            const section = document.getElementById('how-it-works');
            if (section) section.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleEditedLogosClick = () => {
        if (!user) {
            showSnackbar('Please sign in to view edited logos', 'warning');
            handleOpenLoginModal();
            return;
        }
        navigate('/my-edited-logos');
    };

    const handleInputFocus = () => setIsInputFocused(true);
    const handleInputBlur = () => setIsInputFocused(false);

    const renderColorChip = (color) => {
        const bgColor = getColorValue(color);
        const textColor = getTextColor(bgColor);

        return (
            <Chip
                label={color.replace('_', ' ')}
                size="small"
                sx={{
                    backgroundColor: bgColor,
                    color: textColor,
                    fontWeight: 600,
                    border: color === 'WHITE' ? '1px solid #e0e0e0' : 'none',
                    '& .MuiChip-label': {
                        px: 1,
                        fontSize: '10px'
                    }
                }}
            />
        );
    };

    if (loadingUser) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                bgcolor: '#F5F5F7',
                color: '#333333',
                flexDirection: 'column',
                gap: 2
            }}>
                <CircularProgress sx={{ color: '#667EEA' }} />
                <Typography>Loading your favorite logos...</Typography>
            </Box>
        );
    }

    if (!user) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                bgcolor: '#F5F5F7',
                color: '#333333'
            }}>
                <CircularProgress sx={{ color: '#667EEA' }} />
            </Box>
        );
    }

    const savedLogosCount = Array.isArray(savedLogos) ? savedLogos.length : 0;

    return (
        <div style={{
            position: 'relative',
            minHeight: '100vh',
            backgroundColor: '#F5F5F7',
            color: '#333333',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            overflow: 'hidden'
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
                        rgba(102, 126, 234, ${isInputFocused ? '0.1' : '0.2'}) 0%,
                        transparent 50%
                    ),
                    radial-gradient(
                        circle at ${100 - backgroundPosition.x * 100}% ${100 - backgroundPosition.y * 100}%,
                        rgba(155, 81, 224, ${isInputFocused ? '0.1' : '0.2'}) 0%,
                        transparent 50%
                    ),
                    radial-gradient(
                        circle at 50% 50%,
                        rgba(47, 128, 237, ${isInputFocused ? '0.05' : '0.1'}) 0%,
                        transparent 70%
                    ),
                    #F5F5F7
                `,
                transition: isInputFocused ? 'background 0.5s ease-out' : 'background 0.3s ease-out'
            }} />

            {/* Floating particles */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                pointerEvents: 'none',
                opacity: isInputFocused ? 0.5 : 0.7,
                transition: 'opacity 0.5s ease-out'
            }}>
                {[...Array(15)].map((_, i) => (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            width: '3px',
                            height: '3px',
                            background: `rgba(${i % 3 === 0 ? '102, 126, 234' : i % 3 === 1 ? '155, 81, 224' : '47, 128, 237'}, ${isInputFocused ? '0.3' : '0.5'})`,
                            borderRadius: '50%',
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: isInputFocused ? 'none' : `float 15s infinite ${i * 0.5}s ease-in-out`,
                            boxShadow: `0 0 15px rgba(${i % 3 === 0 ? '102, 126, 234' : i % 3 === 1 ? '155, 81, 224' : '47, 128, 237'}, ${isInputFocused ? '0.3' : '0.5'})`
                        }}
                    />
                ))}
            </div>

            {/* CSS for animations */}
            <style>{`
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
                @keyframes gradient {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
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

            {/* Header/Navbar - Same as HomePage with icons and ALL CAPS */}
            <header style={{
                position: 'sticky',
                top: 0,
                zIndex: 1000,
                backgroundColor: 'rgba(245, 245, 247, 0.95)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(0, 0, 0, 0.1)'
            }}>
                <nav style={{ padding: '0 24px' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        height: '80px',
                        maxWidth: '1280px',
                        margin: '0 auto'
                    }}>
                        {/* Logo Section */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
                            }} onClick={handleHomeClick}>
                                <CreateIcon sx={{ color: 'white', fontSize: 24 }} />
                            </div>
                            <Typography variant="h6" sx={{
                                fontWeight: 700,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                cursor: 'pointer'
                            }} onClick={handleHomeClick}>
                                LogIx
                            </Typography>
                        </div>

                        {/* Navigation Links with Icons - ALL CAPS */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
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
                                onClick={handleHowItWorksClick}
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
                                onClick={handleEditedLogosClick}
                                startIcon={<EditIcon sx={{ fontSize: 20 }} />}
                            >
                                EDITED LOGOS
                            </Button>
                        </div>

                        {/* Right Side - Search, Heart, User Profile */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {user ? (
                                <>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        {/* Search Button */}
                                        <Tooltip title={t('searchLogos')}>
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
                                                <SearchIcon />
                                            </IconButton>
                                        </Tooltip>

                                        {/* Instagram-style Liked Icon */}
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
                                                        <Typography sx={{ fontSize: 12, color: '#666666' }}>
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
                                                <Typography sx={{ fontWeight: 600, fontSize: '16px' }}>
                                                    {userInitial}
                                                </Typography>
                                            ) : (
                                                <AccountCircleIcon />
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
                                            <PersonIcon sx={{ mr: 2, fontSize: '20px', color: '#666666' }} />
                                            <Typography sx={{ color: '#333333' }}>{t('profile')}</Typography>
                                        </MenuItem>
                                        <MenuItem onClick={handleLogout}>
                                            <LogoutIcon sx={{ mr: 2, fontSize: '20px', color: '#666666' }} />
                                            <Typography sx={{ color: '#333333' }}>{t('logout')}</Typography>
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
            <main style={{ position: 'relative', zIndex: 1, paddingTop: '40px' }}>
                <Container maxWidth="xl">
                    {/* Header Section */}
                    <Box sx={{
                        mb: 4,
                        textAlign: 'center',
                        position: 'relative'
                    }}>
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 2,
                            mb: 2
                        }}>
                            {/* Favorite Logo Icon */}
                            <Box sx={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 2,
                                boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
                            }}>
                                <FavoriteIcon sx={{ color: 'white', fontSize: 32 }} />
                            </Box>

                            <Typography variant="h3" sx={{
                                fontWeight: 800,
                                background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                fontSize: { xs: '36px', md: '48px' }
                            }}>
                                Favorite Logos
                            </Typography>

                            <Box sx={{
                                position: 'absolute',
                                right: 0,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1
                            }}>
                                {savedLogos.length > 0 && (
                                    <Tooltip title={`${savedLogos.length} favorite logos`}>
                                        <Badge
                                            badgeContent={savedLogos.length}
                                            color="primary"
                                            sx={{
                                                mr: 2,
                                                '& .MuiBadge-badge': {
                                                    backgroundColor: '#FF69B4',
                                                    color: 'white',
                                                    fontWeight: 'bold'
                                                }
                                            }}
                                        >
                                            <FavoriteIcon sx={{ color: '#FF69B4' }} />
                                        </Badge>
                                    </Tooltip>
                                )}
                            </Box>
                        </Box>

                        <Typography variant="h6" sx={{
                            color: '#666666',
                            fontWeight: 400,
                            fontSize: '20px',
                            mb: 3
                        }}>
                            Your collection of favorite logos
                        </Typography>

                        {savedLogos.length > 0 && (
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 2,
                                flexWrap: 'wrap',
                                mb: 2
                            }}>
                                <Button
                                    variant="outlined"
                                    onClick={handleClearAll}
                                    disabled={savedLogos.length === 0}
                                    sx={{
                                        color: '#F87171',
                                        borderColor: '#F87171',
                                        borderRadius: '12px',
                                        '&:hover': {
                                            backgroundColor: 'rgba(248, 113, 113, 0.1)',
                                            borderColor: '#EF4444'
                                        },
                                        '&:disabled': {
                                            color: '#9CA3AF',
                                            borderColor: '#E0E0E0'
                                        }
                                    }}
                                >
                                    Clear All ({savedLogos.length})
                                </Button>
                            </Box>
                        )}
                    </Box>

                    {/* Error Alert */}
                    {error && (
                        <Alert
                            severity="info"
                            sx={{
                                mb: 3,
                                borderRadius: '12px',
                                backgroundColor: 'rgba(102, 126, 234, 0.08)',
                                border: '1px solid rgba(102, 126, 234, 0.2)',
                                color: '#333333',
                                maxWidth: 600,
                                margin: '0 auto',
                                '& .MuiAlert-icon': {
                                    color: '#667EEA'
                                }
                            }}
                            action={
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={fetchSavedLogos}
                                    sx={{ color: '#667EEA' }}
                                >
                                    Retry
                                </Button>
                            }
                        >
                            {error}
                        </Alert>
                    )}

                    {/* Results Section */}
                    <Box>
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 3,
                            flexWrap: 'wrap',
                            gap: 2
                        }}>
                            <Typography variant="h5" sx={{
                                color: '#333333',
                                fontWeight: 600
                            }}>
                                My Favorite Logos
                                <Typography component="span" sx={{
                                    color: '#667EEA',
                                    ml: 1,
                                    fontSize: '0.875rem'
                                }}>
                                    ({savedLogos.length} liked)
                                </Typography>
                            </Typography>

                            {savedLogos.length > 0 && (
                                <Typography variant="body2" sx={{ color: '#666666' }}>
                                    {savedLogos.length} logos in your favorites
                                </Typography>
                            )}
                        </Box>

                        {loading ? (
                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                                height: '300px',
                                gap: 2
                            }}>
                                <CircularProgress sx={{ color: '#667EEA' }} />
                                <Typography sx={{ color: '#666666' }}>
                                    Loading your favorite logos...
                                </Typography>
                            </Box>
                        ) : savedLogos.length === 0 ? (
                            <Paper sx={{
                                p: 4,
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                backdropFilter: 'blur(15px)',
                                border: '1px solid rgba(0, 0, 0, 0.1)',
                                borderRadius: '16px',
                                maxWidth: 600,
                                margin: '0 auto',
                                textAlign: 'center',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                            }}>
                                <Avatar sx={{
                                    width: 80,
                                    height: 80,
                                    margin: '0 auto 16px',
                                    background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                    boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
                                }}>
                                    <FavoriteIcon sx={{ fontSize: 40, color: '#FFFFFF' }} />
                                </Avatar>
                                <Typography variant="h5" sx={{ color: '#333333', mb: 2, fontWeight: 600 }}>
                                    No Favorite Logos Yet
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#666666', mb: 3 }}>
                                    You haven't liked any logos yet. Browse the logo library and click the like button to add logos to your favorites.
                                </Typography>
                                <Button
                                    variant="contained"
                                    onClick={() => navigate('/logos')}
                                    sx={{
                                        background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                        color: '#FFFFFF',
                                        px: 4,
                                        py: 1.5,
                                        borderRadius: '12px',
                                        fontWeight: 600,
                                        boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #5A67D8 0%, #8B5CF6 100%)',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 15px 35px rgba(102, 126, 234, 0.4)'
                                        }
                                    }}
                                >
                                    Browse Logo Library
                                </Button>
                            </Paper>
                        ) : (
                            <>
                                <Grid container spacing={3}>
                                    {savedLogos.map((logo, index) => {
                                        const imageUrl = getImageUrl(logo.imageUrl);
                                        const isRemoving = removingLogos[logo.id];
                                        const isGeneratingSvg = generatingSvg[logo.id];
                                        const hasImageFailed = failedImages[logo.id];
                                        const hasSvg = !!logo.svgUrl;

                                        return (
                                            <Grid item xs={12} sm={6} md={4} lg={3} key={logo.id || index}>
                                                <Card sx={{
                                                    height: '100%',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                                    border: '2px solid #667EEA',
                                                    borderRadius: '16px',
                                                    transition: 'all 0.3s ease',
                                                    position: 'relative',
                                                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                                                    '&:hover': {
                                                        transform: 'translateY(-8px)',
                                                        boxShadow: '0 20px 40px rgba(102, 126, 234, 0.2)',
                                                        backgroundColor: '#FFFFFF'
                                                    }
                                                }}>
                                                    <Box sx={{
                                                        position: 'relative',
                                                        height: '200px',
                                                        backgroundColor: '#F5F5F7',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        borderRadius: '16px 16px 0 0',
                                                        overflow: 'hidden',
                                                        p: 2
                                                    }}>
                                                        {/* Edit Button - Top Left Corner - Icon only without text */}
                                                        <Tooltip title="Edit Logo">
                                                            <IconButton
                                                                onClick={() => handleEditLogo(logo)}
                                                                sx={{
                                                                    position: 'absolute',
                                                                    top: '10px',
                                                                    left: '10px',
                                                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                                                    color: '#4CAF50',
                                                                    zIndex: 10,
                                                                    border: '1px solid rgba(0,0,0,0.1)',
                                                                    '&:hover': {
                                                                        backgroundColor: '#FFFFFF',
                                                                        transform: 'scale(1.1)',
                                                                        color: '#66BB6A',
                                                                        borderColor: '#4CAF50'
                                                                    },
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                                size="small"
                                                            >
                                                                <EditIcon fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>

                                                        {/* Category Chip - Top Right Corner */}
                                                        <Box sx={{
                                                            position: 'absolute',
                                                            top: '10px',
                                                            right: '10px',
                                                            display: 'flex',
                                                            gap: '4px'
                                                        }}>
                                                            {logo.category && (
                                                                <Chip
                                                                    label={logo.category}
                                                                    size="small"
                                                                    sx={{
                                                                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                                                        color: '#333333',
                                                                        fontSize: '10px',
                                                                        fontWeight: 600,
                                                                        border: '1px solid #E0E0E0'
                                                                    }}
                                                                />
                                                            )}
                                                        </Box>

                                                        {/* SVG Badge if available */}
                                                        {hasSvg && (
                                                            <Box sx={{
                                                                position: 'absolute',
                                                                top: '45px',
                                                                left: '10px',
                                                                zIndex: 10
                                                            }}>
                                                                <Chip
                                                                    label="SVG"
                                                                    size="small"
                                                                    sx={{
                                                                        backgroundColor: '#667EEA',
                                                                        color: 'white',
                                                                        fontWeight: 'bold',
                                                                        fontSize: '10px'
                                                                    }}
                                                                />
                                                            </Box>
                                                        )}

                                                        {imageUrl && !hasImageFailed ? (
                                                            <CardMedia
                                                                component="img"
                                                                image={imageUrl}
                                                                alt={`${logo.category || 'Logo'} #${logo.id || index + 1}`}
                                                                sx={{
                                                                    height: '100%',
                                                                    width: '100%',
                                                                    objectFit: 'contain',
                                                                    transition: 'transform 0.3s ease',
                                                                    '&:hover': {
                                                                        transform: 'scale(1.05)'
                                                                    }
                                                                }}
                                                                onError={(e) => {
                                                                    console.error(`Failed to load image: ${imageUrl}`);
                                                                    e.target.style.display = 'none';
                                                                    handleImageError(logo.id, imageUrl);
                                                                }}
                                                            />
                                                        ) : (
                                                            <Box sx={{
                                                                width: '100%',
                                                                height: '100%',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                backgroundColor: 'rgba(102, 126, 234, 0.05)',
                                                                color: '#667EEA'
                                                            }}>
                                                                <Typography>No Image Available</Typography>
                                                            </Box>
                                                        )}
                                                    </Box>

                                                    <CardContent sx={{ flexGrow: 1, p: 2 }}>
                                                        <Typography variant="h6" sx={{
                                                            color: '#667EEA',
                                                            fontWeight: 600,
                                                            mb: 1,
                                                            fontSize: '1rem',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap'
                                                        }}>
                                                            {logo.category || 'Logo'} #{logo.id || index + 1}
                                                        </Typography>

                                                        {/* Colors */}
                                                        {logo.colors && logo.colors.length > 0 && (
                                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                                                                {logo.colors.slice(0, 3).map((color, colorIndex) => (
                                                                    <Tooltip key={colorIndex} title={color} arrow>
                                                                        <Box>
                                                                            {renderColorChip(color)}
                                                                        </Box>
                                                                    </Tooltip>
                                                                ))}
                                                                {logo.colors.length > 3 && (
                                                                    <Chip
                                                                        label={`+${logo.colors.length - 3}`}
                                                                        size="small"
                                                                        sx={{
                                                                            backgroundColor: '#667EEA',
                                                                            color: 'white',
                                                                            fontSize: '10px'
                                                                        }}
                                                                    />
                                                                )}
                                                            </Box>
                                                        )}

                                                        {/* Metadata */}
                                                        <Box sx={{
                                                            display: 'flex',
                                                            flexWrap: 'wrap',
                                                            gap: 1,
                                                            mt: 'auto',
                                                            fontSize: '11px'
                                                        }}>
                                                            {logo.width && logo.height && (
                                                                <Chip
                                                                    label={`${logo.width}×${logo.height}px`}
                                                                    size="small"
                                                                    variant="outlined"
                                                                    sx={{
                                                                        borderColor: '#E0E0E0',
                                                                        color: '#666666',
                                                                        fontSize: '10px'
                                                                    }}
                                                                />
                                                            )}
                                                            {logo.style && (
                                                                <Chip
                                                                    label={logo.style}
                                                                    size="small"
                                                                    variant="outlined"
                                                                    sx={{
                                                                        borderColor: '#E0E0E0',
                                                                        color: '#666666',
                                                                        fontSize: '10px'
                                                                    }}
                                                                />
                                                            )}
                                                        </Box>
                                                    </CardContent>

                                                    {/* Card Actions - Styled exactly like LogosPage */}
                                                    <CardActions sx={{ p: 2, display: 'flex', gap: 1 }}>
                                                        {/* Remove Button */}
                                                        <Tooltip title="Remove from favorites">
                                                            <Button
                                                                variant="outlined"
                                                                size="small"
                                                                onClick={() => removeLogoFromSaved(logo.id)}
                                                                disabled={isRemoving}
                                                                startIcon={isRemoving ? <CircularProgress size={16} sx={{ color: '#F87171' }} /> : <DeleteIcon />}
                                                                sx={{
                                                                    borderColor: '#F87171',
                                                                    color: '#F87171',
                                                                    '&:hover': {
                                                                        borderColor: '#EF4444',
                                                                        backgroundColor: 'rgba(248, 113, 113, 0.1)',
                                                                        transform: 'translateY(-2px)'
                                                                    },
                                                                    '&:disabled': {
                                                                        borderColor: '#E0E0E0',
                                                                        color: '#9CA3AF'
                                                                    },
                                                                    textTransform: 'none',
                                                                    fontWeight: 600,
                                                                    py: 1.2,
                                                                    flex: 1
                                                                }}
                                                            >
                                                                {isRemoving ? 'Removing' : 'Remove'}
                                                            </Button>
                                                        </Tooltip>

                                                        {/* PNG Download Button - Exactly like LogosPage */}
                                                        <Button
                                                            variant="outlined"
                                                            size="small"
                                                            startIcon={<DownloadIcon />}
                                                            onClick={() => handleDownloadLogo(logo)}
                                                            disabled={!imageUrl || hasImageFailed}
                                                            sx={{
                                                                borderColor: '#5C80F6',
                                                                color: '#5C80F6',
                                                                '&:hover': {
                                                                    borderColor: '#394999',
                                                                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                                                    transform: 'translateY(-2px)'
                                                                },
                                                                textTransform: 'none',
                                                                fontWeight: 600,
                                                                py: 1.2,
                                                                minWidth: '60px',
                                                                flex: 1
                                                            }}
                                                        >
                                                            PNG
                                                        </Button>

                                                        {/* SVG Download Button - Exactly like LogosPage */}
                                                        <Button
                                                            variant="outlined"
                                                            size="small"
                                                            startIcon={isGeneratingSvg ? <CircularProgress size={16} sx={{ color: '#FFA500' }} /> : <InsertDriveFileIcon />}
                                                            onClick={() => handleGenerateAndDownloadSvg(logo)}
                                                            disabled={isGeneratingSvg}
                                                            sx={{
                                                                borderColor: '#FFA500',
                                                                color: '#FFA500',
                                                                '&:hover': {
                                                                    borderColor: '#FF8C00',
                                                                    backgroundColor: 'rgba(255, 165, 0, 0.1)',
                                                                    transform: 'translateY(-2px)'
                                                                },
                                                                textTransform: 'none',
                                                                fontWeight: 600,
                                                                py: 1.2,
                                                                minWidth: '60px',
                                                                flex: 1
                                                            }}
                                                        >
                                                            {isGeneratingSvg ? <CircularProgress size={16} sx={{ color: '#FFA500' }} /> : 'SVG'}
                                                        </Button>
                                                    </CardActions>
                                                </Card>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                            </>
                        )}
                    </Box>
                </Container>
            </main>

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
                onClose={handleCloseVerifyModal}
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
                    onClose={handleCloseVerifyModal}
                    email={verifyEmail}
                />
            </Modal>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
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
};

export default SavedLogosPage;
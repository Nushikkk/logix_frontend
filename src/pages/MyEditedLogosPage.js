import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Box,
    Typography,
    Grid,
    Card,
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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Modal
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import CreateIcon from '@mui/icons-material/Create';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ImageIcon from '@mui/icons-material/Image';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import SchoolIcon from '@mui/icons-material/School';
import InfoIcon from '@mui/icons-material/Info';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { decodeJWT } from '../services/api';
import LoginPage from './LoginPage';
import SignUpPage from './SignUpPage';
import VerifyCodePage from './VerifyCodePage';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081';
const EDITED_LOGOS_API = `${API_BASE_URL}/api/public/edited-logos`;
const USER_API = `${API_BASE_URL}/api/public/user`;
const BUCKET_API_BASE_URL = 'http://localhost:8081/api/public/bucket';

const MyEditedLogosPage = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { t } = useLanguage();

    const [editedLogos, setEditedLogos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userId, setUserId] = useState(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [selectedLogo, setSelectedLogo] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [generatingSvg, setGeneratingSvg] = useState({});
    const [downloadingPng, setDownloadingPng] = useState({});
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [isLikedHovered, setIsLikedHovered] = useState(false);
    const [likedCount, setLikedCount] = useState(0);
    const [isLoadingLikedCount, setIsLoadingLikedCount] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);

    const [loginModalOpen, setLoginModalOpen] = useState(false);
    const [signupModalOpen, setSignupModalOpen] = useState(false);
    const [verifyModalOpen, setVerifyModalOpen] = useState(false);
    const [verifyEmail, setVerifyEmail] = useState('');

    useEffect(() => {
        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        }
    }, [user]);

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
        const getUserIdFromToken = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setError('Please login to view your edited logos');
                    setTimeout(() => navigate('/'), 2000);
                    setLoading(false);
                    return;
                }

                const decoded = decodeJWT(token);
                const email = decoded?.sub;

                if (!email) {
                    setError('Invalid token');
                    setLoading(false);
                    return;
                }

                const response = await axios.get(`${USER_API}/get/${encodeURIComponent(email)}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.data && response.data.userId) {
                    setUserId(response.data.userId);
                } else if (response.data && response.data.id) {
                    setUserId(response.data.id);
                } else {
                    setError('User not found');
                    setLoading(false);
                }
            } catch (error) {
                console.error('Error getting userId:', error);
                setError('Failed to authenticate');
                setLoading(false);
            }
        };

        getUserIdFromToken();
    }, [navigate]);

    useEffect(() => {
        if (userId) {
            fetchEditedLogos();
            fetchLikedCount();
        }
    }, [userId]);

    const getEditedImageUrlForDisplay = (imagePath) => {
        if (!imagePath) return '';
        if (imagePath.startsWith('http')) return imagePath;

        let filename = imagePath;
        if (imagePath.includes('/')) {
            filename = imagePath.substring(imagePath.lastIndexOf('/') + 1);
        }

        return `${API_BASE_URL}/uploads/edited-logos/${filename}`;
    };

    const fetchEditedLogos = async () => {
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            console.log(`🪣 Fetching edited logos for user ID: ${userId}`);

            const response = await axios.get(`${EDITED_LOGOS_API}/user/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.data && response.data.editedLogos) {
                console.log(`✅ Found ${response.data.editedLogos.length} edited logos`);

                if (response.data.editedLogos.length > 0) {
                    const firstLogo = response.data.editedLogos[0];
                    console.log('📸 First logo metadata:', {
                        id: firstLogo.id,
                        imageOpacity: firstLogo.imageOpacity,
                        imageX: firstLogo.imageX,
                        imageY: firstLogo.imageY,
                        flip: firstLogo.flip,
                        filter: firstLogo.filter,
                        brightness: firstLogo.brightness,
                        contrast: firstLogo.contrast,
                        saturation: firstLogo.saturation,
                        logoImageUrl: firstLogo.logoImageUrl
                    });
                }

                const processedLogos = response.data.editedLogos.map(logo => {
                    const processedLogo = { ...logo };
                    if (logo.generatedImagePath) {
                        processedLogo.displayImageUrl = getEditedImageUrlForDisplay(logo.generatedImagePath);
                    }
                    return processedLogo;
                });

                setEditedLogos(processedLogos);
            } else {
                setEditedLogos([]);
            }
        } catch (error) {
            console.error('❌ Error fetching edited logos:', error);
            if (error.response?.status === 404) {
                setError('No edited logos found. Edit some logos first!');
            } else {
                setError('Failed to load edited logos');
            }
            setEditedLogos([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchLikedCount = async () => {
        if (!userId) return;
        setIsLoadingLikedCount(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${BUCKET_API_BASE_URL}/user/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setLikedCount(data?.logos?.length || 0);
            }
        } catch (error) {
            console.error('Error fetching liked count:', error);
        } finally {
            setIsLoadingLikedCount(false);
        }
    };

    const handleViewEdit = (logo) => {
        console.log('🎨 Full logo object from backend:', logo);

        const textElements = logo.textElements || [];

        console.log('📸 Original logo image URL:', logo.logoImageUrl);
        console.log('🖼️ Image opacity from backend:', logo.imageOpacity);
        console.log('🖼️ Image X from backend:', logo.imageX);
        console.log('🖼️ Image Y from backend:', logo.imageY);
        console.log('🖼️ Flip from backend:', logo.flip);
        console.log('🖼️ Filter from backend:', logo.filter);
        console.log('🖼️ Brightness from backend:', logo.brightness);
        console.log('🖼️ Contrast from backend:', logo.contrast);
        console.log('🖼️ Saturation from backend:', logo.saturation);

        const textElementsData = textElements.map((text, index) => ({
            id: text.id || `text_${Date.now()}_${index}`,
            content: text.content || '',
            color: text.color || '#4169E1',
            opacity: text.opacity !== undefined ? text.opacity : 1,
            positionX: text.x !== undefined && text.x >= 0 ? text.x : 50,
            positionY: text.y !== undefined && text.y >= 0 ? text.y : 150,
            x: text.x !== undefined && text.x >= 0 ? text.x : 50,
            y: text.y !== undefined && text.y >= 0 ? text.y : 150,
            fontSize: text.fontSize || 24,
            fontFamily: text.fontFamily || 'Arial',
            backgroundColor: text.backgroundColor || 'transparent',
            rotation: text.rotation || 0,
            isSelected: index === 0
        }));

        let originalImageUrl = logo.logoImageUrl;
        if (originalImageUrl && !originalImageUrl.startsWith('http')) {
            if (originalImageUrl.startsWith('/uploads/')) {
                originalImageUrl = `${API_BASE_URL}${originalImageUrl}`;
            } else if (originalImageUrl.startsWith('uploads/')) {
                originalImageUrl = `${API_BASE_URL}/${originalImageUrl}`;
            } else {
                originalImageUrl = `${API_BASE_URL}/uploads/${originalImageUrl}`;
            }
        }

        navigate('/edit', {
            state: {
                logoToEdit: {
                    id: logo.logoId,
                    editedLogoId: logo.id,
                    imageUrl: originalImageUrl,
                    logoCategory: logo.logoCategory,
                    logoShape: logo.logoShape,
                    logoStyle: logo.logoStyle,
                    logoColors: logo.logoColors,
                    textElements: textElementsData,
                    imageOpacity: logo.imageOpacity !== undefined ? logo.imageOpacity : 1,
                    imageX: logo.imageX !== undefined ? logo.imageX : 0,
                    imageY: logo.imageY !== undefined ? logo.imageY : 0,
                    flip: logo.flip || 'none',
                    filter: logo.filter || 'none',
                    brightness: logo.brightness !== undefined ? logo.brightness : 100,
                    contrast: logo.contrast !== undefined ? logo.contrast : 100,
                    saturation: logo.saturation !== undefined ? logo.saturation : 100,
                    filename: `edited-logo-${logo.id}.png`,
                    fileType: 'image/png',
                    filePath: logo.generatedImagePath || ''
                },
                fromMyEditedPage: true,
                isEditingExisting: true
            }
        });
    };

    const handlePreview = (logo) => {
        setSelectedLogo(logo);
        setPreviewOpen(true);
    };

    const handleDelete = async (logoId) => {
        if (!window.confirm('Are you sure you want to delete this edited logo?')) return;

        setDeletingId(logoId);
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${EDITED_LOGOS_API}/${logoId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setEditedLogos(prev => prev.filter(l => l.id !== logoId));
            showSnackbar('Edited logo deleted successfully', 'success');
        } catch (error) {
            console.error('Error deleting edited logo:', error);
            showSnackbar('Failed to delete edited logo', 'error');
        } finally {
            setDeletingId(null);
        }
    };

    const handleDownloadLogo = async (logo) => {
        const imageUrl = logo.displayImageUrl;
        if (!imageUrl) {
            showSnackbar('No image available for download', 'error');
            return;
        }

        setDownloadingPng(prev => ({ ...prev, [logo.id]: true }));

        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(imageUrl, {
                responseType: 'blob',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `edited-logo-${logo.id}.png`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            showSnackbar('PNG downloaded successfully!', 'success');
        } catch (error) {
            console.error('❌ Error downloading PNG:', error);
            showSnackbar('Failed to download logo', 'error');
        } finally {
            setDownloadingPng(prev => ({ ...prev, [logo.id]: false }));
        }
    };

    const handleDownloadSvg = async (logo) => {
        const imageUrl = logo.displayImageUrl;
        if (!imageUrl) {
            showSnackbar('No image available for download', 'error');
            return;
        }

        setGeneratingSvg(prev => ({ ...prev, [logo.id]: true }));

        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(imageUrl, {
                responseType: 'blob',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `edited-logo-${logo.id}.svg`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            showSnackbar('SVG downloaded successfully!', 'success');
        } catch (error) {
            console.error('❌ Error downloading SVG:', error);
            showSnackbar('Failed to download logo', 'error');
        } finally {
            setGeneratingSvg(prev => ({ ...prev, [logo.id]: false }));
        }
    };

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
        setTimeout(() => setSnackbar(prev => ({ ...prev, open: false })), 3000);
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

    const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);

    const handleLogout = async () => {
        await logout();
        handleMenuClose();
        setLikedCount(0);
        setUserId(null);
        showSnackbar(t('loggedOut'), 'success');
        navigate('/');
    };

    const handleProfile = () => {
        handleMenuClose();
        showSnackbar(t('profileComingSoon'), 'info');
    };

    const handleDashboard = () => {
        handleMenuClose();
        navigate('/');
    };

    const handleLikedClick = () => {
        if (!user) {
            showSnackbar(t('pleaseSignInSaved'), 'warning');
            handleOpenLoginModal();
            return;
        }
        navigate('/saved-logos');
    };

    const handleNavbarSearchClick = () => {
        if (!user) {
            showSnackbar(t('pleaseSignInBrowse'), 'warning');
            handleOpenLoginModal();
            return;
        }
        navigate('/logos', { state: { filters: {} } });
    };

    const handleHomeClick = () => navigate('/');
    const handleAboutClick = () => navigate('/about');
    const handleHowItWorksClick = () => {
        navigate('/');
        setTimeout(() => {
            const section = document.getElementById('how-it-works');
            if (section) section.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };
    const handleEditedLogosClick = () => navigate('/my-edited-logos');

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                bgcolor: '#F5F5F7',
                flexDirection: 'column',
                gap: 2
            }}>
                <CircularProgress sx={{ color: '#4169E1' }} />
                <Typography>Loading your edited logos...</Typography>
            </Box>
        );
    }

    return (
        <div style={{
            position: 'relative',
            minHeight: '100vh',
            backgroundColor: '#F5F5F7',
            color: '#333333',
            fontFamily: 'Inter, sans-serif',
            overflow: 'hidden'
        }}>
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
            }} />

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
                @keyframes heartbeat {
                    0% { transform: scale(1); }
                    25% { transform: scale(1.1); }
                    50% { transform: scale(1); }
                    75% { transform: scale(1.1); }
                    100% { transform: scale(1); }
                }
            `}</style>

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
                                onClick={handleEditedLogosClick}
                                startIcon={<EditIcon sx={{ fontSize: 20 }} />}
                            >
                                EDITED LOGOS
                            </Button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {user ? (
                                <>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
                                                <SearchIcon />
                                            </IconButton>
                                        </Tooltip>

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

            <main style={{ position: 'relative', zIndex: 1, paddingTop: '40px', paddingBottom: '60px' }}>
                <Container maxWidth="xl">
                    <Box sx={{ textAlign: 'center', mb: 5 }}>
                        <Avatar
                            sx={{
                                width: 70,
                                height: 70,
                                margin: '0 auto 16px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
                            }}
                        >
                            <EditIcon sx={{ fontSize: 35, color: '#FFFFFF' }} />
                        </Avatar>
                        <Typography variant="h3" sx={{
                            fontWeight: 800,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            mb: 1
                        }}>
                            My Edited Logos
                        </Typography>
                        <Typography variant="body1" sx={{ color: '#666666', fontSize: '18px' }}>
                            All your customized logo creations in one place
                        </Typography>
                    </Box>

                    {error && (
                        <Alert
                            severity="info"
                            sx={{
                                mb: 3,
                                borderRadius: '12px',
                                backgroundColor: 'rgba(102, 126, 234, 0.08)',
                                border: '1px solid rgba(102, 126, 234, 0.2)',
                                maxWidth: 600,
                                margin: '0 auto'
                            }}
                        >
                            {error}
                        </Alert>
                    )}

                    {editedLogos.length === 0 && !error ? (
                        <Paper sx={{
                            p: 6,
                            textAlign: 'center',
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            borderRadius: '24px',
                            maxWidth: 500,
                            margin: '0 auto'
                        }}>
                            <EditIcon sx={{ fontSize: 80, color: '#667eea', opacity: 0.5, mb: 2 }} />
                            <Typography variant="h5" sx={{ color: '#333333', mb: 2 }}>
                                No Edited Logos Yet
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#666666', mb: 3 }}>
                                You haven't created any edited logos. Browse the logo library and customize your favorite logos!
                            </Typography>
                            <Button
                                variant="contained"
                                onClick={() => navigate('/logos')}
                                sx={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    color: '#FFFFFF',
                                    px: 4,
                                    py: 1.5,
                                    borderRadius: '12px'
                                }}
                            >
                                Browse Logo Library
                            </Button>
                        </Paper>
                    ) : (
                        <Grid container spacing={3}>
                            {editedLogos.map((logo) => {
                                const logoData = logo.logo || {};
                                const textElements = logo.textElements || [];
                                const textCount = textElements.length;
                                const isGeneratingSvg = generatingSvg[logo.id];
                                const isDownloadingPng = downloadingPng[logo.id];

                                return (
                                    <Grid item xs={12} sm={6} md={4} lg={3} key={logo.id}>
                                        <Card sx={{
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                            borderRadius: '16px',
                                            transition: 'all 0.3s ease',
                                            border: '1px solid rgba(0, 0, 0, 0.1)',
                                            '&:hover': {
                                                transform: 'translateY(-8px)',
                                                boxShadow: '0 20px 40px rgba(102, 126, 234, 0.2)',
                                                borderColor: '#667eea'
                                            }
                                        }}>
                                            <Box sx={{
                                                position: 'relative',
                                                height: '220px',
                                                backgroundColor: '#F5F5F7',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                borderRadius: '16px 16px 0 0',
                                                overflow: 'hidden',
                                                cursor: 'pointer',
                                                p: 2
                                            }} onClick={() => handlePreview(logo)}>
                                                <Tooltip title="Edit Logo">
                                                    <IconButton
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleViewEdit(logo);
                                                        }}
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

                                                <Tooltip title="Preview">
                                                    <IconButton
                                                        sx={{
                                                            position: 'absolute',
                                                            top: '10px',
                                                            right: '10px',
                                                            backgroundColor: 'rgba(0,0,0,0.6)',
                                                            color: 'white',
                                                            '&:hover': { backgroundColor: 'rgba(0,0,0,0.8)' }
                                                        }}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handlePreview(logo);
                                                        }}
                                                        size="small"
                                                    >
                                                        <VisibilityIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>

                                                {logo.displayImageUrl ? (
                                                    <img
                                                        src={logo.displayImageUrl}
                                                        alt="Edited logo preview"
                                                        style={{
                                                            maxWidth: '100%',
                                                            maxHeight: '100%',
                                                            objectFit: 'contain'
                                                        }}
                                                        onError={(e) => {
                                                            console.error('Failed to load image:', logo.displayImageUrl);
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <ImageIcon sx={{ fontSize: 60, color: '#667eea', opacity: 0.5 }} />
                                                )}
                                            </Box>

                                            <CardContent sx={{ flexGrow: 1, p: 2 }}>
                                                <Typography variant="subtitle1" sx={{
                                                    color: '#667eea',
                                                    fontWeight: 600,
                                                    mb: 1,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1
                                                }}>
                                                    <EditIcon sx={{ fontSize: 16 }} />
                                                    Edited Logo #{logo.id}
                                                </Typography>

                                                <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                                                    {logoData.category && (
                                                        <Chip
                                                            label={logoData.category}
                                                            size="small"
                                                            sx={{ backgroundColor: '#667eea', color: 'white' }}
                                                        />
                                                    )}
                                                    {textCount > 0 && (
                                                        <Chip
                                                            label={`${textCount} text${textCount > 1 ? 's' : ''}`}
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{ borderColor: '#764ba2', color: '#764ba2' }}
                                                        />
                                                    )}
                                                </Box>

                                                {textCount > 0 && textElements[0]?.content && (
                                                    <Typography variant="body2" sx={{
                                                        color: '#666666',
                                                        fontSize: '12px',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        mb: 1,
                                                        fontStyle: 'italic'
                                                    }}>
                                                        "{textElements[0].content.substring(0, 50)}"
                                                    </Typography>
                                                )}

                                                {/* Created line is REMOVED from here */}
                                            </CardContent>

                                            <CardActions sx={{ p: 2, display: 'flex', gap: 1 }}>
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    startIcon={isDownloadingPng ? <CircularProgress size={16} sx={{ color: '#5C80F6' }} /> : <DownloadIcon />}
                                                    onClick={() => handleDownloadLogo(logo)}
                                                    disabled={isDownloadingPng || !logo.displayImageUrl}
                                                    fullWidth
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
                                                        flex: 1
                                                    }}
                                                >
                                                    {isDownloadingPng ? 'Downloading...' : 'PNG'}
                                                </Button>

                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    startIcon={isGeneratingSvg ? <CircularProgress size={16} sx={{ color: '#FFA500' }} /> : <InsertDriveFileIcon />}
                                                    onClick={() => handleDownloadSvg(logo)}
                                                    disabled={isGeneratingSvg || !logo.displayImageUrl}
                                                    fullWidth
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
                                                        flex: 1
                                                    }}
                                                >
                                                    {isGeneratingSvg ? 'Downloading...' : 'SVG'}
                                                </Button>

                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleDelete(logo.id)}
                                                    disabled={deletingId === logo.id}
                                                    sx={{
                                                        color: '#F44336',
                                                        '&:hover': {
                                                            backgroundColor: 'rgba(244, 67, 54, 0.1)',
                                                            transform: 'scale(1.1)'
                                                        },
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                >
                                                    {deletingId === logo.id ? (
                                                        <CircularProgress size={20} sx={{ color: '#F44336' }} />
                                                    ) : (
                                                        <DeleteIcon />
                                                    )}
                                                </IconButton>
                                            </CardActions>
                                        </Card>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    )}
                </Container>
            </main>

            <Dialog
                open={previewOpen}
                onClose={() => setPreviewOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '24px',
                        backgroundColor: '#FFFFFF',
                        maxWidth: '800px'
                    }
                }}
            >
                <DialogTitle sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid #E0E0E0'
                }}>
                    <Typography variant="h6" sx={{ color: '#667eea', fontWeight: 600 }}>
                        Logo Preview
                    </Typography>
                    <IconButton onClick={() => setPreviewOpen(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 3, textAlign: 'center' }}>
                    {selectedLogo && (
                        <>
                            <Box sx={{
                                maxHeight: '500px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: '#F5F5F7',
                                borderRadius: '16px',
                                p: 3
                            }}>
                                <img
                                    src={selectedLogo.displayImageUrl}
                                    alt="Edited logo preview"
                                    style={{
                                        maxWidth: '100%',
                                        maxHeight: '400px',
                                        objectFit: 'contain'
                                    }}
                                    onError={(e) => {
                                        console.error('Preview image failed to load:', e.target.src);
                                        e.target.src = '/placeholder.jpg';
                                    }}
                                />
                            </Box>
                            <Box sx={{ mt: 2, textAlign: 'left' }}>
                                <Typography variant="body2" sx={{ color: '#666666' }}>
                                    <strong>Logo ID:</strong> {selectedLogo.logo?.id || 'N/A'}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#666666' }}>
                                    <strong>Category:</strong> {selectedLogo.logo?.category || 'N/A'}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#666666' }}>
                                    <strong>Text Elements:</strong> {selectedLogo.textElements?.length || 0}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#666666' }}>
                                    <strong>Created:</strong> {formatDate(selectedLogo.createdAt)}
                                </Typography>
                            </Box>
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 2, borderTop: '1px solid #E0E0E0' }}>
                    <Button onClick={() => setPreviewOpen(false)} sx={{ color: '#666666' }}>
                        Close
                    </Button>
                    {selectedLogo && (
                        <Button
                            variant="contained"
                            onClick={() => {
                                handleViewEdit(selectedLogo);
                                setPreviewOpen(false);
                            }}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: '#FFFFFF',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                                    transform: 'translateY(-2px)'
                                }
                            }}
                        >
                            Edit This Logo
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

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

            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    severity={snackbar.severity}
                    sx={{
                        borderRadius: '12px',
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

export default MyEditedLogosPage;
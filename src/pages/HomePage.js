import React, {useState, useEffect, useRef} from 'react';
import {
    Button,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Box,
    Modal,
    IconButton,
    Menu,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    Chip,
    OutlinedInput,
    Badge,
    Tooltip,
    ListSubheader
} from '@mui/material';
import CreateIcon from '@mui/icons-material/Create';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import SchoolIcon from '@mui/icons-material/School';
import InfoIcon from '@mui/icons-material/Info';
import EditIcon from '@mui/icons-material/Edit';
import {useNavigate} from 'react-router-dom';
import LoginPage from './LoginPage';
import SignUpPage from './SignUpPage';
import VerifyCodePage from './VerifyCodePage';
import {useAuth} from '../context/AuthContext';
import {useLanguage} from '../context/LanguageContext';
import axios from 'axios';

const BUCKET_API_BASE_URL = 'http://localhost:8081/api/public/bucket';
const USER_API_BASE_URL = 'http://localhost:8081/api/public/user';

const LOGO_CATEGORIES = [
    'IT', 'BUSINESS', 'FINANCE', 'EDUCATION', 'HEALTH',
    'GAMING', 'ECOMMERCE', 'TRAVEL', 'FOOD',
    'ENTERTAINMENT'
];

const LOGO_SHAPES = [
    'CIRCLE', 'SQUARE', 'TRIANGLE', 'HEXAGON',
    'RECTANGLE', 'ABSTRACT', 'SYMBOL'
];

const LOGO_STYLES = [
    'MINIMAL', 'MODERN', 'CLASSIC', 'FUTURISTIC',
    'PLAYFUL', 'LUXURY', 'RETRO', 'ABSTRACT'
];

const ALL_COLORS = [
    'AMBER', 'YELLOW', 'GOLD', 'BRONZE',
    'ORANGE', 'ORANGE_DARK', 'ORANGE_LIGHT', 'CORAL', 'PEACH',
    'RED', 'RED_DARK', 'RED_LIGHT', 'PINK', 'PINK_DARK', 'PINK_LIGHT', 'MAGENTA',
    'PURPLE', 'PURPLE_DARK', 'PURPLE_LIGHT', 'VIOLET', 'LAVENDER', 'INDIGO',
    'BLUE', 'BLUE_DARK', 'BLUE_LIGHT', 'NAVY', 'CYAN', 'TEAL', 'TURQUOISE',
    'GREEN', 'GREEN_DARK', 'GREEN_LIGHT', 'LIME', 'OLIVE',
    'BROWN', 'BEIGE',
    'GRAY', 'GRAY_DARK', 'GRAY_LIGHT', 'SILVER',
    'BLACK', 'WHITE'
];

const getColorValue = (colorName) => {
    const colorMap = {
        'AMBER': '#FFBF00',
        'YELLOW': '#FFFF00',
        'GOLD': '#FFD700',
        'BRONZE': '#CD7F32',
        'ORANGE': '#FFA500',
        'ORANGE_DARK': '#FF8C00',
        'ORANGE_LIGHT': '#FFB347',
        'CORAL': '#FF7F50',
        'PEACH': '#FFE5B4',
        'RED': '#FF0000',
        'RED_DARK': '#8B0000',
        'RED_LIGHT': '#FF6666',
        'PINK': '#FFC0CB',
        'PINK_DARK': '#FF69B4',
        'PINK_LIGHT': '#FFB6C1',
        'MAGENTA': '#FF00FF',
        'PURPLE': '#800080',
        'PURPLE_DARK': '#4B0082',
        'PURPLE_LIGHT': '#9370DB',
        'VIOLET': '#EE82EE',
        'LAVENDER': '#E6E6FA',
        'INDIGO': '#4B0082',
        'BLUE': '#0000FF',
        'BLUE_DARK': '#00008B',
        'BLUE_LIGHT': '#ADD8E6',
        'NAVY': '#000080',
        'CYAN': '#00FFFF',
        'TEAL': '#008080',
        'TURQUOISE': '#40E0D0',
        'GREEN': '#008000',
        'GREEN_DARK': '#006400',
        'GREEN_LIGHT': '#90EE90',
        'LIME': '#00FF00',
        'OLIVE': '#808000',
        'BROWN': '#8B4513',
        'BEIGE': '#F5F5DC',
        'GRAY': '#808080',
        'GRAY_DARK': '#404040',
        'GRAY_LIGHT': '#D3D3D3',
        'SILVER': '#C0C0C0',
        'BLACK': '#000000',
        'WHITE': '#FFFFFF'
    };
    return colorMap[colorName] || '#CCCCCC';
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

function HomePage() {
    const {user, logout} = useAuth();
    const {language, changeLanguage, t} = useLanguage();
    const navigate = useNavigate();

    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedShape, setSelectedShape] = useState('');
    const [selectedStyle, setSelectedStyle] = useState('');
    const [selectedColors, setSelectedColors] = useState([]);

    const [likedCount, setLikedCount] = useState(0);
    const [isLikedHovered, setIsLikedHovered] = useState(false);
    const [isLoadingLikedCount, setIsLoadingLikedCount] = useState(false);
    const [userId, setUserId] = useState(null);

    const [loginModalOpen, setLoginModalOpen] = useState(false);
    const [signupModalOpen, setSignupModalOpen] = useState(false);
    const [verifyModalOpen, setVerifyModalOpen] = useState(false);
    const [verifyEmail, setVerifyEmail] = useState('');
    const [backgroundPosition, setBackgroundPosition] = useState({x: 0, y: 0});
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const colorGroups = [
        {
            category: 'Yellows & Ambers',
            colors: ['AMBER', 'YELLOW', 'GOLD', 'BRONZE']
        },
        {
            category: 'Oranges',
            colors: ['ORANGE', 'ORANGE_DARK', 'ORANGE_LIGHT', 'CORAL', 'PEACH']
        },
        {
            category: 'Reds & Pinks',
            colors: ['RED', 'RED_DARK', 'RED_LIGHT', 'PINK', 'PINK_DARK', 'PINK_LIGHT', 'MAGENTA']
        },
        {
            category: 'Purples',
            colors: ['PURPLE', 'PURPLE_DARK', 'PURPLE_LIGHT', 'VIOLET', 'LAVENDER', 'INDIGO']
        },
        {
            category: 'Blues',
            colors: ['BLUE', 'BLUE_DARK', 'BLUE_LIGHT', 'NAVY', 'CYAN', 'TEAL', 'TURQUOISE']
        },
        {
            category: 'Greens',
            colors: ['GREEN', 'GREEN_DARK', 'GREEN_LIGHT', 'LIME', 'OLIVE']
        },
        {
            category: 'Browns & Beiges',
            colors: ['BROWN', 'BEIGE']
        },
        {
            category: 'Grays',
            colors: ['GRAY', 'GRAY_DARK', 'GRAY_LIGHT', 'SILVER']
        },
        {
            category: 'Neutrals',
            colors: ['BLACK', 'WHITE']
        }
    ];

    useEffect(() => {
        console.log('HomePage: User changed, resetting liked count');
        setLikedCount(0);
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

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (isInputFocused) return;
            const x = e.clientX / window.innerWidth;
            const y = e.clientY / window.innerHeight;
            setBackgroundPosition({x, y});
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [isInputFocused]);

    const fetchUserIdFromEmail = async () => {
        if (!user || !user.email) {
            console.log('No user or email found for user ID');
            setUserId(null);
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const email = user.email;
            console.log('HomePage: Fetching user by email:', email);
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
            console.error('Error fetching user by email:', error);
            setUserId(null);
        }
    };

    const fetchLikedCount = async () => {
        if (!userId) {
            console.log('No userId found for liked count');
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
    };

    const handleProfile = () => {
        handleMenuClose();
    };

    const handleDashboard = () => {
        handleMenuClose();
        navigate('/dashboard');
    };

    const handleEditedLogos = () => {
        if (!user) {
            handleOpenLoginModal();
            return;
        }
        navigate('/my-edited-logos');
    };

    const handleLikedClick = () => {
        if (!user) {
            handleOpenLoginModal();
            return;
        }
        navigate('/saved-logos');
    };

    const handleNavbarSearchClick = () => {
        if (!user) {
            handleOpenLoginModal();
            return;
        }
        navigate('/logos', {
            state: {filters: {}}
        });
    };

    const handleBrowseLogos = () => {
        if (!user) {
            handleOpenLoginModal();
            return;
        }
        navigate('/logos', {
            state: {filters: {}}
        });
    };

    const handlePopularLogos = async () => {
        if (!user) {
            handleOpenLoginModal();
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:8081/api/public/logo/search/all-by-likes', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && response.data.logos && Array.isArray(response.data.logos)) {
                navigate('/logos', {
                    state: {
                        logos: response.data.logos,
                        totalResults: response.data.totalResults,
                        searchType: 'popular',
                        searchCriteria: 'Most Popular Logos',
                        searchMode: 'popular'
                    }
                });
            }
        } catch (error) {
            console.error('❌ Error fetching popular logos:', error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                logout();
                setTimeout(() => navigate('/'), 2000);
            }
        }
    };

    const handleSearch = () => {
        if (!user) {
            handleOpenLoginModal();
            return;
        }

        const filters = {};
        if (selectedCategory) filters.category = selectedCategory;
        if (selectedShape) filters.shape = selectedShape;
        if (selectedStyle) filters.style = selectedStyle;
        if (selectedColors.length > 0) filters.colors = selectedColors;

        let activeFiltersCount = 0;
        if (selectedCategory) activeFiltersCount++;
        if (selectedShape) activeFiltersCount++;
        if (selectedStyle) activeFiltersCount++;
        if (selectedColors.length > 0) activeFiltersCount++;

        let searchMode = 'recommendation';
        if (activeFiltersCount === 1) {
            searchMode = 'strict';
        }

        if (activeFiltersCount > 0) {
            navigate('/logos', {
                state: {
                    filters: filters,
                    searchMode: searchMode,
                    activeFiltersCount: activeFiltersCount
                }
            });
        }
    };

    const handleClearFilters = () => {
        setSelectedCategory('');
        setSelectedShape('');
        setSelectedStyle('');
        setSelectedColors([]);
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
        setTimeout(() => {
            handleOpenSignupModal();
        }, 100);
    };

    const handleSwitchToLogin = () => {
        handleCloseSignupModal();
        setTimeout(() => {
            handleOpenLoginModal();
        }, 100);
    };

    const handleSwitchToVerify = (email) => {
        handleCloseSignupModal();
        setTimeout(() => {
            handleOpenVerifyModal(email);
        }, 100);
    };

    const handleSignupSuccess = (email) => {
        handleCloseSignupModal();
        setTimeout(() => {
            handleOpenVerifyModal(email);
        }, 100);
    };

    const handleInputFocus = () => {
        setIsInputFocused(true);
    };

    const handleInputBlur = () => {
        setIsInputFocused(false);
    };

    const handleScrollToSection = (sectionId) => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({behavior: 'smooth'});
        }
    };

    const toggleFilters = () => {
        setShowFilters(!showFilters);
    };

    const inputStyles = {
        '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '12px',
            color: '#333333',
            '& fieldset': {borderColor: 'rgba(0,0,0,0.1)'},
            '&:hover fieldset': {borderColor: '#5C80F6'},
            '&.Mui-focused fieldset': {borderColor: '#5C80F6'},
        },
        '& .MuiInputLabel-root': {color: '#666666'},
        '& .MuiInputLabel-root.Mui-focused': {color: '#5C80F6'},
        '& .MuiSvgIcon-root': {color: '#666666'}
    };

    const getActiveFiltersCount = () => {
        let count = 0;
        if (selectedCategory) count++;
        if (selectedShape) count++;
        if (selectedStyle) count++;
        if (selectedColors.length > 0) count++;
        return count;
    };

    const activeFiltersCountDisplay = getActiveFiltersCount();
    const searchModeDisplay = activeFiltersCountDisplay === 1 ? 'EXACT MATCH' :
        (activeFiltersCountDisplay > 1 ? 'RECOMMENDATIONS' : '');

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
                        rgba(118, 75, 162, ${isInputFocused ? '0.1' : '0.2'}) 0%,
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
                            background: `rgba(102, 126, 234, ${isInputFocused ? '0.3' : '0.5'})`,
                            borderRadius: '50%',
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: isInputFocused ? 'none' : `float 15s infinite ${i * 0.5}s ease-in-out`,
                            boxShadow: `0 0 15px rgba(102, 126, 234, ${isInputFocused ? '0.3' : '0.5'})`
                        }}
                    />
                ))}
            </div>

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

            {/* Header */}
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
                                    color: '#333333',
                                    textTransform: 'uppercase',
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
                                        <MenuItem onClick={handleDashboard}>
                                            <PersonIcon sx={{mr: 2, fontSize: '20px', color: '#666666'}}/>
                                            <Typography sx={{color: '#333333'}}>Dashboard</Typography>
                                        </MenuItem>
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
            <main style={{position: 'relative', zIndex: 1}}>
                {/* Hero Section */}
                <section style={{position: 'relative', zIndex: 1, padding: '120px 0 40px'}}>
                    <Container maxWidth="lg">
                        <div style={{textAlign: 'center', maxWidth: '800px', margin: '0 auto'}}>
                            <Typography variant="h1" sx={{
                                fontSize: {xs: '48px', md: '64px'},
                                fontWeight: 800,
                                lineHeight: 1.1,
                                marginBottom: '24px',
                                background: 'linear-gradient(135deg, #667eea, #764ba2, #667eea)',
                                backgroundSize: '200% 200%',
                                animation: isInputFocused ? 'none' : 'gradient 3s ease infinite',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>
                                {user ? t('heroTitleLoggedIn', {userName: user.userName}) : t('heroTitleGuest')}
                            </Typography>

                            {/* Logo Filter Section */}
                            <Box sx={{
                                maxWidth: '900px',
                                margin: '40px auto 80px',
                                position: 'relative',
                                zIndex: 2
                            }}>
                                <Card sx={{
                                    background: 'rgba(255, 255, 255, 0.9)',
                                    backdropFilter: 'blur(10px)',
                                    borderRadius: '24px',
                                    border: '1px solid rgba(0, 0, 0, 0.1)',
                                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                                    animation: isInputFocused ? 'none' : 'pulse 4s infinite',
                                    transition: 'all 0.3s ease',
                                    transform: isInputFocused ? 'scale(1.02)' : 'scale(1)',
                                    borderColor: isInputFocused ? 'rgba(102, 126, 234, 0.3)' : 'rgba(0, 0, 0, 0.1)'
                                }}>
                                    <CardContent sx={{p: {xs: 2, md: 4}}}>
                                        {/* Section Header */}
                                        <Box sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            mb: 3
                                        }}>
                                            <Box sx={{display: 'flex', alignItems: 'center'}}>
                                                <SearchIcon sx={{
                                                    color: '#5C80F6',
                                                    mr: 2,
                                                    fontSize: 28
                                                }}/>
                                                <Typography variant="h5" sx={{
                                                    color: '#333333',
                                                    fontWeight: 600,
                                                    fontSize: '24px'
                                                }}>
                                                    Explore different logo styles and pick your favorite.
                                                </Typography>
                                            </Box>
                                            <IconButton
                                                onClick={toggleFilters}
                                                sx={{
                                                    color: '#5C80F6',
                                                    '&:hover': {
                                                        backgroundColor: 'rgba(92, 128, 246, 0.1)'
                                                    }
                                                }}
                                            >
                                                <FilterListIcon/>
                                            </IconButton>
                                        </Box>

                                        {/* Advanced Filters */}
                                        <Box sx={{
                                            animation: showFilters ? 'fadeIn 0.3s ease-in' : 'none'
                                        }}>
                                            <Grid container spacing={3}>
                                                <Grid item xs={12} sm={6} md={3}>
                                                    <FormControl fullWidth sx={inputStyles}>
                                                        <InputLabel sx={{color: '#666666'}}>{t('category')}</InputLabel>
                                                        <Select
                                                            value={selectedCategory}
                                                            label={t('category')}
                                                            onChange={(e) => setSelectedCategory(e.target.value)}
                                                            sx={{color: '#333333'}}
                                                            onFocus={handleInputFocus}
                                                            onBlur={handleInputBlur}
                                                        >
                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                            {LOGO_CATEGORIES.map(category => (
                                                                <MenuItem key={category} value={category}>
                                                                    {category}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </Grid>

                                                <Grid item xs={12} sm={6} md={3}>
                                                    <FormControl fullWidth sx={inputStyles}>
                                                        <InputLabel sx={{color: '#666666'}}>{t('shape')}</InputLabel>
                                                        <Select
                                                            value={selectedShape}
                                                            label={t('shape')}
                                                            onChange={(e) => setSelectedShape(e.target.value)}
                                                            sx={{color: '#333333'}}
                                                            onFocus={handleInputFocus}
                                                            onBlur={handleInputBlur}
                                                        >
                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                            {LOGO_SHAPES.map(shape => (
                                                                <MenuItem key={shape} value={shape}>
                                                                    {shape}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </Grid>

                                                <Grid item xs={12} sm={6} md={3}>
                                                    <FormControl fullWidth sx={inputStyles}>
                                                        <InputLabel sx={{color: '#666666'}}>{t('style')}</InputLabel>
                                                        <Select
                                                            value={selectedStyle}
                                                            label={t('style')}
                                                            onChange={(e) => setSelectedStyle(e.target.value)}
                                                            sx={{color: '#333333'}}
                                                            onFocus={handleInputFocus}
                                                            onBlur={handleInputBlur}
                                                        >
                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                            {LOGO_STYLES.map(style => (
                                                                <MenuItem key={style} value={style}>
                                                                    {style}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </Grid>

                                                <Grid item xs={12} sm={6} md={3}>
                                                    <FormControl fullWidth sx={inputStyles}>
                                                        <InputLabel sx={{color: '#666666'}}>{t('colors')}</InputLabel>
                                                        <Select
                                                            multiple
                                                            value={selectedColors}
                                                            label={t('colors')}
                                                            onChange={(e) => setSelectedColors(e.target.value)}
                                                            input={<OutlinedInput label={t('colors')}/>}
                                                            renderValue={(selected) => (
                                                                <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5}}>
                                                                    {selected.map((value) => {
                                                                        const bgColor = getColorValue(value);
                                                                        const textColor = getTextColor(bgColor);
                                                                        return (
                                                                            <Chip
                                                                                key={value}
                                                                                label={value.replace('_', ' ')}
                                                                                size="small"
                                                                                sx={{
                                                                                    backgroundColor: bgColor,
                                                                                    color: textColor,
                                                                                    fontWeight: 500,
                                                                                    '& .MuiChip-deleteIcon': {
                                                                                        color: textColor,
                                                                                        opacity: 0.7,
                                                                                        '&:hover': {
                                                                                            opacity: 1
                                                                                        }
                                                                                    }
                                                                                }}
                                                                                onDelete={() => setSelectedColors(selectedColors.filter(c => c !== value))}
                                                                            />
                                                                        );
                                                                    })}
                                                                </Box>
                                                            )}
                                                            MenuProps={{
                                                                PaperProps: {
                                                                    sx: {
                                                                        maxHeight: 500,
                                                                        backgroundColor: '#FFFFFF',
                                                                        border: '1px solid #E0E0E0',
                                                                        '& .MuiMenuItem-root': {
                                                                            color: '#333333',
                                                                            '&:hover': {
                                                                                backgroundColor: 'rgba(92, 128, 246, 0.1)'
                                                                            },
                                                                            '&.Mui-selected': {
                                                                                backgroundColor: 'rgba(92, 128, 246, 0.2)',
                                                                                '&:hover': {
                                                                                    backgroundColor: 'rgba(92, 128, 246, 0.3)'
                                                                                }
                                                                            }
                                                                        }
                                                                    }
                                                                }
                                                            }}
                                                            onFocus={handleInputFocus}
                                                            onBlur={handleInputBlur}
                                                        >
                                                            {colorGroups.map((group) => [
                                                                <ListSubheader
                                                                    key={group.category}
                                                                    sx={{
                                                                        backgroundColor: '#F5F5F7',
                                                                        color: '#5C80F6',
                                                                        fontWeight: 600,
                                                                        fontSize: '0.85rem',
                                                                        lineHeight: '36px',
                                                                        borderBottom: '1px solid #E0E0E0'
                                                                    }}
                                                                >
                                                                    {group.category}
                                                                </ListSubheader>,
                                                                ...group.colors.map((color) => {
                                                                    const bgColor = getColorValue(color);
                                                                    const textColor = getTextColor(bgColor);
                                                                    return (
                                                                        <MenuItem
                                                                            key={color}
                                                                            value={color}
                                                                            sx={{
                                                                                display: 'flex',
                                                                                alignItems: 'center',
                                                                                gap: 2,
                                                                                py: 1
                                                                            }}
                                                                        >
                                                                            <Box sx={{
                                                                                width: 24,
                                                                                height: 24,
                                                                                borderRadius: '6px',
                                                                                backgroundColor: bgColor,
                                                                                border: '2px solid rgba(0,0,0,0.1)',
                                                                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                                                            }}/>
                                                                            <Typography sx={{
                                                                                color: '#333333',
                                                                                fontSize: '0.95rem',
                                                                                fontWeight: 500
                                                                            }}>
                                                                                {color.replace('_', ' ')}
                                                                            </Typography>
                                                                        </MenuItem>
                                                                    );
                                                                })
                                                            ])}
                                                        </Select>
                                                    </FormControl>
                                                </Grid>
                                            </Grid>

                                            {/* Active Filters Display with Search Mode Indicator */}
                                            {(selectedCategory || selectedShape || selectedStyle || selectedColors.length > 0) && (
                                                <Box sx={{
                                                    mt: 3,
                                                    p: 2,
                                                    borderRadius: '12px',
                                                    backgroundColor: 'rgba(92, 128, 246, 0.1)',
                                                    border: '1px solid rgba(92, 128, 246, 0.2)'
                                                }}>
                                                    <Box sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 1,
                                                        flexWrap: 'wrap'
                                                    }}>
                                                        <Typography variant="body2"
                                                                    sx={{color: '#5C80F6', fontWeight: 600}}>
                                                            {t('activeFilters')}:
                                                        </Typography>

                                                        {/* Search Mode Indicator */}
                                                        {searchModeDisplay && (
                                                            <Chip
                                                                label={`🔍 ${searchModeDisplay}`}
                                                                size="small"
                                                                sx={{
                                                                    backgroundColor: activeFiltersCountDisplay === 1 ? '#4CAF50' : '#FF9800',
                                                                    color: '#FFFFFF',
                                                                    fontWeight: 600,
                                                                    mr: 1,
                                                                    '& .MuiChip-label': {
                                                                        px: 1
                                                                    }
                                                                }}
                                                            />
                                                        )}

                                                        {selectedCategory && (
                                                            <Chip
                                                                label={`${t('category')}: ${selectedCategory}`}
                                                                size="small"
                                                                onDelete={() => setSelectedCategory('')}
                                                                sx={{backgroundColor: '#5C80F6', color: '#fff'}}
                                                            />
                                                        )}
                                                        {selectedShape && (
                                                            <Chip
                                                                label={`${t('shape')}: ${selectedShape}`}
                                                                size="small"
                                                                onDelete={() => setSelectedShape('')}
                                                                sx={{backgroundColor: '#5C80F6', color: '#fff'}}
                                                            />
                                                        )}
                                                        {selectedStyle && (
                                                            <Chip
                                                                label={`${t('style')}: ${selectedStyle}`}
                                                                size="small"
                                                                onDelete={() => setSelectedStyle('')}
                                                                sx={{backgroundColor: '#5C80F6', color: '#fff'}}
                                                            />
                                                        )}
                                                        {selectedColors.map(color => {
                                                            const bgColor = getColorValue(color);
                                                            const textColor = getTextColor(bgColor);
                                                            return (
                                                                <Chip
                                                                    key={color}
                                                                    label={`${t('color')}: ${color.replace('_', ' ')}`}
                                                                    size="small"
                                                                    onDelete={() => setSelectedColors(selectedColors.filter(c => c !== color))}
                                                                    sx={{
                                                                        backgroundColor: bgColor,
                                                                        color: textColor,
                                                                        '& .MuiChip-deleteIcon': {
                                                                            color: textColor,
                                                                            opacity: 0.7,
                                                                            '&:hover': {
                                                                                opacity: 1
                                                                            }
                                                                        }
                                                                    }}
                                                                />
                                                            );
                                                        })}
                                                        <Button
                                                            size="small"
                                                            onClick={handleClearFilters}
                                                            sx={{
                                                                color: '#FCA5A5',
                                                                ml: 1,
                                                                '&:hover': {
                                                                    backgroundColor: 'rgba(252, 165, 165, 0.1)'
                                                                }
                                                            }}
                                                        >
                                                            {t('clearAll')}
                                                        </Button>
                                                    </Box>
                                                </Box>
                                            )}

                                            {/* Action Buttons */}
                                            <Box sx={{
                                                display: 'flex',
                                                gap: 2,
                                                mt: 4,
                                                flexDirection: {xs: 'column', sm: 'row'}
                                            }}>
                                                <Button
                                                    fullWidth
                                                    variant="contained"
                                                    sx={{
                                                        fontWeight: 600,
                                                        fontSize: '16px',
                                                        padding: '16px 24px',
                                                        borderRadius: '12px',
                                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                        color: '#FFFFFF',
                                                        '&:hover': {
                                                            background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                                                            transform: 'translateY(-2px)',
                                                            boxShadow: '0 12px 30px rgba(102, 126, 234, 0.4)'
                                                        },
                                                        transition: 'all 0.3s ease',
                                                        flex: 2
                                                    }}
                                                    onClick={handleSearch}
                                                    startIcon={<span style={{fontSize: '20px'}}>✨</span>}
                                                    size="large"
                                                >
                                                    {user ? 'DO MAGIC' : 'LOG IN TO EXPLORE'}
                                                </Button>
                                                <Button
                                                    fullWidth
                                                    variant="outlined"
                                                    sx={{
                                                        fontWeight: 600,
                                                        fontSize: '16px',
                                                        padding: '16px 24px',
                                                        borderRadius: '12px',
                                                        borderColor: 'rgba(0, 0, 0, 0.3)',
                                                        color: '#333333',
                                                        '&:hover': {
                                                            borderColor: '#333333',
                                                            backgroundColor: 'rgba(0, 0, 0, 0.05)',
                                                            transform: 'translateY(-2px)'
                                                        },
                                                        transition: 'all 0.3s ease',
                                                        flex: 1
                                                    }}
                                                    onClick={handlePopularLogos}
                                                    size="large"
                                                >
                                                    POPULAR LOGOS
                                                </Button>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Box>
                        </div>
                    </Container>
                </section>

                {/* How It Works Section */}
                <section id="how-it-works" style={{
                    position: 'relative',
                    zIndex: 1,
                    padding: '120px 0',
                    background: 'rgba(0, 0, 0, 0.02)',
                    borderTop: '1px solid rgba(0, 0, 0, 0.05)',
                    borderBottom: '1px solid rgba(0, 0, 0, 0.05)'
                }}>
                    <Container maxWidth="lg">
                        <Box sx={{textAlign: 'center'}}>
                            <Typography variant="h3" sx={{
                                fontSize: {xs: '36px', md: '48px'},
                                fontWeight: 700,
                                marginBottom: '16px',
                                color: '#333333'
                            }}>
                                {t('howItWorksTitle')}
                            </Typography>
                            <Typography variant="subtitle1" sx={{
                                fontSize: '20px',
                                color: '#666666',
                                marginBottom: '60px',
                                maxWidth: '600px',
                                margin: '0 auto 60px'
                            }}>
                                Choose your perfect logo in just 3 simple steps
                            </Typography>

                            <Grid container spacing={4} sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'flex-start'
                            }}>
                                <Grid item xs={12} md={4} sx={{
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}>
                                    <Box sx={{
                                        textAlign: 'center',
                                        maxWidth: '320px',
                                        position: 'relative',
                                        padding: '0 20px'
                                    }}>
                                        <Box sx={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                                            animation: isInputFocused ? 'none' : 'pulse 2s infinite 0.5s'
                                        }}>
                                            <Typography variant="h4" sx={{
                                                color: 'white',
                                                fontWeight: 700,
                                                fontSize: '32px'
                                            }}>
                                                1
                                            </Typography>
                                        </Box>
                                        <Typography variant="h5" sx={{
                                            fontSize: '24px',
                                            fontWeight: 600,
                                            marginBottom: '16px',
                                            color: '#333333'
                                        }}>
                                            {t('Choose a logo category, shape, style and colors')}
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} md={4} sx={{
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}>
                                    <Box sx={{
                                        textAlign: 'center',
                                        maxWidth: '320px',
                                        position: 'relative',
                                        padding: '0 20px'
                                    }}>
                                        <Box sx={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                                            animation: isInputFocused ? 'none' : 'pulse 2s infinite 1s'
                                        }}>
                                            <Typography variant="h4" sx={{
                                                color: 'white',
                                                fontWeight: 700,
                                                fontSize: '32px'
                                            }}>
                                                2
                                            </Typography>
                                        </Box>
                                        <Typography variant="h5" sx={{
                                            fontSize: '24px',
                                            fontWeight: 600,
                                            marginBottom: '16px',
                                            color: '#333333'
                                        }}>
                                            {t('Click on the search button.')}
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} md={4} sx={{
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}>
                                    <Box sx={{
                                        textAlign: 'center',
                                        maxWidth: '320px',
                                        position: 'relative',
                                        padding: '0 20px'
                                    }}>
                                        <Box sx={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                                            animation: isInputFocused ? 'none' : 'pulse 2s infinite 1.5s'
                                        }}>
                                            <Typography variant="h4" sx={{
                                                color: 'white',
                                                fontWeight: 700,
                                                fontSize: '32px'
                                            }}>
                                                3
                                            </Typography>
                                        </Box>
                                        <Typography variant="h5" sx={{
                                            fontSize: '24px',
                                            fontWeight: 600,
                                            marginBottom: '16px',
                                            color: '#333333'
                                        }}>
                                            {t('Customize it the way you like.')}
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    </Container>
                </section>
            </main>

            {/* Login Modal - կանխել backdrop-ի սեղմումից փակվելը */}
            <Modal
                open={loginModalOpen}
                onClose={handleCloseLoginModal}
                aria-labelledby="login-modal"
                aria-describedby="login-form"
                disableEscapeKeyDown={false}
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

            {/* Signup Modal - կանխել backdrop-ի սեղմումից փակվելը */}
            <Modal
                open={signupModalOpen}
                onClose={handleCloseSignupModal}
                aria-labelledby="signup-modal"
                aria-describedby="signup-form"
                disableEscapeKeyDown={false}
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
                    onSuccess={(email) => handleSignupSuccess(email)}
                />
            </Modal>

            {/* Verify Code Modal - կանխել backdrop-ի սեղմումից փակվելը */}
            <Modal
                open={verifyModalOpen}
                onClose={handleCloseVerifyModal}
                aria-labelledby="verify-modal"
                aria-describedby="verify-form"
                disableEscapeKeyDown={false}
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
        </div>
    );
}

export default HomePage;
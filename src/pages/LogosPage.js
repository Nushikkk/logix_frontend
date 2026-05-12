import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
    Paper,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    OutlinedInput,
    IconButton,
    Alert,
    CircularProgress,
    Tooltip,
    Badge,
    Menu,
    ListSubheader
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CreateIcon from '@mui/icons-material/Create';
import DownloadIcon from '@mui/icons-material/Download';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import EditIcon from '@mui/icons-material/Edit';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import CloseIcon from '@mui/icons-material/Close';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import SchoolIcon from '@mui/icons-material/School';
import InfoIcon from '@mui/icons-material/Info';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import axios from 'axios';

const API_BASE_URL_STRICT = 'http://localhost:8081/api/public/logo/search/filter/json';
const API_BASE_URL_PRIORITY = 'http://localhost:8081/api/public/logo/search/priority/json';
const BUCKET_API_BASE_URL = 'http://localhost:8081/api/public/bucket';
const USER_API_BASE_URL = 'http://localhost:8081/api/public/user';
const SVG_API_BASE_URL = 'http://localhost:8081/api/svg';
const BASE_URL = 'http://localhost:8081';

const LOGO_CATEGORIES = [
    'IT', 'BUSINESS', 'FINANCE', 'EDUCATION', 'HEALTH',
    'GAMING', 'STARTUP', 'ECOMMERCE', 'TRAVEL', 'FOOD',
    'REAL_ESTATE', 'ENTERTAINMENT'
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

const LogosPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { t } = useLanguage();

    const initialFilters = location.state?.filters || {
        category: '',
        shape: '',
        style: '',
        colors: [],
        searchQuery: ''
    };

    const [filters, setFilters] = useState(initialFilters);
    const [logos, setLogos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showFilters, setShowFilters] = useState(true);
    const [totalResults, setTotalResults] = useState(0);
    const [error, setError] = useState('');
    const [activeFilterCount, setActiveFilterCount] = useState(0);
    const [savedLogos, setSavedLogos] = useState([]);
    const [savingLogos, setSavingLogos] = useState({});
    const [generatingSvg, setGeneratingSvg] = useState({});
    const [userBucket, setUserBucket] = useState(null);
    const [userId, setUserId] = useState(null);
    const [loadingUser, setLoadingUser] = useState(true);
    const [hasSearched, setHasSearched] = useState(false);
    const [failedImages, setFailedImages] = useState({});

    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [isLikedHovered, setIsLikedHovered] = useState(false);
    const [likedCount, setLikedCount] = useState(0);
    const [isLoadingLikedCount, setIsLoadingLikedCount] = useState(false);
    const [currentSearchMode, setCurrentSearchMode] = useState('');

    useEffect(() => {
        console.log('User changed, clearing user-specific state');
        setSavedLogos([]);
        setUserBucket(null);
        setUserId(null);
        setHasSearched(false);
        setLogos([]);
        setTotalResults(0);
        setLikedCount(0);

        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        } else {
            setUserInitial('');
        }

        if (user && user.email) {
            fetchUserIdFromEmail();
        } else {
            setLoadingUser(false);
            setError('Please login to browse logos');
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
        let count = 0;
        if (filters.category) count++;
        if (filters.shape) count++;
        if (filters.style) count++;
        if (filters.colors && filters.colors.length > 0) count++;
        setActiveFilterCount(count);
    }, [filters]);

    useEffect(() => {
        const logosData = location.state?.logos;
        const searchType = location.state?.searchType;
        const searchMode = location.state?.searchMode;
        const activeFiltersCountFromState = location.state?.activeFiltersCount;

        if (logosData && Array.isArray(logosData) && logosData.length > 0 && !hasSearched) {
            console.log('📥 Received logos from navigation state:', logosData);
            setLogos(logosData);
            setTotalResults(logosData.length);
            setHasSearched(true);
            setCurrentSearchMode('popular');
        } else if (searchMode && !hasSearched) {
            setCurrentSearchMode(searchMode === 'strict' ? 'EXACT MATCH' : 'RECOMMENDATIONS');
            fetchLogosWithMode(searchMode);
            setHasSearched(true);
        } else if (location.state?.filters && !hasSearched) {
            setFilters(location.state.filters);
            fetchLogos();
            setHasSearched(true);
        } else if (!hasSearched && !logosData) {
            fetchLogos();
            setHasSearched(true);
        }
    }, [location.state, hasSearched, user]);

    useEffect(() => {
        if (userId && !loadingUser) {
            fetchUserBucket(userId);
            fetchLikedCount();
        } else {
            setSavedLogos([]);
            setLikedCount(0);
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

            console.log('🔍 Fetching user by email:', email);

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
                        console.log('✅ Found userId from token payload:', payload.userId);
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

    const fetchUserBucket = async (targetUserId) => {
        if (!targetUserId) {
            console.log('No user ID provided for fetching bucket');
            setSavedLogos([]);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            console.log(`🪣 Fetching bucket for user ID: ${targetUserId}`);

            const response = await axios.get(`${BUCKET_API_BASE_URL}/user/${targetUserId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && response.data.logos && Array.isArray(response.data.logos)) {
                setUserBucket(response.data);
                const savedLogoIds = response.data.logos
                    .filter(logo => logo && logo.id)
                    .map(logo => logo.id);
                console.log(`✅ Loaded ${savedLogoIds.length} saved logos for user ${targetUserId}`);
                setSavedLogos(savedLogoIds);
            } else {
                console.log('Bucket found but empty or no logos array for user', targetUserId);
                setSavedLogos([]);
            }
        } catch (error) {
            console.error('❌ Error fetching user bucket:', error);
            if (error.response?.status === 404) {
                console.log('Bucket not found for user', targetUserId, '- user has no saved logos');
                setSavedLogos([]);
            } else {
                console.log('Other error fetching bucket:', error.response?.status);
                setSavedLogos([]);
            }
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

    const handleCustomizeLogo = (logo) => {
        console.log('🎨 Customize logo clicked:', logo);

        if (!logo || !logo.id) {
            console.error('Invalid logo data');
            return;
        }

        const logoToEdit = {
            id: logo.id,
            category: logo.category,
            shape: logo.shape,
            style: logo.style,
            colors: logo.colors,
            imageUrl: logo.imageUrl,
            svgUrl: logo.svgUrl,
            likeCount: logo.likeCount,
            text: logo.text || '',
            color: logo.color || '#4169E1',
            textX: logo.textX || 50,
            textY: logo.textY || 150,
            textRotation: logo.textRotation || 0,
            textOpacity: logo.textOpacity || 1,
            fontFamily: logo.fontFamily || 'Arial',
            fontSize: logo.fontSize || 24,
            backgroundColor: logo.backgroundColor || '#ffffff',
            imageOpacity: logo.imageOpacity || 1,
            scale: logo.scale || 1.0,
            flip: logo.flip || 'none',
            filter: logo.filter || 'none',
            brightness: logo.brightness || 100,
            contrast: logo.contrast || 100,
            saturation: logo.saturation || 100
        };

        navigate('/edit', {
            state: {
                logoToEdit: logoToEdit,
                fromLogosPage: true
            }
        });
    };

    const fetchLogosWithMode = async (searchMode) => {
        if (!user) {
            setError('User not authenticated');
            return;
        }

        setLoading(true);
        setError('');
        setFailedImages({});

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('No authentication token found. Please login again.');
                setLoading(false);
                logout();
                return;
            }

            const requestBody = {};
            if (filters.category) requestBody.category = filters.category;
            if (filters.shape) requestBody.shape = filters.shape;
            if (filters.style) requestBody.style = filters.style;
            if (filters.colors && filters.colors.length > 0) requestBody.colors = filters.colors;

            let apiUrl;
            if (searchMode === 'strict') {
                apiUrl = API_BASE_URL_STRICT;
                console.log('🔍 Using STRICT search (exact match)');
            } else {
                apiUrl = API_BASE_URL_PRIORITY;
                console.log('🎯 Using PRIORITY search (recommendations)');
            }

            console.log('📤 Request body for logos:', requestBody);

            const response = await axios.post(apiUrl, requestBody, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                timeout: 10000
            });

            console.log('📥 Logos response received:', response.data);

            if (response.data && Array.isArray(response.data.logos)) {
                const processedLogos = response.data.logos.map(logo => ({
                    ...logo,
                    imageUrl: logo.imageUrl ? logo.imageUrl.split('/').pop() : null
                }));
                setLogos(processedLogos);
                setTotalResults(response.data.totalResults || response.data.logos.length);
                setError('');
            } else if (Array.isArray(response.data)) {
                const processedLogos = response.data.map(logo => ({
                    ...logo,
                    imageUrl: logo.imageUrl ? logo.imageUrl.split('/').pop() : null
                }));
                setLogos(processedLogos);
                setTotalResults(response.data.length);
                setError('');
            } else {
                setLogos([]);
                setTotalResults(0);
                setError('No logos found or invalid response format');
            }
        } catch (error) {
            console.error('❌ Error fetching logos:', error);
            handleApiError(error, 'fetching logos');
            setLogos([]);
            setTotalResults(0);
        } finally {
            setLoading(false);
        }
    };

    const fetchLogos = async () => {
        if (!user) {
            setError('User not authenticated');
            return;
        }

        setLoading(true);
        setError('');
        setFailedImages({});

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('No authentication token found. Please login again.');
                setLoading(false);
                logout();
                return;
            }

            const requestBody = {};
            if (filters.category) requestBody.category = filters.category;
            if (filters.shape) requestBody.shape = filters.shape;
            if (filters.style) requestBody.style = filters.style;
            if (filters.colors && filters.colors.length > 0) requestBody.colors = filters.colors;

            let activeFiltersCount = 0;
            if (filters.category) activeFiltersCount++;
            if (filters.shape) activeFiltersCount++;
            if (filters.style) activeFiltersCount++;
            if (filters.colors && filters.colors.length > 0) activeFiltersCount++;

            let apiUrl;
            if (activeFiltersCount === 1) {
                apiUrl = API_BASE_URL_STRICT;
                setCurrentSearchMode('EXACT MATCH');
                console.log('🔍 Using STRICT search (1 filter selected)');
            } else {
                apiUrl = API_BASE_URL_PRIORITY;
                setCurrentSearchMode('RECOMMENDATIONS');
                console.log(`🎯 Using PRIORITY search (${activeFiltersCount} filters selected)`);
            }

            console.log('📤 Request body for logos:', requestBody);

            const response = await axios.post(apiUrl, requestBody, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                timeout: 10000
            });

            console.log('📥 Logos response received:', response.data);

            if (response.data && Array.isArray(response.data.logos)) {
                const processedLogos = response.data.logos.map(logo => ({
                    ...logo,
                    imageUrl: logo.imageUrl ? logo.imageUrl.split('/').pop() : null
                }));
                setLogos(processedLogos);
                setTotalResults(response.data.totalResults || response.data.logos.length);
                setError('');
            } else if (Array.isArray(response.data)) {
                const processedLogos = response.data.map(logo => ({
                    ...logo,
                    imageUrl: logo.imageUrl ? logo.imageUrl.split('/').pop() : null
                }));
                setLogos(processedLogos);
                setTotalResults(response.data.length);
                setError('');
            } else {
                setLogos([]);
                setTotalResults(0);
                setError('No logos found or invalid response format');
            }
        } catch (error) {
            console.error('❌ Error fetching logos:', error);
            handleApiError(error, 'fetching logos');
            setLogos([]);
            setTotalResults(0);
        } finally {
            setLoading(false);
        }
    };

    const addLogoToBucket = async (logoId) => {
        if (!userId || !logoId) {
            return false;
        }

        setSavingLogos(prev => ({ ...prev, [logoId]: true }));

        try {
            const token = localStorage.getItem('token');
            const requestBody = {
                userId: userId,
                logoId: logoId
            };

            console.log('📤 Adding logo to bucket for user:', userId, 'logo:', logoId);

            const response = await axios.post(`${BUCKET_API_BASE_URL}/add-logo`, requestBody, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('✅ Logo added to bucket:', response.data);

            setSavedLogos(prev => {
                const prevArray = Array.isArray(prev) ? prev : [];
                return [...prevArray, logoId];
            });

            setLikedCount(prev => prev + 1);

            if (response.data && response.data.logos) {
                setUserBucket(response.data);
            }

            return true;
        } catch (error) {
            console.error('❌ Error adding logo to bucket:', error);
            return false;
        } finally {
            setSavingLogos(prev => ({ ...prev, [logoId]: false }));
        }
    };

    const removeLogoFromBucket = async (logoId) => {
        if (!userId || !logoId) {
            return false;
        }

        setSavingLogos(prev => ({ ...prev, [logoId]: true }));

        try {
            const token = localStorage.getItem('token');
            const requestBody = {
                userId: userId,
                logoId: logoId
            };

            console.log('📤 Removing logo from bucket for user:', userId, 'logo:', logoId);

            const response = await axios.delete(`${BUCKET_API_BASE_URL}/remove-logo`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                data: requestBody
            });

            console.log('✅ Logo removed from bucket:', response.data);

            setSavedLogos(prev => {
                const prevArray = Array.isArray(prev) ? prev : [];
                return prevArray.filter(id => id !== logoId);
            });

            setLikedCount(prev => Math.max(0, prev - 1));

            if (response.data && response.data.logos) {
                setUserBucket(response.data);
            }

            return true;
        } catch (error) {
            console.error('❌ Error removing logo from bucket:', error);
            return false;
        } finally {
            setSavingLogos(prev => ({ ...prev, [logoId]: false }));
        }
    };

    const handleLikeLogo = async (logo) => {
        if (!logo || !logo.id) {
            return;
        }

        const logoId = logo.id;
        const isCurrentlySaved = Array.isArray(savedLogos) ? savedLogos.includes(logoId) : false;

        if (isCurrentlySaved) {
            await removeLogoFromBucket(logoId);
        } else {
            await addLogoToBucket(logoId);
        }
    };

    const isLogoSaved = (logo) => {
        if (!logo || !logo.id) return false;
        const logoId = logo.id;
        return Array.isArray(savedLogos) ? savedLogos.includes(logoId) : false;
    };

    const handleApiError = (error, action = 'performing action') => {
        if (error.response) {
            const status = error.response.status;
            const data = error.response.data;

            if (status === 401 || status === 403) {
                setError('Access denied. Please login again.');
                logout();
                setTimeout(() => navigate('/'), 2000);
            } else if (status === 404) {
                setError('Resource not found');
            } else if (status === 500) {
                setError('Server error. Please try again later.');
            } else {
                setError(data.message || `Error ${status}: ${data.error || `Error ${action}`}`);
            }
        } else if (error.request) {
            setError('Cannot connect to server. Please check if backend is running.');
        } else {
            setError(error.message || `An error occurred while ${action}`);
        }
    };

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleClearFilters = () => {
        setFilters({
            category: '',
            shape: '',
            style: '',
            colors: [],
            searchQuery: ''
        });
    };

    const handleSearch = () => {
        if (activeFilterCount === 0) {
            if (window.confirm('No filters selected. This will show ALL logos. Continue?')) {
                fetchLogos();
            }
        } else {
            fetchLogos();
        }
    };

    const handleDownloadLogo = async (logo) => {
        try {
            const token = localStorage.getItem('token');
            const imageUrl = getImageUrl(logo.imageUrl);

            if (!imageUrl) {
                return;
            }

            const response = await axios.get(imageUrl, {
                responseType: 'blob',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `logo-${logo.id || 'unknown'}-${logo.category || 'logo'}.png`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading logo:', error);
        }
    };

    const handleGenerateAndDownloadSvg = async (logo) => {
        if (!logo || !logo.id) {
            return;
        }

        setGeneratingSvg(prev => ({ ...prev, [logo.id]: true }));

        try {
            const token = localStorage.getItem('token');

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
                return;
            }

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `logo-${logo.id}-${logo.category || 'logo'}.svg`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error generating SVG:', error);
        } finally {
            setGeneratingSvg(prev => ({ ...prev, [logo.id]: false }));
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

    const handleEditedLogos = () => {
        handleMenuClose();
        navigate('/my-edited-logos');
    };

    const handleLikedClick = () => {
        if (!user) {
            return;
        }
        navigate('/saved-logos');
    };

    const handleNavbarSearchClick = () => {
        if (!user) {
            return;
        }
        navigate('/logos', {
            state: { filters: {} }
        });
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

    const handleInputFocus = () => setIsInputFocused(true);
    const handleInputBlur = () => setIsInputFocused(false);

    const inputStyles = {
        '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '12px',
            color: '#333333',
            '& fieldset': { borderColor: 'rgba(0,0,0,0.1)' },
            '&:hover fieldset': { borderColor: '#5C80F6' },
            '&.Mui-focused fieldset': { borderColor: '#5C80F6' },
        },
        '& .MuiInputLabel-root': { color: '#666666' },
        '& .MuiInputLabel-root.Mui-focused': { color: '#5C80F6' },
        '& .MuiSvgIcon-root': { color: '#666666' },
        '& .MuiSelect-select': {
            padding: '12px 14px',
        }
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
                <CircularProgress sx={{ color: '#5C80F6' }} />
                <Typography>Loading user information...</Typography>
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
                <CircularProgress sx={{ color: '#5C80F6' }} />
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
                        rgba(118, 75, 162, ${isInputFocused ? '0.1' : '0.2'}) 0%,
                        transparent 50%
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
                @keyframes heartbeat {
                    0% { transform: scale(1); }
                    25% { transform: scale(1.1); }
                    50% { transform: scale(1); }
                    75% { transform: scale(1.1); }
                    100% { transform: scale(1); }
                }
                @keyframes gradient {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
            `}</style>

            {/* Header/Navbar */}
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

                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {user ? (
                                <>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
                                        <MenuItem onClick={handleDashboard}>
                                            <PersonIcon sx={{ mr: 2, fontSize: '20px', color: '#666666' }} />
                                            Dashboard
                                        </MenuItem>
                                        <MenuItem onClick={handleProfile}>
                                            <PersonIcon sx={{ mr: 2, fontSize: '20px', color: '#666666' }} />
                                            {t('profile')}
                                        </MenuItem>
                                        <MenuItem onClick={handleLogout}>
                                            <LogoutIcon sx={{ mr: 2, fontSize: '20px', color: '#666666' }} />
                                            {t('logout')}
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
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
                                        }}
                                        onClick={() => navigate('/')}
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
                                        onClick={() => navigate('/')}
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
            <main style={{ position: 'relative', zIndex: 1, paddingTop: '40px', paddingBottom: '60px' }}>
                <Container maxWidth="xl">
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
                            mb: 2,
                            position: 'relative'
                        }}>
                            <Box sx={{
                                position: 'absolute',
                                right: 0,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1
                            }}>
                                {savedLogosCount > 0 && (
                                    <Tooltip title={`${savedLogosCount} logos in favorites`}>
                                        <Badge
                                            badgeContent={savedLogosCount}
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

                                <IconButton
                                    onClick={() => setShowFilters(!showFilters)}
                                    sx={{
                                        color: '#5C80F6',
                                        '&:hover': {
                                            backgroundColor: 'rgba(92, 128, 246, 0.1)'
                                        }
                                    }}
                                >
                                    <FilterListIcon />
                                    {activeFilterCount > 0 && (
                                        <Badge
                                            badgeContent={activeFilterCount}
                                            color="primary"
                                            sx={{
                                                '& .MuiBadge-badge': {
                                                    top: 5,
                                                    right: 5,
                                                    backgroundColor: '#5C80F6',
                                                    color: '#FFFFFF'
                                                }
                                            }}
                                        />
                                    )}
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>

                    {error && (
                        <Alert
                            severity="error"
                            sx={{
                                mb: 3,
                                borderRadius: '12px',
                                backgroundColor: '#FED7D7',
                                color: '#C53030',
                                border: '1px solid #FEB2B2'
                            }}
                            action={
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={fetchLogos}
                                    sx={{ color: '#C53030' }}
                                >
                                    Retry
                                </Button>
                            }
                        >
                            {error}
                        </Alert>
                    )}

                    {showFilters && (
                        <Paper sx={{
                            p: 3,
                            mb: 4,
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            backdropFilter: 'blur(15px)',
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            borderRadius: '16px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                        }}>
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                mb: 3
                            }}>
                                <Typography variant="h6" sx={{
                                    color: '#333333',
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1
                                }}>
                                    <FilterListIcon sx={{ color: '#5C80F6' }} />
                                    Filters
                                    {activeFilterCount > 0 && (
                                        <Chip
                                            label={`${activeFilterCount} active`}
                                            size="small"
                                            sx={{
                                                backgroundColor: '#5C80F6',
                                                color: '#FFFFFF',
                                                ml: 1,
                                                fontWeight: 600
                                            }}
                                        />
                                    )}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Button
                                        size="small"
                                        onClick={handleClearFilters}
                                        disabled={activeFilterCount === 0}
                                        sx={{
                                            color: '#F87171',
                                            '&:hover': {
                                                backgroundColor: 'rgba(248, 113, 113, 0.1)'
                                            },
                                            '&:disabled': {
                                                color: '#9CA3AF'
                                            }
                                        }}
                                    >
                                        Clear All
                                    </Button>
                                    <Button
                                        size="small"
                                        variant="contained"
                                        onClick={handleSearch}
                                        startIcon={<SearchIcon />}
                                        disabled={loading}
                                        sx={{
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            color: '#FFFFFF',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                                            },
                                            '&:disabled': {
                                                background: '#E2E8F0',
                                                color: '#9CA3AF'
                                            }
                                        }}
                                    >
                                        {loading ? (
                                            <CircularProgress size={16} sx={{ color: '#FFFFFF' }} />
                                        ) : 'Search Logos'}
                                    </Button>
                                </Box>
                            </Box>

                            {activeFilterCount > 0 && currentSearchMode && (
                                <Box sx={{
                                    mb: 3,
                                    p: 2,
                                    borderRadius: '12px',
                                    backgroundColor: 'rgba(102, 126, 234, 0.08)',
                                    border: '1px solid rgba(102, 126, 234, 0.2)'
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                        <Typography variant="body2" sx={{ color: '#5C80F6', fontWeight: 600 }}>
                                            Search Mode:
                                        </Typography>
                                        <Chip
                                            label={currentSearchMode}
                                            size="small"
                                            sx={{
                                                backgroundColor: currentSearchMode === 'EXACT MATCH' ? '#4CAF50' : '#FF9800',
                                                color: '#FFFFFF',
                                                fontWeight: 600
                                            }}
                                        />
                                        <Typography variant="body2" sx={{ color: '#666666', ml: 1 }}>
                                            ({activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} selected)
                                        </Typography>
                                    </Box>
                                </Box>
                            )}

                            {activeFilterCount > 0 && (
                                <Box sx={{
                                    mb: 3,
                                    p: 2,
                                    borderRadius: '12px',
                                    backgroundColor: 'rgba(102, 126, 234, 0.08)',
                                    border: '1px solid rgba(102, 126, 234, 0.2)'
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                        <Typography variant="body2" sx={{ color: '#5C80F6', fontWeight: 600 }}>
                                            Active Filters:
                                        </Typography>
                                        {filters.category && (
                                            <Chip
                                                label={`Category: ${filters.category}`}
                                                size="small"
                                                onDelete={() => handleFilterChange('category', '')}
                                                sx={{ backgroundColor: '#5C80F6', color: '#FFFFFF' }}
                                            />
                                        )}
                                        {filters.shape && (
                                            <Chip
                                                label={`Shape: ${filters.shape}`}
                                                size="small"
                                                onDelete={() => handleFilterChange('shape', '')}
                                                sx={{ backgroundColor: '#5C80F6', color: '#FFFFFF' }}
                                            />
                                        )}
                                        {filters.style && (
                                            <Chip
                                                label={`Style: ${filters.style}`}
                                                size="small"
                                                onDelete={() => handleFilterChange('style', '')}
                                                sx={{ backgroundColor: '#5C80F6', color: '#FFFFFF' }}
                                            />
                                        )}
                                        {filters.colors && filters.colors.map(color => {
                                            const bgColor = getColorValue(color);
                                            const textColor = getTextColor(bgColor);
                                            return (
                                                <Chip
                                                    key={color}
                                                    label={`${t('color')}: ${color.replace('_', ' ')}`}
                                                    size="small"
                                                    onDelete={() => handleFilterChange('colors', filters.colors.filter(c => c !== color))}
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
                                    </Box>
                                </Box>
                            )}

                            <Grid container spacing={3}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <FormControl fullWidth sx={inputStyles}>
                                        <InputLabel sx={{ color: '#666666' }}>Category</InputLabel>
                                        <Select
                                            value={filters.category}
                                            label="Category"
                                            onChange={(e) => handleFilterChange('category', e.target.value)}
                                            sx={{ color: '#333333' }}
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
                                        <InputLabel sx={{ color: '#666666' }}>Shape</InputLabel>
                                        <Select
                                            value={filters.shape}
                                            label="Shape"
                                            onChange={(e) => handleFilterChange('shape', e.target.value)}
                                            sx={{ color: '#333333' }}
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
                                        <InputLabel sx={{ color: '#666666' }}>Style</InputLabel>
                                        <Select
                                            value={filters.style}
                                            label="Style"
                                            onChange={(e) => handleFilterChange('style', e.target.value)}
                                            sx={{ color: '#333333' }}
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
                                        <InputLabel sx={{ color: '#666666' }}>Colors</InputLabel>
                                        <Select
                                            multiple
                                            value={filters.colors || []}
                                            label="Colors"
                                            onChange={(e) => handleFilterChange('colors', e.target.value)}
                                            input={<OutlinedInput label="Colors" />}
                                            renderValue={(selected) => (
                                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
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
                                                                onDelete={() => handleFilterChange('colors', filters.colors.filter(c => c !== value))}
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
                                                                backgroundColor: 'rgba(102, 126, 234, 0.1)'
                                                            },
                                                            '&.Mui-selected': {
                                                                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                                                                '&:hover': {
                                                                    backgroundColor: 'rgba(102, 126, 234, 0.3)'
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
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
                        </Paper>
                    )}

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
                                Searching result
                                <Typography component="span" sx={{
                                    color: '#666666',
                                    ml: 1,
                                    fontSize: '0.875rem'
                                }}>
                                    ({totalResults} found)
                                </Typography>
                            </Typography>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                {loading && (
                                    <CircularProgress size={20} sx={{ color: '#5C80F6' }} />
                                )}
                            </Box>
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
                                <CircularProgress sx={{ color: '#5C80F6' }} />
                                <Typography sx={{ color: '#666666' }}>
                                    Searching for logos...
                                </Typography>
                            </Box>
                        ) : logos.length === 0 && hasSearched ? (
                            <Alert severity="info" sx={{
                                backgroundColor: 'rgba(102, 126, 234, 0.08)',
                                border: '1px solid rgba(102, 126, 234, 0.2)',
                                color: '#333333',
                                maxWidth: 600,
                                margin: '0 auto',
                                '& .MuiAlert-icon': {
                                    color: '#5C80F6'
                                }
                            }}>
                                No logos found matching your search criteria.
                            </Alert>
                        ) : logos.length === 0 ? (
                            <Alert severity="info" sx={{
                                backgroundColor: 'rgba(102, 126, 234, 0.08)',
                                border: '1px solid rgba(102, 126, 234, 0.2)',
                                color: '#333333',
                                maxWidth: 600,
                                margin: '0 auto',
                                '& .MuiAlert-icon': {
                                    color: '#5C80F6'
                                }
                            }}>
                                No logos found.
                            </Alert>
                        ) : (
                            <Grid container spacing={3}>
                                {logos.map((logo, index) => {
                                    const imageUrl = getImageUrl(logo.imageUrl);
                                    const isSaved = isLogoSaved(logo);
                                    const isSaving = savingLogos[logo.id];
                                    const isGeneratingSvg = generatingSvg[logo.id];
                                    const hasImageFailed = failedImages[logo.id];

                                    return (
                                        <Grid item xs={12} sm={6} md={4} lg={3} key={logo.id || index}>
                                            <Card sx={{
                                                height: '100%',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                                border: '1px solid rgba(0, 0, 0, 0.1)',
                                                borderRadius: '12px',
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    borderColor: '#5C80F6',
                                                    boxShadow: '0 8px 32px rgba(102, 126, 234, 0.15)',
                                                    backgroundColor: '#FFFFFF'
                                                }
                                            }}>
                                                <Box sx={{
                                                    position: 'relative',
                                                    height: '280px',
                                                    backgroundColor: '#F5F5F7',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    borderRadius: '12px 12px 0 0',
                                                    overflow: 'hidden',
                                                    p: 3
                                                }}>
                                                    {imageUrl && !hasImageFailed ? (
                                                        <CardMedia
                                                            component="img"
                                                            image={imageUrl}
                                                            alt="Logo"
                                                            sx={{
                                                                height: '100%',
                                                                width: '100%',
                                                                objectFit: 'contain',
                                                                transition: 'transform 0.3s ease',
                                                                '&:hover': {
                                                                    transform: 'scale(1.05)'
                                                                }
                                                            }}
                                                            onError={(e) => handleImageError(logo.id, imageUrl)}
                                                        />
                                                    ) : (
                                                        <Box sx={{
                                                            width: '100%',
                                                            height: '100%',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            backgroundColor: 'rgba(102, 126, 234, 0.05)',
                                                            color: '#5C80F6'
                                                        }}>
                                                            <Typography>⚠️ Image not available</Typography>
                                                        </Box>
                                                    )}

                                                    <Box sx={{
                                                        position: 'absolute',
                                                        top: '10px',
                                                        right: '10px',
                                                        zIndex: 10
                                                    }}>
                                                        <Tooltip title={isSaved ? "Remove from favorites" : "Add to favorites"}>
                                                            <IconButton
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleLikeLogo(logo);
                                                                }}
                                                                disabled={isSaving || !userId}
                                                                size="small"
                                                                sx={{
                                                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                                                    color: isSaved ? '#FF69B4' : '#666666',
                                                                    '&:hover': {
                                                                        backgroundColor: '#FFFFFF',
                                                                        transform: 'scale(1.1)',
                                                                        color: isSaved ? '#FF1493' : '#5C80F6'
                                                                    },
                                                                    transition: 'all 0.2s ease',
                                                                    backdropFilter: 'blur(4px)',
                                                                    border: isSaved ? '1px solid #FF69B4' : '1px solid rgba(0,0,0,0.1)',
                                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                                                                }}
                                                            >
                                                                {isSaving ? (
                                                                    <CircularProgress size={16} sx={{ color: isSaved ? '#FF69B4' : '#5C80F6' }} />
                                                                ) : isSaved ? (
                                                                    <FavoriteIcon fontSize="small" />
                                                                ) : (
                                                                    <FavoriteBorderIcon fontSize="small" />
                                                                )}
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Box>

                                                    {logo.likeCount > 0 && (
                                                        <Box sx={{
                                                            position: 'absolute',
                                                            bottom: '10px',
                                                            left: '10px',
                                                            zIndex: 10,
                                                            backgroundColor: 'rgba(0,0,0,0.7)',
                                                            borderRadius: '20px',
                                                            padding: '4px 10px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 0.5
                                                        }}>
                                                            <FavoriteIcon sx={{ fontSize: 12, color: '#FF69B4' }} />
                                                            <Typography sx={{ fontSize: 12, color: '#FFFFFF', fontWeight: 500 }}>
                                                                {logo.likeCount}
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                </Box>

                                                <CardActions sx={{ p: 2, display: 'flex', gap: 1 }}>
                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        startIcon={<EditIcon />}
                                                        onClick={() => handleCustomizeLogo(logo)}
                                                        fullWidth
                                                        sx={{
                                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                            color: '#FFFFFF',
                                                            '&:hover': {
                                                                background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                                                            },
                                                            textTransform: 'none',
                                                            fontWeight: 600,
                                                            py: 1.2,
                                                            flex: 2
                                                        }}
                                                    >
                                                        Customize
                                                    </Button>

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

                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={<InsertDriveFileIcon />}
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
                                                        {isGeneratingSvg ? (
                                                            <CircularProgress size={16} sx={{ color: '#FFA500' }} />
                                                        ) : (
                                                            'SVG'
                                                        )}
                                                    </Button>
                                                </CardActions>
                                            </Card>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        )}
                    </Box>
                </Container>
            </main>
        </div>
    );
};

export default LogosPage;
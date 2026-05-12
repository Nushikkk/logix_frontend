import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Container,
    Grid,
    Box,
    Typography,
    Paper,
    Alert,
    CircularProgress,
    Button,
    IconButton,
    Tooltip,
    Chip,
    Menu,
    MenuItem,
    Badge,
    Snackbar,
    TextField,
    Slider,
    FormControl,
    Select,
    Card,
    CardContent,
    CardHeader,
    Divider,
    Modal,
    InputLabel
} from '@mui/material';
import ImageIcon from '@mui/icons-material/Image';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import CreateIcon from '@mui/icons-material/Create';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import FormatSizeIcon from '@mui/icons-material/FormatSize';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import SchoolIcon from '@mui/icons-material/School';
import InfoIcon from '@mui/icons-material/Info';
import RefreshIcon from '@mui/icons-material/Refresh';
import SaveIcon from '@mui/icons-material/Save';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import ImageEditor from '../components/ImageEditor';
import { downloadImage, decodeJWT, getProcessedImageWithEditsUrl, getProcessedImageUrl } from '../services/api';
import LoginPage from './LoginPage';
import SignUpPage from './SignUpPage';
import VerifyCodePage from './VerifyCodePage';
import axios from 'axios';

const BUCKET_API_BASE_URL = 'http://localhost:8081/api/public/bucket';
const USER_API_BASE_URL = 'http://localhost:8081/api/public/user';
const BASE_URL = 'http://localhost:8081';
const API_BASE_URL = 'http://localhost:8081';

function EditPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const { language, changeLanguage, t } = useLanguage();

    const [selectedImage, setSelectedImage] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [userId, setUserId] = useState(null);
    const [loadingUser, setLoadingUser] = useState(true);
    const [editorKey, setEditorKey] = useState(Date.now());

    const [textObjects, setTextObjects] = useState([]);
    const [selectedTextId, setSelectedTextId] = useState(null);
    const [isAddingText, setIsAddingText] = useState(false);

    // Image properties state
    const [imageMetadata, setImageMetadata] = useState({
        imageX: 0,
        imageY: 0,
        flip: 'none',
        filter: 'none',
        brightness: 100,
        contrast: 100,
        saturation: 100,
    });
    const [editing, setEditing] = useState(false);

    const selectedText = textObjects.find(t => t.id === selectedTextId);

    const [initialTextSettings, setInitialTextSettings] = useState({
        content: 'New Text',
        color: '#4169E1',
        positionX: 50,
        positionY: 150,
        fontSize: 24,
        fontFamily: 'Arial',
        backgroundColor: 'transparent',
        rotation: 0
    });

    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [isLikedHovered, setIsLikedHovered] = useState(false);
    const [likedCount, setLikedCount] = useState(0);
    const [isLoadingLikedCount, setIsLoadingLikedCount] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    const [loginModalOpen, setLoginModalOpen] = useState(false);
    const [signupModalOpen, setSignupModalOpen] = useState(false);
    const [verifyModalOpen, setVerifyModalOpen] = useState(false);
    const [verifyEmail, setVerifyEmail] = useState('');
    const [savingLogo, setSavingLogo] = useState(false);

    const fontFamilies = [
        'Arial', 'Helvetica', 'Times New Roman', 'Courier New',
        'Verdana', 'Georgia', 'Palatino', 'Garamond',
        'Comic Sans MS', 'Trebuchet MS', 'Arial Black', 'Impact'
    ];

    const getOriginalImageUrl = (imagePath) => {
        if (!imagePath) return '';
        if (imagePath.startsWith('http')) return imagePath;

        let filename = imagePath;
        if (imagePath.includes('/')) {
            filename = imagePath.substring(imagePath.lastIndexOf('/') + 1);
        }

        return `${API_BASE_URL}/uploads/${filename}`;
    };

    useEffect(() => {
        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        } else {
            setUserInitial('');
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
        if (!user) {
            setError('Please login to edit logos');
            setTimeout(() => navigate('/'), 2000);
        } else {
            fetchUserIdFromEmail();
        }
    }, [user, navigate]);

    const fetchUserIdFromEmail = async () => {
        if (!user || !user.email) {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const decoded = decodeJWT(token);
                    const email = decoded?.sub;
                    if (email) {
                        console.log('📧 Getting userId from email:', email);
                        const response = await axios.get(`${USER_API_BASE_URL}/get/${encodeURIComponent(email)}`, {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        });
                        if (response.data && response.data.userId) {
                            console.log('✅ Found userId from token:', response.data.userId);
                            setUserId(response.data.userId);
                            setLoadingUser(false);
                            return;
                        }
                    }
                } catch (e) {
                    console.error('Error decoding token:', e);
                }
            }
            setUserId(1);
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
                console.warn('No userId found, using default');
                setUserId(1);
            }
        } catch (error) {
            console.error('❌ Error fetching user:', error);
            setUserId(1);
        } finally {
            setLoadingUser(false);
        }
    };

    useEffect(() => {
        if (userId && !loadingUser) {
            fetchLikedCount();
        }
    }, [userId, loadingUser]);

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
            setLikedCount(0);
        } finally {
            setIsLoadingLikedCount(false);
        }
    };

    useEffect(() => {
        if (location.state?.logoToEdit) {
            const logoFromState = location.state.logoToEdit;

            console.log('📝 Editing logo from:', location.state.fromMyEditedPage ? 'MyEditedLogosPage' : 'LogosPage');
            console.log('📸 Original logo ID:', logoFromState.id);
            console.log('📝 Text elements from state:', logoFromState.textElements);
            console.log('🎨 Image metadata from state:', {
                filter: logoFromState.filter,
                contrast: logoFromState.contrast,
                brightness: logoFromState.brightness,
                saturation: logoFromState.saturation,
                imageX: logoFromState.imageX,
                imageY: logoFromState.imageY,
                flip: logoFromState.flip
            });

            const originalImageUrl = getOriginalImageUrl(logoFromState.imageUrl);
            console.log('📸 Original image URL:', originalImageUrl);

            const editorImage = {
                id: logoFromState.id,
                originalFilename: `${logoFromState.category || 'Logo'} - ${logoFromState.id || ''}`,
                fileUrl: originalImageUrl,
                fileType: 'image/png',
                fileSize: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                metadata: {
                    imageRotation: logoFromState.imageRotation || 0,
                    imageX: logoFromState.imageX !== undefined ? logoFromState.imageX : 0,
                    imageY: logoFromState.imageY !== undefined ? logoFromState.imageY : 0,
                    flip: logoFromState.flip || 'none',
                    filter: logoFromState.filter || 'none',
                    brightness: logoFromState.brightness !== undefined ? logoFromState.brightness : 100,
                    contrast: logoFromState.contrast !== undefined ? logoFromState.contrast : 100,
                    saturation: logoFromState.saturation !== undefined ? logoFromState.saturation : 100,
                }
            };

            console.log('📸 Setting selectedImage with metadata:', editorImage.metadata);
            setSelectedImage(editorImage);

            // Set image metadata state
            setImageMetadata({
                imageX: editorImage.metadata.imageX,
                imageY: editorImage.metadata.imageY,
                flip: editorImage.metadata.flip,
                filter: editorImage.metadata.filter,
                brightness: editorImage.metadata.brightness,
                contrast: editorImage.metadata.contrast,
                saturation: editorImage.metadata.saturation,
            });

            if (logoFromState.textElements && logoFromState.textElements.length > 0) {
                console.log('📝 Restoring multiple text elements:', logoFromState.textElements.length);
                const validatedTextElements = logoFromState.textElements.map((text, index) => ({
                    id: text.id || `text_${Date.now()}_${index}`,
                    content: text.content || '',
                    color: text.color || '#4169E1',
                    positionX: Math.max(0, text.positionX || text.x || 50),
                    positionY: Math.max(0, text.positionY || text.y || 150),
                    x: Math.max(0, text.x || 50),
                    y: Math.max(0, text.y || 150),
                    fontSize: text.fontSize || 24,
                    fontFamily: text.fontFamily || 'Arial',
                    backgroundColor: text.backgroundColor || 'transparent',
                    rotation: text.rotation || 0,
                    isSelected: text.isSelected !== undefined ? text.isSelected : index === 0
                }));
                setTextObjects(validatedTextElements);

                const selectedText = validatedTextElements.find(t => t.isSelected) || validatedTextElements[0];
                if (selectedText) {
                    setSelectedTextId(selectedText.id);
                    setInitialTextSettings(selectedText);
                }
            } else if (logoFromState.text) {
                const singleText = {
                    id: `text_${Date.now()}_main`,
                    content: logoFromState.text || '',
                    color: logoFromState.color || '#4169E1',
                    positionX: Math.max(0, logoFromState.textX || 50),
                    positionY: Math.max(0, logoFromState.textY || 150),
                    fontSize: logoFromState.fontSize || 24,
                    fontFamily: logoFromState.fontFamily || 'Arial',
                    backgroundColor: logoFromState.backgroundColor || 'transparent',
                    rotation: logoFromState.textRotation || 0,
                    isSelected: true
                };
                setTextObjects([singleText]);
                setSelectedTextId(singleText.id);
                setInitialTextSettings(singleText);
            } else {
                setTextObjects([]);
                setSelectedTextId(null);
            }

            setEditorKey(Date.now());
            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

    const handleImageMetadataChange = (field, value) => {
        setImageMetadata(prev => ({ ...prev, [field]: value }));
        setEditing(true);
    };

    const handleImageMetadataReset = () => {
        if (selectedImage) {
            setImageMetadata({
                imageX: selectedImage.metadata?.imageX || 0,
                imageY: selectedImage.metadata?.imageY || 0,
                flip: selectedImage.metadata?.flip || 'none',
                filter: selectedImage.metadata?.filter || 'none',
                brightness: selectedImage.metadata?.brightness || 100,
                contrast: selectedImage.metadata?.contrast || 100,
                saturation: selectedImage.metadata?.saturation || 100,
            });
            setEditing(false);
            showSnackbar('Settings reset to original values', 'info');
        }
    };

    const handleSaveChanges = async () => {
        if (!selectedImage || !userId) {
            showSnackbar('No logo selected or user not logged in', 'error');
            return;
        }

        setSavingLogo(true);

        try {
            const token = localStorage.getItem('token');

            const requestData = {
                userId: userId,
                logoId: selectedImage.id,
                textElements: textObjects.map(text => ({
                    content: text.content || '',
                    color: text.color || '#4169E1',
                    x: Math.max(0, text.positionX || 50),
                    y: Math.max(0, text.positionY || 150),
                    rotation: text.rotation || 0,
                    fontFamily: text.fontFamily || 'Arial',
                    fontSize: text.fontSize || 24,
                    backgroundColor: text.backgroundColor || 'transparent'
                })),
                imageX: imageMetadata.imageX !== undefined ? imageMetadata.imageX : 0,
                imageY: imageMetadata.imageY !== undefined ? imageMetadata.imageY : 0,
                flip: imageMetadata.flip || 'none',
                filter: imageMetadata.filter || 'none',
                brightness: imageMetadata.brightness !== undefined ? imageMetadata.brightness : 100,
                contrast: imageMetadata.contrast !== undefined ? imageMetadata.contrast : 100,
                saturation: imageMetadata.saturation !== undefined ? imageMetadata.saturation : 100,
                filename: selectedImage.originalFilename || `edited-logo-${Date.now()}.png`,
                fileType: 'image/png',
                filePath: selectedImage.fileUrl || ''
            };

            console.log('💾 Saving edited logo with metadata:', {
                filter: requestData.filter,
                contrast: requestData.contrast,
                brightness: requestData.brightness,
                saturation: requestData.saturation,
                textCount: requestData.textElements.length
            });

            const response = await axios.post(`${API_BASE_URL}/api/public/edited-logos/save`, requestData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data) {
                console.log('✅ Logo saved successfully:', response.data);
                showSnackbar('Logo saved successfully!', 'success');
                setEditing(false);

                await fetchLikedCount();

                setTimeout(() => {
                    navigate('/my-edited-logos');
                }, 1500);
            }
        } catch (error) {
            console.error('❌ Error saving edited logo:', error);
            console.error('Error response:', error.response?.data);
            showSnackbar('Failed to save logo: ' + (error.response?.data?.error || error.message), 'error');
        } finally {
            setSavingLogo(false);
        }
    };

    const handleAddText = () => {
        const newText = {
            id: `text_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            content: 'New Text',
            color: '#4169E1',
            positionX: 100,
            positionY: 200,
            fontSize: 24,
            fontFamily: 'Arial',
            backgroundColor: 'transparent',
            rotation: 0,
            isSelected: true
        };

        const updatedTexts = textObjects.map(t => ({
            ...t,
            isSelected: false
        }));

        setTextObjects([...updatedTexts, newText]);
        setSelectedTextId(newText.id);
        setIsAddingText(false);
        showSnackbar('New text added', 'success');
    };

    const handleDeleteSelectedText = () => {
        if (!selectedTextId) {
            showSnackbar('Please select a text to delete', 'warning');
            return;
        }

        const updatedTexts = textObjects.filter(t => t.id !== selectedTextId);
        setTextObjects(updatedTexts);

        if (updatedTexts.length > 0) {
            setSelectedTextId(updatedTexts[0].id);
            setTextObjects(updatedTexts.map((t, index) => ({
                ...t,
                isSelected: index === 0
            })));
        } else {
            setSelectedTextId(null);
        }

        showSnackbar('Text deleted', 'success');
    };

    const handleSelectText = (textId) => {
        const updatedTexts = textObjects.map(t => ({
            ...t,
            isSelected: t.id === textId
        }));
        setTextObjects(updatedTexts);
        setSelectedTextId(textId);
    };

    const handleTextSettingChange = (setting, value) => {
        if (!selectedTextId) return;

        let validatedValue = value;
        if (setting === 'positionX') {
            validatedValue = Math.max(0, Math.min(800, Number(value)));
        }
        if (setting === 'positionY') {
            validatedValue = Math.max(0, Math.min(600, Number(value)));
        }

        const updatedTexts = textObjects.map(t => {
            if (t.id === selectedTextId) {
                return { ...t, [setting]: validatedValue };
            }
            return t;
        });

        setTextObjects(updatedTexts);
        setEditing(true);
    };

    const handleTextPositionChange = (textId, newX, newY) => {
        const validX = Math.max(0, newX);
        const validY = Math.max(0, newY);

        const updatedTexts = textObjects.map(t => {
            if (t.id === textId) {
                return {
                    ...t,
                    positionX: validX,
                    positionY: validY
                };
            }
            return t;
        });

        setTextObjects(updatedTexts);
        setEditing(true);
    };

    const handleTextReset = () => {
        if (!selectedTextId) return;

        const updatedTexts = textObjects.map(t => {
            if (t.id === selectedTextId) {
                return { ...t, ...initialTextSettings };
            }
            return t;
        });
        setTextObjects(updatedTexts);
        setEditing(true);
        showSnackbar('Text settings reset to original', 'info');
    };

    const handleImageUpdate = async (updatedImage) => {
        setSelectedImage(updatedImage);
        setSuccess('Logo updated successfully!');
        showSnackbar('Logo updated successfully!', 'success');
    };

    const handleImageDelete = async (imageId) => {
        setSelectedImage(null);
        setTextObjects([]);
        setSelectedTextId(null);
        setSuccess('Logo deleted successfully!');
        showSnackbar('Logo deleted successfully!', 'success');
        fetchLikedCount();
    };

    const handleApiError = (errorMsg) => {
        setError(errorMsg || 'An error occurred');
        showSnackbar(errorMsg || 'An error occurred', 'error');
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

    const handleMyEditedLogos = () => {
        handleMenuClose();
        navigate('/my-edited-logos');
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
            if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    const handleInputFocus = () => setIsInputFocused(true);
    const handleInputBlur = () => setIsInputFocused(false);

    if (!user) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                bgcolor: '#F5F5F7',
                color: '#333333',
                textAlign: 'center'
            }}>
                <Container maxWidth="md">
                    <Typography variant="h4" gutterBottom sx={{ color: '#4169E1' }}>
                        Authentication Required
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#666666', mb: 4 }}>
                        Please sign in to access the logo editor.
                    </Typography>
                    <Button
                        variant="contained"
                        onClick={() => navigate('/')}
                        sx={{
                            background: 'linear-gradient(135deg, #4169E1 0%, #9b51e0 100%)',
                            color: '#FFFFFF',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #1E3A8A 0%, #6B21E5 100%)'
                            }
                        }}
                    >
                        Go to Homepage
                    </Button>
                </Container>
            </Box>
        );
    }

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
                <CircularProgress sx={{ color: '#4169E1' }} />
                <Typography>Loading your profile...</Typography>
            </Box>
        );
    }

    return (
        <div style={{
            position: 'relative',
            minHeight: '100vh',
            backgroundColor: '#F5F5F7',
            color: '#333333',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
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
                        rgba(65, 105, 225, ${isInputFocused ? '0.1' : '0.2'}) 0%,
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

            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                pointerEvents: 'none',
                opacity: isInputFocused ? 0.4 : 0.6,
                transition: 'opacity 0.5s ease-out'
            }}>
                {[...Array(15)].map((_, i) => (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            width: '3px',
                            height: '3px',
                            background: `rgba(${i % 3 === 0 ? '65, 105, 225' : i % 3 === 1 ? '155, 81, 224' : '47, 128, 237'}, ${isInputFocused ? '0.3' : '0.5'})`,
                            borderRadius: '50%',
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: isInputFocused ? 'none' : `float 15s infinite ${i * 0.5}s ease-in-out`,
                            boxShadow: `0 0 15px rgba(${i % 3 === 0 ? '65, 105, 225' : i % 3 === 1 ? '155, 81, 224' : '47, 128, 237'}, ${isInputFocused ? '0.3' : '0.5'})`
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
                                    color: '#333333',
                                    textTransform: 'uppercase',
                                    '&:hover': {
                                        color: '#667eea',
                                        transform: 'translateY(-2px)'
                                    },
                                    transition: 'all 0.3s ease',
                                    gap: '8px'
                                }}
                                onClick={handleMyEditedLogos}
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

            <main style={{ position: 'relative', zIndex: 1, paddingTop: '40px', paddingBottom: '40px' }}>
                <Container maxWidth="false" sx={{ maxWidth: '1600px !important', px: { xs: 2, sm: 3, md: 4 } }}>
                    {error && (
                        <Alert
                            severity="error"
                            sx={{
                                mb: 2,
                                borderRadius: 2,
                                backgroundColor: '#FED7D7',
                                color: '#C53030',
                                border: '1px solid #FEB2B2'
                            }}
                        >
                            {error}
                        </Alert>
                    )}
                    {success && (
                        <Alert
                            severity="success"
                            sx={{
                                mb: 2,
                                borderRadius: 2,
                                backgroundColor: '#C6F6D5',
                                color: '#276749',
                                border: '1px solid #9AE6B4'
                            }}
                        >
                            {success}
                        </Alert>
                    )}

                    {selectedImage ? (
                        <Box>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                                <Button
                                    variant="contained"
                                    onClick={handleSaveChanges}
                                    disabled={savingLogo}
                                    startIcon={savingLogo ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                                    sx={{
                                        background: 'linear-gradient(135deg, #4169E1 0%, #9b51e0 100%)',
                                        color: '#FFFFFF',
                                        px: 4,
                                        py: 1.5,
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #1E3A8A 0%, #6B21E5 100%)'
                                        }
                                    }}
                                >
                                    {savingLogo ? 'SAVING...' : 'SAVE CHANGES'}
                                </Button>
                            </Box>

                            <Grid
                                container
                                spacing={3}
                                sx={{
                                    width: '100%',
                                    margin: 0
                                }}
                            >
                                {/* Left Column - Image Editor & Image Properties */}
                                <Grid item xs={12} md={7} lg={8}>
                                    {/* Image Editor Component */}
                                    <ImageEditor
                                        key={editorKey}
                                        image={selectedImage}
                                        onUpdate={handleImageUpdate}
                                        onDelete={handleImageDelete}
                                        onError={handleApiError}
                                        textObjects={textObjects}
                                        onTextSelect={handleSelectText}
                                        onTextPositionChange={handleTextPositionChange}
                                        selectedTextId={selectedTextId}
                                        externalMetadata={imageMetadata}
                                        onExternalMetadataChange={(newMetadata) => {
                                            setImageMetadata(newMetadata);
                                            setEditing(true);
                                        }}
                                        showImageProperties={false}
                                    />

                                    {/* Image Properties Card - Now below the editor on the left */}
                                    <Card sx={{
                                        mt: 3,
                                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid rgba(0, 0, 0, 0.1)',
                                        borderRadius: '16px',
                                        color: '#333333',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                                    }}>
                                        <CardHeader
                                            title={
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <ImageIcon sx={{ color: '#4169E1' }} />
                                                        <Typography variant="h6" sx={{ color: '#333333', fontWeight: 600 }}>
                                                            Image Properties
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <Tooltip title="Reset to original values">
                                                            <IconButton
                                                                onClick={handleImageMetadataReset}
                                                                size="small"
                                                                disabled={!editing}
                                                                sx={{
                                                                    color: editing ? '#4169E1' : '#9CA3AF',
                                                                    transition: 'all 0.3s ease'
                                                                }}
                                                            >
                                                                <RefreshIcon />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Box>
                                                </Box>
                                            }
                                            sx={{
                                                borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
                                                pb: 2
                                            }}
                                        />
                                        <CardContent>
                                            <Grid container spacing={2}>
                                                <Grid item xs={6}>
                                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                                        Image Position X: {imageMetadata.imageX || 0}px
                                                    </InputLabel>
                                                    <Slider
                                                        value={imageMetadata.imageX || 0}
                                                        onChange={(e, val) => handleImageMetadataChange('imageX', val)}
                                                        min={-200}
                                                        max={200}
                                                        valueLabelDisplay="auto"
                                                        size="small"
                                                        sx={{ color: '#FF69B4' }}
                                                    />
                                                </Grid>

                                                <Grid item xs={6}>
                                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                                        Image Position Y: {imageMetadata.imageY || 0}px
                                                    </InputLabel>
                                                    <Slider
                                                        value={imageMetadata.imageY || 0}
                                                        onChange={(e, val) => handleImageMetadataChange('imageY', val)}
                                                        min={-200}
                                                        max={200}
                                                        valueLabelDisplay="auto"
                                                        size="small"
                                                        sx={{ color: '#DA70D6' }}
                                                    />
                                                </Grid>

                                                <Grid item xs={6}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel sx={{ color: '#7b1fa2' }}>Flip</InputLabel>
                                                        <Select
                                                            value={imageMetadata.flip || 'none'}
                                                            onChange={(e) => handleImageMetadataChange('flip', e.target.value)}
                                                            label="Flip"
                                                            sx={{ '& .MuiOutlinedInput-notchedOutline': { borderColor: '#DA70D6' } }}
                                                        >
                                                            <MenuItem value="none">None</MenuItem>
                                                            <MenuItem value="horizontal">Horizontal</MenuItem>
                                                            <MenuItem value="vertical">Vertical</MenuItem>
                                                            <MenuItem value="both">Both</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Grid>

                                                <Grid item xs={6}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel sx={{ color: '#7b1fa2' }}>Filter</InputLabel>
                                                        <Select
                                                            value={imageMetadata.filter || 'none'}
                                                            onChange={(e) => handleImageMetadataChange('filter', e.target.value)}
                                                            label="Filter"
                                                            sx={{ '& .MuiOutlinedInput-notchedOutline': { borderColor: '#DA70D6' } }}
                                                        >
                                                            <MenuItem value="none">None</MenuItem>
                                                            <MenuItem value="grayscale">Grayscale</MenuItem>
                                                            <MenuItem value="sepia">Sepia</MenuItem>
                                                            <MenuItem value="blur">Blur</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Grid>

                                                <Grid item xs={4}>
                                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                                        Brightness: {imageMetadata.brightness || 100}%
                                                    </InputLabel>
                                                    <Slider
                                                        value={imageMetadata.brightness || 100}
                                                        onChange={(e, val) => handleImageMetadataChange('brightness', val)}
                                                        min={0}
                                                        max={200}
                                                        valueLabelDisplay="auto"
                                                        size="small"
                                                        sx={{ color: '#FFD700' }}
                                                    />
                                                </Grid>

                                                <Grid item xs={4}>
                                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                                        Contrast: {imageMetadata.contrast || 100}%
                                                    </InputLabel>
                                                    <Slider
                                                        value={imageMetadata.contrast || 100}
                                                        onChange={(e, val) => handleImageMetadataChange('contrast', val)}
                                                        min={0}
                                                        max={200}
                                                        valueLabelDisplay="auto"
                                                        size="small"
                                                        sx={{ color: '#00BFFF' }}
                                                    />
                                                </Grid>

                                                <Grid item xs={4}>
                                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                                        Saturation: {imageMetadata.saturation || 100}%
                                                    </InputLabel>
                                                    <Slider
                                                        value={imageMetadata.saturation || 100}
                                                        onChange={(e, val) => handleImageMetadataChange('saturation', val)}
                                                        min={0}
                                                        max={200}
                                                        valueLabelDisplay="auto"
                                                        size="small"
                                                        sx={{ color: '#FF69B4' }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                {/* Right Column - Text Properties */}
                                <Grid item xs={12} md={5} lg={4}>
                                    <Card sx={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid rgba(0, 0, 0, 0.1)',
                                        borderRadius: '16px',
                                        color: '#333333',
                                        position: 'sticky',
                                        top: '100px',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                                    }}>
                                        <CardHeader
                                            title={
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <TextFieldsIcon sx={{ color: '#4169E1' }} />
                                                        <Typography variant="h6" sx={{ color: '#333333', fontWeight: 600 }}>
                                                            Text Properties
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <Tooltip title="Add new text">
                                                            <IconButton
                                                                onClick={handleAddText}
                                                                size="small"
                                                                sx={{
                                                                    color: '#4169E1',
                                                                    '&:hover': {
                                                                        backgroundColor: 'rgba(65, 105, 225, 0.1)',
                                                                        transform: 'scale(1.1)',
                                                                    },
                                                                    transition: 'all 0.3s ease'
                                                                }}
                                                            >
                                                                <AddIcon />
                                                            </IconButton>
                                                        </Tooltip>

                                                        <Tooltip title={selectedTextId ? "Delete selected text" : "Select text to delete"}>
                                                            <span>
                                                                <IconButton
                                                                    onClick={handleDeleteSelectedText}
                                                                    size="small"
                                                                    disabled={!selectedTextId}
                                                                    sx={{
                                                                        color: selectedTextId ? '#4169E1' : '#9CA3AF',
                                                                        '&:hover': selectedTextId ? {
                                                                            backgroundColor: 'rgba(65, 105, 225, 0.1)',
                                                                            color: '#ff1744',
                                                                        } : {},
                                                                        '&.Mui-disabled': {
                                                                            color: '#9CA3AF'
                                                                        }
                                                                    }}
                                                                >
                                                                    <DeleteIcon />
                                                                </IconButton>
                                                            </span>
                                                        </Tooltip>

                                                        <Tooltip title={selectedTextId ? "Reset text to original" : "Select text first"}>
                                                            <span>
                                                                <IconButton
                                                                    onClick={handleTextReset}
                                                                    size="small"
                                                                    disabled={!selectedTextId}
                                                                    sx={{
                                                                        color: selectedTextId ? '#4169E1' : '#9CA3AF',
                                                                        '&:hover': selectedTextId ? {
                                                                            backgroundColor: 'rgba(65, 105, 225, 0.1)',
                                                                            transform: 'rotate(90deg)',
                                                                            transition: 'all 0.3s ease'
                                                                        } : {},
                                                                        '&.Mui-disabled': {
                                                                            color: '#9CA3AF'
                                                                        }
                                                                    }}
                                                                >
                                                                    <RestartAltIcon />
                                                                </IconButton>
                                                            </span>
                                                        </Tooltip>
                                                    </Box>
                                                </Box>
                                            }
                                            sx={{
                                                borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
                                                pb: 2
                                            }}
                                        />

                                        <CardContent>
                                            {textObjects.length > 0 && (
                                                <Box sx={{ mb: 3 }}>
                                                    <Typography variant="subtitle2" sx={{ color: '#4169E1', mb: 2 }}>
                                                        Text Layers ({textObjects.length})
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                        {textObjects.map((text, index) => (
                                                            <Paper
                                                                key={text.id}
                                                                onClick={() => handleSelectText(text.id)}
                                                                sx={{
                                                                    p: 1.5,
                                                                    backgroundColor: text.isSelected ? 'rgba(65, 105, 225, 0.1)' : '#F5F5F7',
                                                                    border: text.isSelected ? '2px solid #4169E1' : '1px solid rgba(0, 0, 0, 0.1)',
                                                                    borderRadius: '8px',
                                                                    cursor: 'pointer',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 1,
                                                                    transition: 'all 0.2s ease',
                                                                    '&:hover': {
                                                                        backgroundColor: 'rgba(65, 105, 225, 0.05)',
                                                                        borderColor: '#4169E1'
                                                                    }
                                                                }}
                                                            >
                                                                <TextFieldsIcon sx={{
                                                                    color: text.isSelected ? '#4169E1' : '#666666',
                                                                    fontSize: 20
                                                                }} />
                                                                <Typography sx={{
                                                                    flex: 1,
                                                                    color: text.isSelected ? '#4169E1' : '#333333',
                                                                    fontWeight: text.isSelected ? 600 : 400,
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap'
                                                                }}>
                                                                    {text.content || 'Empty Text'}
                                                                    {index === 0 && ' (Main)'}
                                                                </Typography>
                                                                {text.isSelected && (
                                                                    <Chip
                                                                        label="Active"
                                                                        size="small"
                                                                        sx={{
                                                                            backgroundColor: '#4169E1',
                                                                            color: 'white',
                                                                            height: '20px',
                                                                            '& .MuiChip-label': {
                                                                                px: 1,
                                                                                fontSize: '10px'
                                                                            }
                                                                        }}
                                                                    />
                                                                )}
                                                            </Paper>
                                                        ))}
                                                    </Box>
                                                    <Divider sx={{ my: 2, borderColor: 'rgba(0, 0, 0, 0.1)' }} />
                                                </Box>
                                            )}

                                            <Box sx={{ mb: 3 }}>
                                                <Typography variant="subtitle2" sx={{
                                                    color: selectedTextId ? '#4169E1' : '#9CA3AF',
                                                    mb: 1,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1
                                                }}>
                                                    <CreateIcon sx={{ fontSize: 18 }} /> Text Content
                                                </Typography>
                                                <TextField
                                                    fullWidth
                                                    variant="outlined"
                                                    placeholder={selectedTextId ? "Enter your text" : "Select a text layer first"}
                                                    value={selectedText?.content || ''}
                                                    onChange={(e) => handleTextSettingChange('content', e.target.value)}
                                                    disabled={!selectedTextId}
                                                    multiline
                                                    rows={2}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            color: selectedTextId ? '#333333' : '#9CA3AF',
                                                            backgroundColor: '#F5F5F7',
                                                            '& fieldset': {
                                                                borderColor: selectedTextId ? 'rgba(65, 105, 225, 0.3)' : '#E0E0E0',
                                                            },
                                                            '&:hover fieldset': {
                                                                borderColor: selectedTextId ? '#4169E1' : '#E0E0E0',
                                                            },
                                                            '&.Mui-focused fieldset': {
                                                                borderColor: selectedTextId ? '#4169E1' : '#E0E0E0',
                                                            }
                                                        }
                                                    }}
                                                />
                                            </Box>

                                            {selectedTextId ? (
                                                <>
                                                    <Box sx={{ mb: 3 }}>
                                                        <Typography variant="subtitle2" sx={{ color: '#4169E1', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <ColorLensIcon sx={{ fontSize: 18 }} /> Text Color
                                                        </Typography>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                            <input
                                                                type="color"
                                                                value={selectedText?.color || '#4169E1'}
                                                                onChange={(e) => handleTextSettingChange('color', e.target.value)}
                                                                style={{
                                                                    width: '50px',
                                                                    height: '40px',
                                                                    borderRadius: '8px',
                                                                    border: '2px solid #4169E1',
                                                                    cursor: 'pointer'
                                                                }}
                                                            />
                                                            <TextField
                                                                size="small"
                                                                value={selectedText?.color || ''}
                                                                onChange={(e) => handleTextSettingChange('color', e.target.value)}
                                                                sx={{
                                                                    flex: 1,
                                                                    '& .MuiOutlinedInput-root': {
                                                                        color: '#333333',
                                                                        backgroundColor: '#F5F5F7',
                                                                        '& fieldset': {
                                                                            borderColor: 'rgba(65, 105, 225, 0.3)',
                                                                        },
                                                                        '&:hover fieldset': {
                                                                            borderColor: '#4169E1',
                                                                        },
                                                                        '&.Mui-focused fieldset': {
                                                                            borderColor: '#4169E1',
                                                                        }
                                                                    }
                                                                }}
                                                            />
                                                        </Box>
                                                    </Box>

                                                    <Box sx={{ mb: 3 }}>
                                                        <Typography variant="subtitle2" sx={{ color: '#4169E1', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <DragIndicatorIcon sx={{ fontSize: 18 }} /> Text Position
                                                        </Typography>
                                                        <Grid container spacing={2}>
                                                            <Grid item xs={6}>
                                                                <Typography variant="caption" sx={{ color: '#666666' }}>X: {Math.max(0, selectedText?.positionX || 50)}px</Typography>
                                                                <Slider
                                                                    value={Math.max(0, selectedText?.positionX || 50)}
                                                                    onChange={(e, val) => handleTextSettingChange('positionX', val)}
                                                                    min={0}
                                                                    max={800}
                                                                    size="small"
                                                                    sx={{ color: '#4169E1' }}
                                                                />
                                                            </Grid>
                                                            <Grid item xs={6}>
                                                                <Typography variant="caption" sx={{ color: '#666666' }}>Y: {Math.max(0, selectedText?.positionY || 150)}px</Typography>
                                                                <Slider
                                                                    value={Math.max(0, selectedText?.positionY || 150)}
                                                                    onChange={(e, val) => handleTextSettingChange('positionY', val)}
                                                                    min={0}
                                                                    max={600}
                                                                    size="small"
                                                                    sx={{ color: '#4169E1' }}
                                                                />
                                                            </Grid>
                                                        </Grid>
                                                    </Box>

                                                    <Box sx={{ mb: 3 }}>
                                                        <Typography variant="subtitle2" sx={{ color: '#4169E1', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <FormatSizeIcon sx={{ fontSize: 18 }} /> Font Size: {selectedText?.fontSize}px
                                                        </Typography>
                                                        <Slider
                                                            value={selectedText?.fontSize || 24}
                                                            onChange={(e, val) => handleTextSettingChange('fontSize', val)}
                                                            min={8}
                                                            max={72}
                                                            sx={{ color: '#4169E1' }}
                                                        />
                                                    </Box>

                                                    <Box sx={{ mb: 3 }}>
                                                        <Typography variant="subtitle2" sx={{ color: '#4169E1', mb: 1 }}>
                                                            Font Family
                                                        </Typography>
                                                        <FormControl fullWidth size="small">
                                                            <Select
                                                                value={selectedText?.fontFamily || 'Arial'}
                                                                onChange={(e) => handleTextSettingChange('fontFamily', e.target.value)}
                                                                sx={{
                                                                    color: '#333333',
                                                                    backgroundColor: '#F5F5F7',
                                                                    '& .MuiOutlinedInput-notchedOutline': {
                                                                        borderColor: 'rgba(65, 105, 225, 0.3)',
                                                                    },
                                                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                        borderColor: '#4169E1',
                                                                    },
                                                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                        borderColor: '#4169E1',
                                                                    },
                                                                    '& .MuiSvgIcon-root': {
                                                                        color: '#4169E1',
                                                                    }
                                                                }}
                                                            >
                                                                {fontFamilies.map((font) => (
                                                                    <MenuItem
                                                                        key={font}
                                                                        value={font}
                                                                        sx={{
                                                                            fontFamily: font,
                                                                            backgroundColor: '#FFFFFF',
                                                                            color: '#333333',
                                                                            '&:hover': {
                                                                                backgroundColor: '#F5F5F7',
                                                                            }
                                                                        }}
                                                                    >
                                                                        {font}
                                                                    </MenuItem>
                                                                ))}
                                                            </Select>
                                                        </FormControl>
                                                    </Box>

                                                    <Box sx={{ mb: 2 }}>
                                                        <Typography variant="subtitle2" sx={{ color: '#4169E1', mb: 1 }}>
                                                            Text Rotation: {selectedText?.rotation}°
                                                        </Typography>
                                                        <Slider
                                                            value={selectedText?.rotation || 0}
                                                            onChange={(e, val) => handleTextSettingChange('rotation', val)}
                                                            min={0}
                                                            max={360}
                                                            sx={{ color: '#4169E1' }}
                                                        />
                                                    </Box>
                                                </>
                                            ) : (
                                                <Alert severity="info" sx={{
                                                    mt: 2,
                                                    borderRadius: 2,
                                                    bgcolor: 'rgba(65, 105, 225, 0.08)',
                                                    border: '1px solid rgba(65, 105, 225, 0.2)',
                                                    color: '#4169E1'
                                                }}>
                                                    <Typography variant="body2">
                                                        {textObjects.length > 0
                                                            ? 'Click on a text layer above to edit its properties'
                                                            : 'Click the + button to add a new text layer'}
                                                    </Typography>
                                                </Alert>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        </Box>
                    ) : (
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
                            <ImageIcon sx={{ fontSize: 80, color: '#4169E1', mb: 2, opacity: 0.5 }} />
                            <Typography variant="h5" sx={{ color: '#333333', mb: 2 }}>
                                No Logo Selected
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#666666', mb: 3 }}>
                                Please select a logo from the Logos page to start editing.
                            </Typography>
                            <Button
                                variant="contained"
                                onClick={() => navigate('/logos')}
                                sx={{
                                    background: 'linear-gradient(135deg, #4169E1 0%, #9b51e0 100%)',
                                    color: '#FFFFFF',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #1E3A8A 0%, #6B21E5 100%)'
                                    }
                                }}
                            >
                                Browse Logo Library
                            </Button>
                        </Paper>
                    )}
                </Container>
            </main>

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

export default EditPage;
import React, { useState, useEffect } from 'react';
import {
    Container,
    Box,
    Typography,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Chip,
    Grid,
    Alert,
    CircularProgress,
    Snackbar,
    Paper,
    FormHelperText,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    ListSubheader,
    Avatar,
    Divider
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import CategoryIcon from '@mui/icons-material/Category';
import ShapeLineIcon from '@mui/icons-material/ShapeLine';
import StyleIcon from '@mui/icons-material/Style';
import ImageIcon from '@mui/icons-material/Image';
import { alpha } from '@mui/material/styles';
import axios from 'axios';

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

const AddLogo = () => {
    const navigate = useNavigate();

    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isInputFocused, setIsInputFocused] = useState(false);

    const initialFormData = {
        file: null,
        category: '',
        shape: '',
        colors: [],
        style: ''
    };

    const [formData, setFormData] = useState(initialFormData);
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });
    const [errors, setErrors] = useState({});
    const [successDialog, setSuccessDialog] = useState(false);
    const [uploadedLogo, setUploadedLogo] = useState(null);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (isInputFocused) return;
            setMousePosition({
                x: e.clientX / window.innerWidth,
                y: e.clientY / window.innerHeight
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [isInputFocused]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setSnackbar({
                    open: true,
                    message: 'Please select an image file (PNG, JPG, JPEG, SVG, GIF)',
                    severity: 'error'
                });
                return;
            }

            if (file.size > 10 * 1024 * 1024) {
                setSnackbar({
                    open: true,
                    message: 'File size should be less than 10MB',
                    severity: 'error'
                });
                return;
            }

            setFormData({ ...formData, file });
            setErrors({ ...errors, file: '' });

            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleChange = (field) => (event) => {
        const value = event.target.value;
        setFormData({ ...formData, [field]: value });

        if (errors[field]) {
            setErrors({ ...errors, [field]: '' });
        }
    };

    const handleColorChange = (event) => {
        const value = event.target.value;
        setFormData({ ...formData, colors: value });

        if (errors.colors) {
            setErrors({ ...errors, colors: '' });
        }
    };

    const validateForm = () => {
        const newErrors = {};
        let isValid = true;

        if (!formData.file) {
            newErrors.file = 'Logo image is required';
            isValid = false;
        }

        if (!formData.category) {
            newErrors.category = 'Category is required';
            isValid = false;
        }

        if (!formData.shape) {
            newErrors.shape = 'Shape is required';
            isValid = false;
        }

        if (!formData.style) {
            newErrors.style = 'Style is required';
            isValid = false;
        }

        if (formData.colors.length === 0) {
            newErrors.colors = 'At least one color is required';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const resetForm = () => {
        setFormData(initialFormData);
        setPreview('');
        setErrors({});
    };

    const handleAddAnother = () => {
        resetForm();
        setSuccessDialog(false);
        setUploadedLogo(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            setSnackbar({
                open: true,
                message: 'Please fill in all required fields correctly',
                severity: 'error'
            });
            return;
        }

        setLoading(true);

        try {
            const uploadFormData = new FormData();

            uploadFormData.append('file', formData.file);
            uploadFormData.append('category', formData.category);
            uploadFormData.append('shape', formData.shape);
            uploadFormData.append('style', formData.style);

            formData.colors.forEach(color => {
                uploadFormData.append('colors', color);
            });

            const token = localStorage.getItem('token');

            const response = await axios.post(
                'http://localhost:8081/api/private/admin/create',
                uploadFormData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    },
                    timeout: 30000
                }
            );

            setUploadedLogo(response.data);
            setSuccessDialog(true);

            setSnackbar({
                open: true,
                message: 'Logo uploaded successfully! You can add another one.',
                severity: 'success'
            });

        } catch (error) {
            let errorMessage = 'Failed to upload logo';

            if (error.response) {
                const responseData = error.response.data;

                if (typeof responseData === 'string') {
                    errorMessage = responseData;
                } else if (responseData && typeof responseData === 'object') {
                    if (responseData.message) {
                        errorMessage = responseData.message;
                    } else if (responseData.error) {
                        errorMessage = responseData.error;
                    } else if (Array.isArray(responseData) && responseData.length > 0) {
                        errorMessage = responseData.join(', ');
                    }
                }

                if (error.response.status === 401) {
                    errorMessage = 'Unauthorized. Please login again.';
                    localStorage.removeItem('token');
                    setTimeout(() => navigate('/admin'), 2000);
                } else if (error.response.status === 403) {
                    errorMessage = 'Access denied. Admin privileges required.';
                }
            } else if (error.request) {
                errorMessage = 'No response from server. Please check if the backend is running on port 8081.';
            } else {
                errorMessage = error.message || 'Upload failed. Please try again.';
            }

            setSnackbar({
                open: true,
                message: errorMessage,
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const inputStyles = {
        '& .MuiOutlinedInput-root': {
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            color: '#333333',
            transition: 'all 0.3s ease',
            '& fieldset': {
                borderColor: errors.category || errors.shape || errors.style || errors.colors ? '#f44336' : '#E0E0E0',
                borderWidth: '1px'
            },
            '&:hover fieldset': {
                borderColor: errors.category || errors.shape || errors.style || errors.colors ? '#f44336' : '#667EEA',
                borderWidth: '2px'
            },
            '&.Mui-focused fieldset': {
                borderColor: errors.category || errors.shape || errors.style || errors.colors ? '#f44336' : '#5A67D8',
                borderWidth: '2px',
                boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)'
            },
        },
        '& .MuiInputLabel-root': {
            color: errors.category || errors.shape || errors.style || errors.colors ? '#f44336' : '#666666',
            fontWeight: 500,
            '&.Mui-focused': {
                color: errors.category || errors.shape || errors.style || errors.colors ? '#f44336' : '#667EEA'
            }
        },
        '& .MuiSvgIcon-root': { color: '#667EEA' },
        '& .MuiFormHelperText-root': {
            color: '#f44336',
            marginLeft: 0,
            fontWeight: 500
        }
    };

    const removeImage = () => {
        setPreview('');
        setFormData({ ...formData, file: null });
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            width: '100vw',
            background: '#F5F5F7',
            position: 'relative',
            overflowX: 'hidden',
            py: 6
        }}>
            <Box sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                background: `
                    radial-gradient(
                        circle at ${mousePosition.x * 100}% ${mousePosition.y * 100}%,
                        rgba(102, 126, 234, ${isInputFocused ? '0.1' : '0.2'}) 0%,
                        transparent 50%
                    ),
                    radial-gradient(
                        circle at ${100 - mousePosition.x * 100}% ${100 - mousePosition.y * 100}%,
                        rgba(155, 81, 224, ${isInputFocused ? '0.1' : '0.2'}) 0%,
                        transparent 50%
                    ),
                    #F5F5F7
                `,
                transition: isInputFocused ? 'background 0.5s ease-out' : 'background 0.3s ease-out'
            }} />

            <Box sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                pointerEvents: 'none',
                opacity: isInputFocused ? 0.4 : 0.6
            }}>
                {[...Array(20)].map((_, i) => (
                    <Box
                        key={i}
                        sx={{
                            position: 'absolute',
                            width: '3px',
                            height: '3px',
                            background: i % 2 === 0 ? 'rgba(102, 126, 234, 0.5)' : 'rgba(155, 81, 224, 0.5)',
                            borderRadius: '50%',
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: `float ${15 + Math.random() * 10}s infinite ${i * 0.5}s ease-in-out`,
                            boxShadow: i % 2 === 0 ? '0 0 15px rgba(102, 126, 234, 0.5)' : '0 0 15px rgba(155, 81, 224, 0.5)'
                        }}
                    />
                ))}
            </Box>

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
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>

            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ mb: 4, textAlign: 'center' }}>
                    <Avatar
                        sx={{
                            width: 70,
                            height: 70,
                            margin: '0 auto 16px',
                            background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
                        }}
                    >
                        <ImageIcon sx={{ fontSize: 35, color: '#FFFFFF' }} />
                    </Avatar>

                    <Typography variant="h4" sx={{
                        fontWeight: 800,
                        fontSize: { xs: '28px', sm: '32px' },
                        background: 'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 1
                    }}>
                        Add New Logo
                    </Typography>

                    <Typography sx={{
                        color: '#666666',
                        fontSize: '15px',
                        fontWeight: 500
                    }}>
                        Upload a new logo to the database with its properties
                    </Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                    <Grid container spacing={4}>
                        <Grid item xs={12} md={5}>
                            <Paper sx={{
                                p: 3,
                                borderRadius: '24px',
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                backdropFilter: 'blur(15px)',
                                border: '1px solid rgba(0, 0, 0, 0.1)',
                                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                animation: 'slideIn 0.6s ease-out'
                            }}>
                                <Typography variant="h6" sx={{
                                    color: '#333333',
                                    mb: 3,
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1
                                }}>
                                    <ImageIcon sx={{ color: '#667EEA' }} />
                                    Logo Preview
                                    {errors.file && (
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: '#f44336',
                                                ml: 2,
                                                fontSize: '0.875rem',
                                                fontWeight: 500
                                            }}
                                        >
                                            {errors.file}
                                        </Typography>
                                    )}
                                </Typography>

                                <Box sx={{
                                    border: errors.file ?
                                        '2px dashed #f44336' :
                                        '2px dashed rgba(102, 126, 234, 0.4)',
                                    borderRadius: '16px',
                                    p: 4,
                                    textAlign: 'center',
                                    backgroundColor: errors.file ?
                                        'rgba(244, 67, 54, 0.05)' :
                                        'rgba(102, 126, 234, 0.05)',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    flexGrow: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    '&:hover': {
                                        backgroundColor: errors.file ?
                                            'rgba(244, 67, 54, 0.1)' :
                                            'rgba(102, 126, 234, 0.1)',
                                        borderColor: errors.file ? '#f44336' : '#667EEA'
                                    }
                                }}>
                                    <input
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        id="logo-upload"
                                        type="file"
                                        onChange={handleFileChange}
                                        onFocus={() => setIsInputFocused(true)}
                                        onBlur={() => setIsInputFocused(false)}
                                    />
                                    <label
                                        htmlFor="logo-upload"
                                        style={{
                                            cursor: 'pointer',
                                            width: '100%',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'center',
                                            alignItems: 'center'
                                        }}
                                    >
                                        {preview ? (
                                            <Box sx={{ position: 'relative', width: '100%' }}>
                                                <Box
                                                    component="img"
                                                    src={preview}
                                                    sx={{
                                                        width: '100%',
                                                        maxHeight: 300,
                                                        objectFit: 'contain',
                                                        borderRadius: '8px',
                                                        border: '1px solid rgba(0, 0, 0, 0.1)'
                                                    }}
                                                    alt="Logo preview"
                                                />
                                                <Box sx={{
                                                    position: 'absolute',
                                                    top: 10,
                                                    right: 10,
                                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                                    borderRadius: '50%',
                                                    width: 36,
                                                    height: 36,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer',
                                                    border: '1px solid rgba(0, 0, 0, 0.1)',
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                                    '&:hover': {
                                                        backgroundColor: '#FFFFFF',
                                                        transform: 'scale(1.1)'
                                                    }
                                                }}>
                                                    <CloudUploadIcon sx={{ color: '#667EEA', fontSize: 20 }} />
                                                </Box>
                                            </Box>
                                        ) : (
                                            <Box sx={{ py: 6, width: '100%' }}>
                                                <CloudUploadIcon sx={{
                                                    fontSize: 60,
                                                    color: errors.file ? '#f44336' : '#667EEA',
                                                    mb: 2
                                                }} />
                                                <Typography sx={{
                                                    color: '#333333',
                                                    mb: 1,
                                                    fontSize: '1.1rem',
                                                    fontWeight: 600
                                                }}>
                                                    Click to upload or drag & drop
                                                </Typography>
                                                <Typography variant="caption" sx={{
                                                    color: errors.file ? '#f44336' : '#666666',
                                                    display: 'block',
                                                    mb: 1
                                                }}>
                                                    PNG, JPG, SVG up to 10MB
                                                </Typography>
                                                <Typography variant="caption" sx={{
                                                    color: errors.file ? '#f44336' : '#666666',
                                                    fontSize: '0.75rem'
                                                }}>
                                                    Recommended: 300x300px or larger
                                                </Typography>
                                            </Box>
                                        )}
                                    </label>
                                </Box>

                                {preview && (
                                    <Button
                                        fullWidth
                                        onClick={removeImage}
                                        startIcon={<DeleteOutlineIcon />}
                                        sx={{
                                            mt: 2,
                                            color: '#F87171',
                                            border: '1px solid rgba(248, 113, 113, 0.3)',
                                            borderRadius: '12px',
                                            py: 1,
                                            '&:hover': {
                                                backgroundColor: 'rgba(248, 113, 113, 0.1)',
                                                borderColor: '#F87171'
                                            }
                                        }}
                                    >
                                        Remove Image
                                    </Button>
                                )}

                                {formData.file && (
                                    <Typography variant="caption" sx={{
                                        color: '#666666',
                                        mt: 2,
                                        display: 'block',
                                        textAlign: 'center'
                                    }}>
                                        Selected: {formData.file.name} ({(formData.file.size / 1024).toFixed(2)} KB)
                                    </Typography>
                                )}
                            </Paper>
                        </Grid>

                        <Grid item xs={12} md={7}>
                            <Paper sx={{
                                p: { xs: 3, md: 4 },
                                borderRadius: '24px',
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                backdropFilter: 'blur(15px)',
                                border: '1px solid rgba(0, 0, 0, 0.1)',
                                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                                animation: 'slideIn 0.6s ease-out 0.1s'
                            }}>
                                <Typography variant="h6" sx={{
                                    color: '#333333',
                                    mb: 3,
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1
                                }}>
                                    <CategoryIcon sx={{ color: '#667EEA' }} />
                                    Logo Details
                                </Typography>

                                <Grid container spacing={3}>
                                    <Grid item xs={12}>
                                        <FormControl
                                            fullWidth
                                            sx={inputStyles}
                                            error={!!errors.category}
                                            required
                                        >
                                            <InputLabel>Category *</InputLabel>
                                            <Select
                                                value={formData.category}
                                                label="Category *"
                                                onChange={handleChange('category')}
                                                onFocus={() => setIsInputFocused(true)}
                                                onBlur={() => setIsInputFocused(false)}
                                            >
                                                {LOGO_CATEGORIES.map(c => (
                                                    <MenuItem key={c} value={c}>
                                                        {c}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                            {errors.category && (
                                                <FormHelperText>{errors.category}</FormHelperText>
                                            )}
                                        </FormControl>
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <FormControl
                                            fullWidth
                                            sx={inputStyles}
                                            error={!!errors.style}
                                            required
                                        >
                                            <InputLabel>Style *</InputLabel>
                                            <Select
                                                value={formData.style}
                                                label="Style *"
                                                onChange={handleChange('style')}
                                                onFocus={() => setIsInputFocused(true)}
                                                onBlur={() => setIsInputFocused(false)}
                                            >
                                                {LOGO_STYLES.map(st => (
                                                    <MenuItem key={st} value={st}>
                                                        {st}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                            {errors.style && (
                                                <FormHelperText>{errors.style}</FormHelperText>
                                            )}
                                        </FormControl>
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <FormControl
                                            fullWidth
                                            sx={inputStyles}
                                            error={!!errors.colors}
                                            required
                                        >
                                            <InputLabel>Colors *</InputLabel>
                                            <Select
                                                multiple
                                                value={formData.colors}
                                                label="Colors *"
                                                onChange={handleColorChange}
                                                onFocus={() => setIsInputFocused(true)}
                                                onBlur={() => setIsInputFocused(false)}
                                                renderValue={(selected) => (
                                                    <Box sx={{
                                                        display: 'flex',
                                                        flexWrap: 'wrap',
                                                        gap: 0.5,
                                                        py: 0.5
                                                    }}>
                                                        {selected.map((v) => {
                                                            const bgColor = getColorValue(v);
                                                            const textColor = getTextColor(bgColor);
                                                            return (
                                                                <Chip
                                                                    key={v}
                                                                    label={v.replace('_', ' ')}
                                                                    size="small"
                                                                    sx={{
                                                                        backgroundColor: bgColor,
                                                                        color: textColor,
                                                                        fontWeight: 600,
                                                                        border: v === 'WHITE' ? '1px solid #E0E0E0' : 'none',
                                                                        '& .MuiChip-deleteIcon': {
                                                                            color: textColor,
                                                                            opacity: 0.7,
                                                                            '&:hover': {
                                                                                opacity: 1
                                                                            }
                                                                        }
                                                                    }}
                                                                    onDelete={() => handleColorChange({
                                                                        target: { value: formData.colors.filter(c => c !== v) }
                                                                    })}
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
                                                            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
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
                                                            color: '#667EEA',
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
                                            {errors.colors && (
                                                <FormHelperText>{errors.colors}</FormHelperText>
                                            )}
                                            <Typography variant="caption" sx={{
                                                color: '#666666',
                                                mt: 1,
                                                display: 'block'
                                            }}>
                                                Select at least one color
                                            </Typography>
                                        </FormControl>
                                    </Grid>

                                    <Grid item xs={12}>
                                        <FormControl
                                            fullWidth
                                            sx={inputStyles}
                                            error={!!errors.shape}
                                            required
                                        >
                                            <InputLabel>Shape *</InputLabel>
                                            <Select
                                                value={formData.shape}
                                                label="Shape *"
                                                onChange={handleChange('shape')}
                                                onFocus={() => setIsInputFocused(true)}
                                                onBlur={() => setIsInputFocused(false)}
                                            >
                                                {LOGO_SHAPES.map(s => (
                                                    <MenuItem key={s} value={s}>
                                                        {s}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                            {errors.shape && (
                                                <FormHelperText>{errors.shape}</FormHelperText>
                                            )}
                                        </FormControl>
                                    </Grid>

                                    <Grid item xs={12}>
                                        <Divider sx={{ borderColor: '#E0E0E0', my: 1 }} />
                                    </Grid>

                                    <Grid item xs={12}>
                                        <Box sx={{
                                            display: 'flex',
                                            gap: 2,
                                            flexDirection: { xs: 'column', sm: 'row' }
                                        }}>
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                disabled={loading}
                                                sx={{
                                                    flex: 2,
                                                    py: 1.8,
                                                    borderRadius: '12px',
                                                    fontWeight: 700,
                                                    fontSize: '1rem',
                                                    background: loading ?
                                                        'rgba(102, 126, 234, 0.5)' :
                                                        'linear-gradient(135deg, #667EEA 0%, #9F7AEA 100%)',
                                                    boxShadow: loading ?
                                                        'none' :
                                                        '0 10px 30px rgba(102, 126, 234, 0.3)',
                                                    textTransform: 'none',
                                                    color: '#FFFFFF',
                                                    '&:hover': !loading ? {
                                                        background: 'linear-gradient(135deg, #5A67D8 0%, #8B5CF6 100%)',
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: '0 15px 35px rgba(102, 126, 234, 0.4)'
                                                    } : {},
                                                    transition: 'all 0.3s ease'
                                                }}
                                            >
                                                {loading ? (
                                                    <>
                                                        <CircularProgress
                                                            size={20}
                                                            sx={{ color: '#FFFFFF', mr: 1 }}
                                                        />
                                                        Uploading...
                                                    </>
                                                ) : (
                                                    'Upload Logo to Database'
                                                )}
                                            </Button>

                                            <Button
                                                onClick={resetForm}
                                                variant="outlined"
                                                startIcon={<CloseIcon />}
                                                disabled={loading}
                                                sx={{
                                                    flex: 1,
                                                    py: 1.8,
                                                    borderRadius: '12px',
                                                    fontWeight: 600,
                                                    fontSize: '1rem',
                                                    color: '#666666',
                                                    border: '2px solid #E0E0E0',
                                                    backgroundColor: 'transparent',
                                                    '&:hover': {
                                                        backgroundColor: 'rgba(102, 126, 234, 0.05)',
                                                        borderColor: '#667EEA',
                                                        color: '#667EEA'
                                                    },
                                                    '&.Mui-disabled': {
                                                        border: '2px solid #E0E0E0',
                                                        color: '#9CA3AF'
                                                    }
                                                }}
                                            >
                                                Clear Form
                                            </Button>
                                        </Box>

                                        <Typography variant="caption" sx={{
                                            color: '#666666',
                                            mt: 2,
                                            display: 'block',
                                            textAlign: 'center'
                                        }}>
                                            * Required fields
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Paper>
                        </Grid>
                    </Grid>
                </form>
            </Container>

            <Dialog
                open={successDialog}
                onClose={() => setSuccessDialog(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '24px',
                        backgroundColor: '#FFFFFF',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
                        border: '1px solid #E0E0E0',
                        color: '#333333'
                    }
                }}
            >
                <DialogTitle sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    pb: 1,
                    pt: 3
                }}>
                    <Avatar sx={{
                        bgcolor: '#4CAF50',
                        width: 40,
                        height: 40
                    }}>
                        <CheckCircleIcon />
                    </Avatar>
                    <Typography variant="h5" fontWeight={700} sx={{ color: '#333333' }}>
                        Logo Uploaded Successfully!
                    </Typography>
                    <IconButton
                        onClick={() => setSuccessDialog(false)}
                        sx={{
                            position: 'absolute',
                            right: 12,
                            top: 12,
                            color: '#666666',
                            '&:hover': {
                                backgroundColor: '#F5F5F7'
                            }
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ pt: 2 }}>
                    {uploadedLogo && (
                        <Box sx={{ mb: 3 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" sx={{ color: '#667EEA', mb: 0.5, fontWeight: 600 }}>
                                        ID:
                                    </Typography>
                                    <Typography variant="body1" sx={{
                                        color: '#333333',
                                        background: '#F5F5F7',
                                        p: 1.5,
                                        borderRadius: '8px',
                                        fontFamily: 'monospace'
                                    }}>
                                        {uploadedLogo.id}
                                    </Typography>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" sx={{ color: '#667EEA', mb: 0.5, fontWeight: 600 }}>
                                        Category:
                                    </Typography>
                                    <Typography variant="body1" sx={{
                                        color: '#333333',
                                        background: '#F5F5F7',
                                        p: 1.5,
                                        borderRadius: '8px'
                                    }}>
                                        {uploadedLogo.category}
                                    </Typography>
                                </Grid>
                                {uploadedLogo.imageUrl && (
                                    <Grid item xs={12}>
                                        <Box sx={{
                                            mt: 2,
                                            p: 2,
                                            borderRadius: '12px',
                                            backgroundColor: '#F5F5F7',
                                            textAlign: 'center'
                                        }}>
                                            <Typography variant="subtitle2" sx={{ color: '#667EEA', mb: 1, fontWeight: 600 }}>
                                                Uploaded Image:
                                            </Typography>
                                            <Box
                                                component="img"
                                                src={preview || uploadedLogo.imageUrl}
                                                sx={{
                                                    maxWidth: '100%',
                                                    maxHeight: 150,
                                                    borderRadius: '8px',
                                                    border: '1px solid #E0E0E0'
                                                }}
                                                alt="Uploaded logo"
                                            />
                                        </Box>
                                    </Grid>
                                )}
                            </Grid>
                        </Box>
                    )}

                    <Typography variant="body1" sx={{ color: '#666666', mb: 3 }}>
                        Your logo has been successfully saved to the database.
                        Would you like to add another logo or return to the dashboard?
                    </Typography>
                </DialogContent>

                <DialogActions sx={{ p: 3, pt: 0, gap: 2 }}>
                    <Button
                        onClick={() => navigate('/')}
                        variant="outlined"
                        sx={{
                            color: '#666666',
                            borderColor: '#E0E0E0',
                            px: 4,
                            py: 1.2,
                            borderRadius: '12px',
                            fontWeight: 600,
                            '&:hover': {
                                borderColor: '#667EEA',
                                backgroundColor: 'rgba(102, 126, 234, 0.05)',
                                color: '#667EEA'
                            }
                        }}
                    >
                        Go to Dashboard
                    </Button>
                    <Button
                        onClick={handleAddAnother}
                        variant="contained"
                        startIcon={<AddIcon />}
                        sx={{
                            background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
                            color: '#fff',
                            px: 4,
                            py: 1.2,
                            borderRadius: '12px',
                            fontWeight: 600,
                            boxShadow: '0 10px 30px rgba(76, 175, 80, 0.3)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #45a049 0%, #3d8b40 100%)',
                                transform: 'translateY(-2px)',
                                boxShadow: '0 15px 35px rgba(76, 175, 80, 0.4)'
                            }
                        }}
                    >
                        Add Another Logo
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                sx={{ mt: 8 }}
            >
                <Alert
                    severity={snackbar.severity}
                    sx={{
                        borderRadius: '12px',
                        boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                        minWidth: '300px',
                        maxWidth: '500px',
                        wordBreak: 'break-word',
                        backgroundColor: snackbar.severity === 'success' ? '#C6F6D5' : '#FED7D7',
                        color: snackbar.severity === 'success' ? '#276749' : '#C53030',
                        border: snackbar.severity === 'success' ? '1px solid #9AE6B4' : '1px solid #FEB2B2',
                        '& .MuiAlert-icon': {
                            color: snackbar.severity === 'success' ? '#4CAF50' : '#f44336'
                        }
                    }}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AddLogo;
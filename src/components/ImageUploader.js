import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import {
    Box,
    Button,
    TextField,
    Typography,
    Paper,
    Grid,
    Slider,
    InputLabel,
    LinearProgress,
    Card,
    CardMedia,
    Alert,
    IconButton,
    Tooltip,
    CircularProgress,
    MenuItem,
    Select,
    FormControl,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Divider,
    Chip,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import InfoIcon from '@mui/icons-material/Info';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import FlipHorizontalIcon from '@mui/icons-material/Flip';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import FilterIcon from '@mui/icons-material/Filter';
import FormatColorTextIcon from '@mui/icons-material/FormatColorText';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import { uploadImage, updateMetadata } from '../services/api';

const ImageUploader = ({ onUpload, onError, editingImage, onUpdate, onSave }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [texts, setTexts] = useState([]); // Array of text objects
    const [selectedTextId, setSelectedTextId] = useState(null); // Currently selected text
    const [currentTextSettings, setCurrentTextSettings] = useState({
        content: 'New Text',
        color: '#FF69B4',
        x: 50,
        y: 50,
        rotation: 0,
        opacity: 1,
        fontFamily: 'Arial',
        fontSize: 24,
        backgroundColor: '#ffffff',
    });
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [previewDimensions, setPreviewDimensions] = useState({ width: 200, height: 150 });
    const [isDraggingText, setIsDraggingText] = useState(false);
    const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
    const [imageSettings, setImageSettings] = useState({
        imageX: 0,
        imageY: 0,
        imageWidth: 200,
        imageHeight: 150,
        imageOpacity: 1,
        scale: 1.0,
        flip: 'none',
        filter: 'none',
        brightness: 100,
        contrast: 100,
        saturation: 100,
    });
    const previewRef = useRef(null);

    useEffect(() => {
        if (editingImage) {
            setFile({ name: editingImage.originalFilename });
            setPreview(editingImage.fileUrl);

            const img = new Image();
            img.onload = () => {
                setPreviewDimensions({
                    width: img.width,
                    height: img.height
                });
            };
            img.src = editingImage.fileUrl;

            if (editingImage.metadata) {
                const meta = editingImage.metadata;
                setImageSettings({
                    imageX: meta.imageX || 0,
                    imageY: meta.imageY || 0,
                    imageWidth: meta.imageWidth || 200,
                    imageHeight: meta.imageHeight || 150,
                    imageOpacity: meta.imageOpacity || 1,
                    scale: meta.scale || 1.0,
                    flip: meta.flip || 'none',
                    filter: meta.filter || 'none',
                    brightness: meta.brightness || 100,
                    contrast: meta.contrast || 100,
                    saturation: meta.saturation || 100,
                });

                if (meta.text) {
                    setTexts([{
                        id: Date.now(),
                        content: meta.text,
                        color: meta.color || '#FF69B4',
                        x: meta.textX || 50,
                        y: meta.textY || 50,
                        rotation: meta.textRotation || 0,
                        opacity: meta.textOpacity || 1,
                        fontFamily: meta.fontFamily || 'Arial',
                        fontSize: meta.fontSize || 24,
                        backgroundColor: meta.backgroundColor || '#ffffff',
                    }]);
                    setSelectedTextId(Date.now());
                    setCurrentTextSettings({
                        content: meta.text,
                        color: meta.color || '#FF69B4',
                        x: meta.textX || 50,
                        y: meta.textY || 50,
                        rotation: meta.textRotation || 0,
                        opacity: meta.textOpacity || 1,
                        fontFamily: meta.fontFamily || 'Arial',
                        fontSize: meta.fontSize || 24,
                        backgroundColor: meta.backgroundColor || '#ffffff',
                    });
                } else {
                    setTexts([]);
                }
            }
        } else {
            handleClear();
        }
    }, [editingImage]);

    const onDrop = useCallback((acceptedFiles) => {
        const selectedFile = acceptedFiles[0];
        if (selectedFile) {
            if (selectedFile.size > 10 * 1024 * 1024) {
                onError('❌ File size exceeds 10MB limit');
                return;
            }

            setFile(selectedFile);
            const previewUrl = URL.createObjectURL(selectedFile);
            setPreview(previewUrl);

            const img = new Image();
            img.onload = () => {
                setPreviewDimensions({
                    width: img.width,
                    height: img.height
                });
                setImageSettings(prev => ({
                    ...prev,
                    imageWidth: Math.min(img.width, 500),
                    imageHeight: Math.min(img.height, 500),
                }));
            };
            img.src = previewUrl;
        }
    }, [onError]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp']
        },
        maxFiles: 1,
        maxSize: 10 * 1024 * 1024,
    });

    const handleAddText = () => {
        const newTextId = Date.now();
        const newText = {
            id: newTextId,
            content: 'New Text',
            color: '#FF69B4',
            x: 100,
            y: 100,
            rotation: 0,
            opacity: 1,
            fontFamily: 'Arial',
            fontSize: 24,
            backgroundColor: '#ffffff',
        };

        setTexts([...texts, newText]);
        setSelectedTextId(newTextId);
        setCurrentTextSettings(newText);
    };

    const handleRemoveText = () => {
        if (selectedTextId) {
            const updatedTexts = texts.filter(text => text.id !== selectedTextId);
            setTexts(updatedTexts);
            setSelectedTextId(updatedTexts.length > 0 ? updatedTexts[0].id : null);
            if (updatedTexts.length > 0) {
                setCurrentTextSettings(updatedTexts[0]);
            }
        }
    };

    const handleSelectText = (textId) => {
        setSelectedTextId(textId);
        const selectedText = texts.find(text => text.id === textId);
        if (selectedText) {
            setCurrentTextSettings(selectedText);
        }
    };

    const handleTextSettingChange = (field, value) => {
        setCurrentTextSettings(prev => ({
            ...prev,
            [field]: value
        }));

        if (selectedTextId) {
            setTexts(prevTexts =>
                prevTexts.map(text =>
                    text.id === selectedTextId
                        ? { ...text, [field]: value }
                        : text
                )
            );
        }
    };

    const handleImageSettingChange = (field, value) => {
        setImageSettings(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSliderChange = (field) => (e, value) => {
        if (field.startsWith('text')) {
            const textField = field.replace('text', '').toLowerCase();
            handleTextSettingChange(textField, value);
        } else {
            handleImageSettingChange(field, value);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name.startsWith('text')) {
            const textField = name.replace('text', '').toLowerCase();
            handleTextSettingChange(textField,
                name.includes('Opacity') || name.includes('Rotation') || ['fontSize'].includes(name) ?
                    (value === '' ? '' : parseFloat(value)) : value
            );
        } else {
            handleImageSettingChange(name,
                name.includes('Opacity') || name === 'scale' ||
                ['brightness', 'contrast', 'saturation'].includes(name) ?
                    (value === '' ? '' : parseFloat(value)) : value
            );
        }
    };

    const handleTextMouseDown = (e, textId) => {
        e.preventDefault();
        e.stopPropagation();

        handleSelectText(textId);

        setIsDraggingText(true);
        setDragStartPos({
            x: e.clientX,
            y: e.clientY
        });

        const selectedText = texts.find(text => text.id === textId);
        if (selectedText) {
            setCurrentTextSettings({
                ...selectedText,
                x: selectedText.x,
                y: selectedText.y
            });
        }

        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
    };

    const handleTextMouseMove = useCallback((e) => {
        if (!isDraggingText || !selectedTextId) return;

        const deltaX = e.clientX - dragStartPos.x;
        const deltaY = e.clientY - dragStartPos.y;

        const selectedText = texts.find(text => text.id === selectedTextId);
        if (selectedText) {
            const newX = Math.max(0, Math.min(previewDimensions.width - 100, selectedText.x + deltaX));
            const newY = Math.max(0, Math.min(previewDimensions.height - 50, selectedText.y + deltaY));

            handleTextSettingChange('x', newX);
            handleTextSettingChange('y', newY);

            setDragStartPos({
                x: e.clientX,
                y: e.clientY
            });
        }
    }, [isDraggingText, selectedTextId, dragStartPos, texts, previewDimensions]);

    const handleTextMouseUp = useCallback(() => {
        if (isDraggingText) {
            setIsDraggingText(false);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        }
    }, [isDraggingText]);

    useEffect(() => {
        document.addEventListener('mousemove', handleTextMouseMove);
        document.addEventListener('mouseup', handleTextMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleTextMouseMove);
            document.removeEventListener('mouseup', handleTextMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [handleTextMouseMove, handleTextMouseUp]);

    const handleClear = () => {
        if (preview && !editingImage) {
            URL.revokeObjectURL(preview);
        }
        setFile(null);
        setPreview(null);
        setPreviewDimensions({ width: 200, height: 150 });
        setIsDraggingText(false);
        setTexts([]);
        setSelectedTextId(null);
        setCurrentTextSettings({
            content: 'New Text',
            color: '#FF69B4',
            x: 50,
            y: 50,
            rotation: 0,
            opacity: 1,
            fontFamily: 'Arial',
            fontSize: 24,
            backgroundColor: '#ffffff',
        });
        setImageSettings({
            imageX: 0,
            imageY: 0,
            imageWidth: 200,
            imageHeight: 150,
            imageOpacity: 1,
            scale: 1.0,
            flip: 'none',
            filter: 'none',
            brightness: 100,
            contrast: 100,
            saturation: 100,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (editingImage) {
            handleUpdateMetadata();
        } else {
            handleNewUpload();
        }
    };

    const prepareMetadata = () => {
        let textMetadata = {};

        if (texts.length > 0) {
            const firstText = texts[0];
            textMetadata = {
                text: firstText.content,
                color: firstText.color,
                textX: firstText.x,
                textY: firstText.y,
                textRotation: firstText.rotation,
                textOpacity: firstText.opacity,
                fontFamily: firstText.fontFamily,
                fontSize: firstText.fontSize,
                backgroundColor: firstText.backgroundColor,
            };
        }

        return {
            ...textMetadata,
            ...imageSettings,
        };
    };

    const handleNewUpload = async () => {
        if (!file) {
            onError('Please select an image first');
            return;
        }

        setUploading(true);
        setUploadProgress(30);

        try {
            const metadata = prepareMetadata();
            const response = await uploadImage(file, metadata);
            setUploadProgress(100);

            setTimeout(() => {
                onUpload(response.data);
                handleClear();
                setUploading(false);
                setUploadProgress(0);
            }, 500);

        } catch (error) {
            setUploading(false);
            setUploadProgress(0);
            const errorMsg = error.response?.data || error.message || 'Upload failed';
            onError(`❌ ${errorMsg}`);
        }
    };

    const handleUpdateMetadata = async () => {
        if (!editingImage) return;

        setUploading(true);
        setUploadProgress(30);

        try {
            const metadata = prepareMetadata();

            const cleanMetadata = Object.keys(metadata).reduce((acc, key) => {
                const value = metadata[key];
                if (value !== '' && value !== null && value !== undefined) {
                    if (['fontSize', 'textOpacity', 'imageOpacity', 'scale',
                        'textRotation', 'textX', 'textY',
                        'imageX', 'imageY', 'imageWidth', 'imageHeight',
                        'brightness', 'contrast', 'saturation'].includes(key)) {
                        acc[key] = Number(value);
                    } else {
                        acc[key] = value;
                    }
                }
                return acc;
            }, {});

            const response = await updateMetadata(editingImage.id, cleanMetadata);
            setUploadProgress(100);

            setTimeout(() => {
                if (onUpdate) onUpdate(response.data);
                if (onSave) onSave();
                setUploading(false);
                setUploadProgress(0);
            }, 500);

        } catch (error) {
            setUploading(false);
            setUploadProgress(0);
            const errorMsg = error.response?.data || error.message || 'Update failed';
            onError(`❌ ${errorMsg}`);
        }
    };

    const handleDoubleClickText = (e, textId) => {
        e.stopPropagation();
        handleSelectText(textId);
        const textInput = document.querySelector('input[name="textContent"]');
        if (textInput) {
            textInput.focus();
            textInput.select();
        }
    };

    const handleQuickAction = (action) => {
        switch (action) {
            case 'flipHorizontal':
                handleImageSettingChange('flip', imageSettings.flip === 'horizontal' ? 'none' : 'horizontal');
                break;
            case 'flipVertical':
                handleImageSettingChange('flip', imageSettings.flip === 'vertical' ? 'none' : 'vertical');
                break;
            case 'reset':
                setImageSettings({
                    imageX: 0,
                    imageY: 0,
                    imageWidth: 200,
                    imageHeight: 150,
                    imageOpacity: 1,
                    scale: 1.0,
                    flip: 'none',
                    filter: 'none',
                    brightness: 100,
                    contrast: 100,
                    saturation: 100,
                });
                break;
            case 'scaleUp':
                handleImageSettingChange('scale', Math.min(imageSettings.scale + 0.1, 3.0));
                break;
            case 'scaleDown':
                handleImageSettingChange('scale', Math.max(imageSettings.scale - 0.1, 0.1));
                break;
            default:
                break;
        }
    };

    const getFilterStyle = () => {
        let filter = '';

        switch (imageSettings.filter) {
            case 'grayscale':
                filter += 'grayscale(1) ';
                break;
            case 'sepia':
                filter += 'sepia(1) ';
                break;
            case 'blur':
                filter += 'blur(2px) ';
                break;
            default:
                break;
        }

        filter += `brightness(${imageSettings.brightness}%) `;
        filter += `contrast(${imageSettings.contrast}%) `;
        filter += `saturate(${imageSettings.saturation}%) `;

        return filter;
    };

    const getFlipStyle = () => {
        switch (imageSettings.flip) {
            case 'horizontal':
                return 'scaleX(-1)';
            case 'vertical':
                return 'scaleY(-1)';
            case 'both':
                return 'scale(-1, -1)';
            default:
                return 'none';
        }
    };

    const isEditingMode = !!editingImage;

    return (
        <Box component="form" onSubmit={handleSubmit}>
            <Typography variant="h6" gutterBottom sx={{
                mb: 3,
                display: 'flex',
                alignItems: 'center',
                color: '#8e24aa',
                fontWeight: 'bold'
            }}>
                {isEditingMode ? (
                    <>
                        <EditIcon sx={{ mr: 1, color: '#FF69B4' }} />
                        Edit Image: {editingImage.originalFilename}
                    </>
                ) : (
                    <>
                        <CloudUploadIcon sx={{ mr: 1, color: '#FF69B4' }} />
                        Upload & Edit Image
                        <Tooltip title="Upload and edit images with draggable text overlay">
                            <InfoIcon sx={{ ml: 1, fontSize: 18, color: '#ba68c8' }} />
                        </Tooltip>
                    </>
                )}
            </Typography>

            {!file ? (
                <Paper
                    {...getRootProps()}
                    sx={{
                        p: 6,
                        border: '2px dashed',
                        borderColor: isDragActive ? '#FF69B4' : '#DA70D6',
                        textAlign: 'center',
                        cursor: 'pointer',
                        bgcolor: isDragActive ? '#fff0f5' : '#fdf2ff',
                        transition: 'all 0.3s',
                        mb: 3,
                        borderRadius: 3,
                        '&:hover': {
                            borderColor: '#FF69B4',
                            bgcolor: '#fff0f5',
                            transform: 'translateY(-4px)',
                            boxShadow: '0 8px 32px rgba(255, 105, 180, 0.2)'
                        }
                    }}
                >
                    <input {...getInputProps()} />
                    <CloudUploadIcon sx={{
                        fontSize: 64,
                        color: '#FF69B4',
                        mb: 2,
                        filter: 'drop-shadow(0 4px 8px rgba(255,105,180,0.3))'
                    }} />
                    <Typography variant="h5" gutterBottom sx={{
                        color: '#7b1fa2',
                        fontWeight: 'bold',
                        mb: 1
                    }}>
                        {isDragActive ? '🎯 Drop image here!' : '📁 Drag & drop your image'}
                    </Typography>
                    <Typography variant="body1" sx={{
                        color: '#ba68c8',
                        mb: 2
                    }}>
                        or click to browse files from your computer
                    </Typography>
                    <Typography variant="caption" sx={{
                        color: '#ba68c8',
                        display: 'block',
                        p: 1,
                        bgcolor: 'rgba(255, 105, 180, 0.1)',
                        borderRadius: 1
                    }}>
                        📸 Supports: PNG, JPG, JPEG, GIF, BMP, WEBP | 📏 Max: 10MB
                    </Typography>
                </Paper>
            ) : (
                <Box sx={{ mb: 4 }}>
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2
                    }}>
                        <Typography variant="h6" sx={{
                            color: '#7b1fa2',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center'
                        }}>
                            {isEditingMode ? '🖼️ Editing Image' : '🖼️ Preview & Edit'}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Button
                                variant="contained"
                                startIcon={<TextFieldsIcon />}
                                onClick={handleAddText}
                                sx={{
                                    bgcolor: '#FF69B4',
                                    '&:hover': { bgcolor: '#E55AA0' }
                                }}
                                size="small"
                            >
                                Add Text
                            </Button>
                            <Tooltip title="Clear selection">
                                <IconButton
                                    size="small"
                                    onClick={handleClear}
                                    sx={{
                                        color: '#ff4081',
                                        '&:hover': {
                                            bgcolor: '#fff0f5'
                                        }
                                    }}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>

                    <Card sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        border: '1px solid #ffc1e3',
                        bgcolor: '#fdf2ff',
                        mb: 3
                    }}>
                        <Box sx={{
                            p: 2,
                            bgcolor: '#fff5fa',
                            borderBottom: '1px solid #ffc1e3',
                            display: 'flex',
                            gap: 1,
                            flexWrap: 'wrap'
                        }}>
                            <Tooltip title="Flip Horizontal">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => handleQuickAction('flipHorizontal')}
                                    sx={{
                                        borderColor: '#DA70D6',
                                        color: '#8e24aa',
                                        minWidth: 'auto'
                                    }}
                                >
                                    ⇄
                                </Button>
                            </Tooltip>
                            <Tooltip title="Flip Vertical">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => handleQuickAction('flipVertical')}
                                    sx={{
                                        borderColor: '#DA70D6',
                                        color: '#8e24aa',
                                        minWidth: 'auto'
                                    }}
                                >
                                    ⇅
                                </Button>
                            </Tooltip>
                            <Tooltip title="Zoom In">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => handleQuickAction('scaleUp')}
                                    sx={{
                                        borderColor: '#DA70D6',
                                        color: '#8e24aa',
                                        minWidth: 'auto'
                                    }}
                                >
                                    ⊕
                                </Button>
                            </Tooltip>
                            <Tooltip title="Zoom Out">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => handleQuickAction('scaleDown')}
                                    sx={{
                                        borderColor: '#DA70D6',
                                        color: '#8e24aa',
                                        minWidth: 'auto'
                                    }}
                                >
                                    ⊖
                                </Button>
                            </Tooltip>
                            <Tooltip title="Reset All">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => handleQuickAction('reset')}
                                    sx={{
                                        borderColor: '#ff4081',
                                        color: '#d81b60',
                                        ml: 'auto',
                                        minWidth: 'auto'
                                    }}
                                >
                                    Reset
                                </Button>
                            </Tooltip>
                        </Box>

                        {/* Preview Area */}
                        <Box
                            ref={previewRef}
                            sx={{
                                position: 'relative',
                                p: 3,
                                minHeight: '350px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                bgcolor: '#fff5fa',
                                cursor: isDraggingText ? 'grabbing' : 'default'
                            }}
                        >
                            <Box sx={{
                                position: 'relative',
                                transform: `
                                    translate(${imageSettings.imageX}px, ${imageSettings.imageY}px)
                                    scale(${imageSettings.scale})
                                `,
                                transition: 'all 0.3s ease',
                                filter: getFilterStyle(),
                                opacity: imageSettings.imageOpacity,
                                transformOrigin: 'center center'
                            }}>
                                <CardMedia
                                    component="img"
                                    image={preview}
                                    alt="Preview"
                                    sx={{
                                        maxWidth: `${imageSettings.imageWidth}px`,
                                        maxHeight: `${imageSettings.imageHeight}px`,
                                        objectFit: 'contain',
                                        transform: getFlipStyle(),
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                        borderRadius: 1
                                    }}
                                />

                                {/* Render all text elements */}
                                {texts.map((text) => {
                                    const isSelected = selectedTextId === text.id;
                                    const isTextBgTransparent = text.backgroundColor === 'transparent' ||
                                        text.backgroundColor === 'rgba(0,0,0,0)' ||
                                        text.backgroundColor === '#00000000';

                                    return (
                                        <Box
                                            key={text.id}
                                            onMouseDown={(e) => handleTextMouseDown(e, text.id)}
                                            onDoubleClick={(e) => handleDoubleClickText(e, text.id)}
                                            sx={{
                                                position: 'absolute',
                                                left: `${text.x}px`,
                                                top: `${text.y}px`,
                                                color: text.color,
                                                fontSize: `${text.fontSize}px`,
                                                fontFamily: text.fontFamily,
                                                opacity: text.opacity,
                                                transform: `rotate(${text.rotation}deg)`,
                                                backgroundColor: isTextBgTransparent ? 'transparent' : text.backgroundColor,
                                                padding: isTextBgTransparent ? '0' : '4px 8px',
                                                borderRadius: isTextBgTransparent ? '0' : '4px',
                                                whiteSpace: 'nowrap',
                                                zIndex: isSelected ? 20 : 10,
                                                boxShadow: 'none',
                                                fontWeight: 'bold',
                                                transformOrigin: 'top left',
                                                cursor: isDraggingText && isSelected ? 'grabbing' : 'move',
                                                border: 'none',
                                                outline: isSelected ? '2px solid #FF69B4' : 'none',
                                                outlineOffset: '2px',
                                                transition: 'all 0.2s ease',
                                                userSelect: 'none',
                                                touchAction: 'none',
                                                minWidth: isTextBgTransparent ? 'auto' : '60px',
                                                minHeight: isTextBgTransparent ? 'auto' : '30px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                '&:hover': {
                                                    outline: '2px dashed #FF69B4',
                                                    outlineOffset: '2px',
                                                },
                                            }}
                                        >
                                            {text.content}
                                        </Box>
                                    );
                                })}
                            </Box>

                            {/* Grid Overlay */}
                            <Box sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                backgroundImage: `
                                    linear-gradient(rgba(255,105,180,0.1) 1px, transparent 1px),
                                    linear-gradient(90deg, rgba(255,105,180,0.1) 1px, transparent 1px)
                                `,
                                backgroundSize: '20px 20px',
                                pointerEvents: 'none',
                                opacity: isDraggingText ? 0.5 : 0.3
                            }} />

                            {/* Text Selection Info */}
                            {selectedTextId && (
                                <Box sx={{
                                    position: 'absolute',
                                    bottom: '10px',
                                    left: '10px',
                                    bgcolor: 'rgba(0, 0, 0, 0.8)',
                                    color: 'white',
                                    padding: '6px 12px',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    fontFamily: 'monospace',
                                    zIndex: 30,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    <DragIndicatorIcon sx={{ fontSize: '14px', color: '#FF69B4' }} />
                                    Selected Text: {texts.find(t => t.id === selectedTextId)?.content}
                                    <Box sx={{ ml: 1 }}>
                                        X: {currentTextSettings.x}px, Y: {currentTextSettings.y}px
                                    </Box>
                                </Box>
                            )}

                            {/* Drag Instructions */}
                            {texts.length > 0 && !isDraggingText && (
                                <Box sx={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    bgcolor: 'rgba(255, 105, 180, 0.9)',
                                    color: 'white',
                                    padding: '6px 12px',
                                    borderRadius: '20px',
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                    zIndex: 20,
                                    animation: 'pulse 2s infinite',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}>
                                    <DragIndicatorIcon sx={{ fontSize: '14px' }} />
                                    Click & drag text to move • Double-click to edit
                                </Box>
                            )}
                        </Box>

                        {/* Image Info */}
                        <Box sx={{
                            p: 2,
                            bgcolor: '#fff5fa',
                            borderTop: '1px solid #ffc1e3'
                        }}>
                            <Grid container spacing={1}>
                                <Grid item xs={6}>
                                    <Typography variant="body2" noWrap sx={{
                                        fontWeight: 'medium',
                                        color: '#7b1fa2'
                                    }}>
                                        📄 {editingImage ? editingImage.originalFilename : file.name}
                                    </Typography>
                                </Grid>
                                <Grid item xs={3}>
                                    <Typography variant="caption" sx={{ color: '#ba68c8' }}>
                                        {editingImage ?
                                            `📏 ${(editingImage.fileSize / 1024).toFixed(2)} KB` :
                                            `📏 ${(file.size / 1024).toFixed(2)} KB`}
                                    </Typography>
                                </Grid>
                                <Grid item xs={3} textAlign="right">
                                    <Typography variant="caption" sx={{ color: '#ba68c8' }}>
                                        {previewDimensions.width}×{previewDimensions.height}px
                                    </Typography>
                                </Grid>
                            </Grid>
                        </Box>
                    </Card>
                </Box>
            )}

            {uploading && (
                <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" sx={{ color: '#7b1fa2' }}>
                            {isEditingMode ? 'Saving...' : 'Uploading...'}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#7b1fa2' }}>{uploadProgress}%</Typography>
                    </Box>
                    <LinearProgress
                        variant="determinate"
                        value={uploadProgress}
                        sx={{
                            height: 8,
                            borderRadius: 4,
                            bgcolor: '#f8e3ff',
                            '& .MuiLinearProgress-bar': {
                                bgcolor: '#FF69B4',
                                borderRadius: 4
                            }
                        }}
                    />
                </Box>
            )}

            {file && (
                <Box>
                    <Alert severity="info" sx={{
                        mb: 3,
                        borderRadius: 2,
                        bgcolor: '#f8e3ff',
                        border: '1px solid #da70d6',
                        color: '#7b1fa2',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                    }}>
                        <TextFieldsIcon sx={{ fontSize: '20px' }} />
                        Click "Add Text" button to add text elements. Click on text to select it, then drag to move or edit properties below.
                    </Alert>

                    {/* Text Management Panel */}
                    {texts.length > 0 && (
                        <Paper sx={{
                            p: 2,
                            mb: 3,
                            bgcolor: '#fff5fa',
                            border: '1px solid #ffc1e3',
                            borderRadius: 2
                        }}>
                            <Typography variant="subtitle1" gutterBottom sx={{
                                fontWeight: 'bold',
                                color: '#FF69B4',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <TextFieldsIcon />
                                    Text Elements ({texts.length})
                                </Box>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<AddIcon />}
                                    onClick={handleAddText}
                                    sx={{
                                        borderColor: '#DA70D6',
                                        color: '#7b1fa2'
                                    }}
                                >
                                    Add More
                                </Button>
                            </Typography>

                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                                {texts.map((text, index) => (
                                    <Chip
                                        key={text.id}
                                        label={`Text ${index + 1}: ${text.content.substring(0, 15)}${text.content.length > 15 ? '...' : ''}`}
                                        onClick={() => handleSelectText(text.id)}
                                        onDelete={texts.length > 1 ? () => {
                                            const updatedTexts = texts.filter(t => t.id !== text.id);
                                            setTexts(updatedTexts);
                                            if (selectedTextId === text.id) {
                                                setSelectedTextId(updatedTexts.length > 0 ? updatedTexts[0].id : null);
                                            }
                                        } : null}
                                        color={selectedTextId === text.id ? "primary" : "default"}
                                        sx={{
                                            bgcolor: selectedTextId === text.id ? '#FF69B4' : '#f8e3ff',
                                            color: selectedTextId === text.id ? 'white' : '#7b1fa2',
                                            '&:hover': {
                                                bgcolor: selectedTextId === text.id ? '#E55AA0' : '#f0d6ff'
                                            }
                                        }}
                                    />
                                ))}
                            </Box>

                            {selectedTextId && (
                                <Accordion defaultExpanded sx={{
                                    bgcolor: '#fff5fa',
                                    border: '1px solid #ffc1e3',
                                    borderRadius: '8px !important',
                                    '&:before': { display: 'none' }
                                }}>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#FF69B4' }} />}>
                                        <Typography sx={{
                                            color: '#FF69B4',
                                            fontWeight: 'bold',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}>
                                            <EditIcon sx={{ mr: 1, fontSize: 20 }} />
                                            Edit Selected Text
                                        </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Grid container spacing={2}>
                                            <Grid item xs={12}>
                                                <TextField
                                                    fullWidth
                                                    label="Text Content"
                                                    name="textContent"
                                                    value={currentTextSettings.content}
                                                    onChange={(e) => handleTextSettingChange('content', e.target.value)}
                                                    placeholder="Enter text content"
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            '& fieldset': {
                                                                borderColor: '#DA70D6',
                                                            },
                                                            '&:hover fieldset': {
                                                                borderColor: '#BA68C8',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </Grid>

                                            <Grid item xs={6}>
                                                <TextField
                                                    fullWidth
                                                    label="Text Color"
                                                    name="textColor"
                                                    type="color"
                                                    value={currentTextSettings.color}
                                                    onChange={(e) => handleTextSettingChange('color', e.target.value)}
                                                    InputLabelProps={{ shrink: true }}
                                                    size="small"
                                                    variant="outlined"
                                                    InputProps={{
                                                        sx: {
                                                            height: 40,
                                                            '& input': {
                                                                cursor: 'pointer'
                                                            }
                                                        }
                                                    }}
                                                />
                                            </Grid>

                                            <Grid item xs={6}>
                                                <TextField
                                                    fullWidth
                                                    label="Text Opacity"
                                                    name="textOpacity"
                                                    type="number"
                                                    value={currentTextSettings.opacity}
                                                    onChange={(e) => handleTextSettingChange('opacity', parseFloat(e.target.value))}
                                                    inputProps={{
                                                        min: 0,
                                                        max: 1,
                                                        step: 0.1,
                                                    }}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            </Grid>

                                            <Grid item xs={6}>
                                                <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                                    Position X: {currentTextSettings.x}px
                                                </InputLabel>
                                                <Slider
                                                    value={currentTextSettings.x}
                                                    onChange={handleSliderChange('textX')}
                                                    min={0}
                                                    max={500}
                                                    valueLabelDisplay="auto"
                                                    size="small"
                                                    sx={{ color: '#FF69B4' }}
                                                />
                                            </Grid>

                                            <Grid item xs={6}>
                                                <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                                    Position Y: {currentTextSettings.y}px
                                                </InputLabel>
                                                <Slider
                                                    value={currentTextSettings.y}
                                                    onChange={handleSliderChange('textY')}
                                                    min={0}
                                                    max={500}
                                                    valueLabelDisplay="auto"
                                                    size="small"
                                                    sx={{ color: '#DA70D6' }}
                                                />
                                            </Grid>

                                            <Grid item xs={6}>
                                                <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                                    Rotation: {currentTextSettings.rotation}°
                                                </InputLabel>
                                                <Slider
                                                    value={currentTextSettings.rotation}
                                                    onChange={handleSliderChange('textRotation')}
                                                    min={0}
                                                    max={360}
                                                    valueLabelDisplay="auto"
                                                    size="small"
                                                    sx={{ color: '#BA68C8' }}
                                                />
                                            </Grid>

                                            <Grid item xs={6}>
                                                <TextField
                                                    fullWidth
                                                    label="Font Size (px)"
                                                    name="textFontSize"
                                                    type="number"
                                                    value={currentTextSettings.fontSize}
                                                    onChange={(e) => handleTextSettingChange('fontSize', parseInt(e.target.value))}
                                                    inputProps={{ min: 1, max: 200 }}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            </Grid>

                                            <Grid item xs={8}>
                                                <TextField
                                                    fullWidth
                                                    label="Font Family"
                                                    name="textFontFamily"
                                                    value={currentTextSettings.fontFamily}
                                                    onChange={(e) => handleTextSettingChange('fontFamily', e.target.value)}
                                                    placeholder="Arial, sans-serif, etc."
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            </Grid>

                                            <Grid item xs={4}>
                                                <TextField
                                                    fullWidth
                                                    label="Background"
                                                    name="textBackgroundColor"
                                                    type="color"
                                                    value={currentTextSettings.backgroundColor}
                                                    onChange={(e) => handleTextSettingChange('backgroundColor', e.target.value)}
                                                    InputLabelProps={{ shrink: true }}
                                                    size="small"
                                                    variant="outlined"
                                                    InputProps={{
                                                        sx: {
                                                            height: 40,
                                                            '& input': {
                                                                cursor: 'pointer'
                                                            }
                                                        }
                                                    }}
                                                />
                                            </Grid>

                                            <Grid container spacing={1} sx={{ mt: 1 }}>
                                                <Grid item xs={6}>
                                                    <Button
                                                        fullWidth
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={() => handleTextSettingChange('backgroundColor',
                                                            currentTextSettings.backgroundColor === 'transparent' ? '#ffffff' : 'transparent'
                                                        )}
                                                        sx={{
                                                            borderColor: '#DA70D6',
                                                            color: '#7b1fa2',
                                                            '&:hover': {
                                                                borderColor: '#BA68C8',
                                                                bgcolor: '#f8e3ff'
                                                            }
                                                        }}
                                                        startIcon={
                                                            <Box sx={{
                                                                fontSize: '16px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                width: '20px',
                                                                height: '20px',
                                                                border: currentTextSettings.backgroundColor === 'transparent' ? '2px solid #7b1fa2' : 'none',
                                                                borderRadius: '2px',
                                                                bgcolor: currentTextSettings.backgroundColor === 'transparent' ? 'transparent' : '#ffffff'
                                                            }}>
                                                                {currentTextSettings.backgroundColor === 'transparent' ? '✓' : ''}
                                                            </Box>
                                                        }
                                                    >
                                                        {currentTextSettings.backgroundColor === 'transparent' ?
                                                            'Transparent' : 'Make Transparent'}
                                                    </Button>
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <Button
                                                        fullWidth
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={handleRemoveText}
                                                        disabled={!selectedTextId}
                                                        sx={{
                                                            borderColor: '#ff4081',
                                                            color: '#d81b60',
                                                            '&:hover': {
                                                                borderColor: '#f50057',
                                                                backgroundColor: '#fff0f5',
                                                            },
                                                            '&:disabled': {
                                                                borderColor: '#ffc1e3',
                                                                color: '#ffc1e3'
                                                            }
                                                        }}
                                                        startIcon={<DeleteIcon fontSize="small" />}
                                                    >
                                                        Remove Text
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                    </AccordionDetails>
                                </Accordion>
                            )}
                        </Paper>
                    )}

                    {/* Image Transformations Accordion */}
                    <Accordion defaultExpanded sx={{
                        mb: 2,
                        bgcolor: '#fff5fa',
                        border: '1px solid #ffc1e3',
                        borderRadius: '8px !important',
                        '&:before': { display: 'none' }
                    }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#FF69B4' }} />}>
                            <Typography sx={{
                                color: '#FF69B4',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center'
                            }}>
                                Image Transformations
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Image Opacity"
                                        name="imageOpacity"
                                        type="number"
                                        value={imageSettings.imageOpacity}
                                        onChange={handleInputChange}
                                        inputProps={{ min: 0, max: 1, step: 0.1 }}
                                        size="small"
                                        variant="outlined"
                                    />
                                </Grid>

                                <Grid item xs={6}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Scale: {imageSettings.scale.toFixed(1)}x
                                    </InputLabel>
                                    <Slider
                                        value={imageSettings.scale}
                                        onChange={handleSliderChange('scale')}
                                        min={0.1}
                                        max={3}
                                        step={0.1}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#DA70D6' }}
                                    />
                                </Grid>

                                <Grid item xs={6}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel sx={{ color: '#7b1fa2' }}>Flip/Mirror</InputLabel>
                                        <Select
                                            name="flip"
                                            value={imageSettings.flip}
                                            onChange={handleInputChange}
                                            label="Flip/Mirror"
                                        >
                                            <MenuItem value="none">No Flip</MenuItem>
                                            <MenuItem value="horizontal">Horizontal Flip</MenuItem>
                                            <MenuItem value="vertical">Vertical Flip</MenuItem>
                                            <MenuItem value="both">Flip Both</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={6}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Position X: {imageSettings.imageX}px
                                    </InputLabel>
                                    <Slider
                                        value={imageSettings.imageX}
                                        onChange={handleSliderChange('imageX')}
                                        min={-200}
                                        max={200}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#BA68C8' }}
                                    />
                                </Grid>

                                <Grid item xs={6}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Position Y: {imageSettings.imageY}px
                                    </InputLabel>
                                    <Slider
                                        value={imageSettings.imageY}
                                        onChange={handleSliderChange('imageY')}
                                        min={-200}
                                        max={200}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#9c27b0' }}
                                    />
                                </Grid>

                                <Grid item xs={6}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Width: {imageSettings.imageWidth}px
                                    </InputLabel>
                                    <Slider
                                        value={imageSettings.imageWidth}
                                        onChange={handleSliderChange('imageWidth')}
                                        min={50}
                                        max={800}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#FF69B4' }}
                                    />
                                </Grid>

                                <Grid item xs={6}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Height: {imageSettings.imageHeight}px
                                    </InputLabel>
                                    <Slider
                                        value={imageSettings.imageHeight}
                                        onChange={handleSliderChange('imageHeight')}
                                        min={50}
                                        max={800}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#DA70D6' }}
                                    />
                                </Grid>
                            </Grid>
                        </AccordionDetails>
                    </Accordion>

                    {/* Image Filters Accordion */}
                    <Accordion sx={{
                        mb: 3,
                        bgcolor: '#fff5fa',
                        border: '1px solid #ffc1e3',
                        borderRadius: '8px !important',
                        '&:before': { display: 'none' }
                    }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#FF69B4' }} />}>
                            <Typography sx={{
                                color: '#FF69B4',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center'
                            }}>
                                Image Filters & Effects
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel sx={{ color: '#7b1fa2' }}>Special Effects</InputLabel>
                                        <Select
                                            name="filter"
                                            value={imageSettings.filter}
                                            onChange={handleInputChange}
                                            label="Special Effects"
                                        >
                                            <MenuItem value="none">No Filter</MenuItem>
                                            <MenuItem value="grayscale">Grayscale</MenuItem>
                                            <MenuItem value="sepia">Sepia</MenuItem>
                                            <MenuItem value="blur">Blur</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={4}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Brightness: {imageSettings.brightness}%
                                    </InputLabel>
                                    <Slider
                                        value={imageSettings.brightness}
                                        onChange={handleSliderChange('brightness')}
                                        min={0}
                                        max={200}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#FFD700' }}
                                    />
                                </Grid>

                                <Grid item xs={4}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Contrast: {imageSettings.contrast}%
                                    </InputLabel>
                                    <Slider
                                        value={imageSettings.contrast}
                                        onChange={handleSliderChange('contrast')}
                                        min={0}
                                        max={200}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#00BFFF' }}
                                    />
                                </Grid>

                                <Grid item xs={4}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Saturation: {imageSettings.saturation}%
                                    </InputLabel>
                                    <Slider
                                        value={imageSettings.saturation}
                                        onChange={handleSliderChange('saturation')}
                                        min={0}
                                        max={200}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#FF69B4' }}
                                    />
                                </Grid>
                            </Grid>
                        </AccordionDetails>
                    </Accordion>

                    <Button
                        fullWidth
                        variant="contained"
                        type="submit"
                        disabled={!file || uploading}
                        startIcon={uploading ? null : (isEditingMode ? <SaveIcon /> : <CloudUploadIcon />)}
                        sx={{
                            mt: 1,
                            py: 1.8,
                            borderRadius: 2,
                            fontSize: '1.1rem',
                            fontWeight: 'bold',
                            bgcolor: isEditingMode ? '#4CAF50' : '#FF69B4',
                            background: isEditingMode ?
                                'linear-gradient(45deg, #4CAF50 30%, #45a049 90%)' :
                                'linear-gradient(45deg, #FF69B4 30%, #DA70D6 90%)',
                            boxShadow: isEditingMode ?
                                '0 4px 20px rgba(76, 175, 80, 0.3)' :
                                '0 4px 20px rgba(255, 105, 180, 0.3)',
                            '&:hover': {
                                bgcolor: isEditingMode ? '#45a049' : '#E55AA0',
                                background: isEditingMode ?
                                    'linear-gradient(45deg, #45a049 30%, #3d8b40 90%)' :
                                    'linear-gradient(45deg, #E55AA0 30%, #BA68C8 90%)',
                                boxShadow: isEditingMode ?
                                    '0 6px 25px rgba(76, 175, 80, 0.4)' :
                                    '0 6px 25px rgba(255, 105, 180, 0.4)',
                                transform: 'translateY(-2px)'
                            },
                            '&:disabled': {
                                bgcolor: '#ffc1e3',
                                color: '#fff',
                                background: 'none',
                                boxShadow: 'none'
                            },
                            transition: 'all 0.3s ease'
                        }}
                        size="large"
                    >
                        {uploading ? (
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <CircularProgress size={24} sx={{ color: 'white', mr: 2 }} />
                                {isEditingMode ? 'Saving...' : 'Uploading...'} {uploadProgress}%
                            </Box>
                        ) : isEditingMode ? (
                            '💾 Save Edited Image'
                        ) : (
                            '🌸 Upload & Process Image'
                        )}
                    </Button>

                    {isEditingMode && (
                        <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => {
                                handleClear();
                                if (onSave) onSave();
                            }}
                            sx={{
                                mt: 1,
                                py: 1.2,
                                borderRadius: 2,
                                borderColor: '#ff4081',
                                color: '#d81b60',
                                '&:hover': {
                                    borderColor: '#f50057',
                                    backgroundColor: '#fff0f5',
                                }
                            }}
                        >
                            Cancel Edit
                        </Button>
                    )}
                </Box>
            )}
        </Box>
    );
};

export default ImageUploader;
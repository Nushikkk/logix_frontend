import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Box,
    TextField,
    Button,
    Typography,
    Grid,
    Slider,
    InputLabel,
    Card,
    CardMedia,
    Alert,
    CircularProgress,
    Paper,
    Chip,
    IconButton,
    Tooltip,
    MenuItem,
    Select,
    FormControl,
    Snackbar,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import RefreshIcon from '@mui/icons-material/Refresh';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { getProcessedImageUrl, getProcessedImageWithEditsUrl, decodeJWT } from '../services/api';
import axios from 'axios';

const ImageEditor = ({
                         image,
                         onUpdate,
                         onDelete,
                         onError,
                         textObjects,
                         onTextSelect,
                         onTextPositionChange,
                         selectedTextId,
                         externalMetadata = null,
                         onExternalMetadataChange = null,
                         showImageProperties = true
                     }) => {
    const [internalMetadata, setInternalMetadata] = useState({});
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [localError, setLocalError] = useState('');
    const [processedImageUrl, setProcessedImageUrl] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [isDraggingText, setIsDraggingText] = useState(false);
    const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [textStartPos, setTextStartPos] = useState({ x: 0, y: 0 });
    const previewRef = useRef(null);
    const [localTexts, setLocalTexts] = useState([]);
    const [localSelectedTextId, setLocalSelectedTextId] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [currentUserId, setCurrentUserId] = useState(null);
    const [savedEditedLogoId, setSavedEditedLogoId] = useState(null);

    // Use external metadata if provided, otherwise use internal
    const metadata = externalMetadata !== null ? externalMetadata : internalMetadata;

    const setMetadata = (newMetadata) => {
        if (externalMetadata !== null && onExternalMetadataChange) {
            onExternalMetadataChange(newMetadata);
        } else {
            setInternalMetadata(newMetadata);
        }
        setEditing(true);
    };

    useEffect(() => {
        console.log('ImageEditor received image:', image);
        console.log('ImageEditor received textObjects:', textObjects);
    }, [image, textObjects]);

    useEffect(() => {
        const getUserIdFromToken = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    console.error('No token found');
                    return;
                }

                const decoded = decodeJWT(token);
                const email = decoded?.sub;

                if (!email) {
                    console.error('No email in token');
                    return;
                }

                console.log('📧 Email from token:', email);

                const response = await axios.get(`http://localhost:8081/api/public/user/get/${encodeURIComponent(email)}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.data && response.data.userId) {
                    console.log('✅ Found userId:', response.data.userId);
                    setCurrentUserId(response.data.userId);
                } else if (response.data && response.data.id) {
                    console.log('✅ Found userId (id field):', response.data.id);
                    setCurrentUserId(response.data.id);
                }

            } catch (error) {
                console.error('❌ Error getting userId from token:', error);
            }
        };

        getUserIdFromToken();
    }, []);

    useEffect(() => {
        if (textObjects && textObjects.length > 0) {
            console.log('Setting local texts from props:', textObjects);
            const textsWithSelection = textObjects.map((text, index) => ({
                id: text.id || `text_${Date.now()}_${index}`,
                content: text.content || '',
                color: text.color || '#4169E1',
                positionX: text.positionX !== undefined ? Math.max(0, text.positionX) : (text.x || 50),
                positionY: text.positionY !== undefined ? Math.max(0, text.positionY) : (text.y || 150),
                rotation: text.rotation || 0,
                fontFamily: text.fontFamily || 'Arial',
                fontSize: text.fontSize || 24,
                backgroundColor: text.backgroundColor || 'transparent',
                isSelected: text.isSelected !== undefined ? text.isSelected : index === 0
            }));
            setLocalTexts(textsWithSelection);
            const selectedTextObj = textsWithSelection.find(t => t.isSelected);
            if (selectedTextObj) {
                setLocalSelectedTextId(selectedTextObj.id);
            } else if (textsWithSelection.length > 0 && !selectedTextId) {
                setLocalSelectedTextId(textsWithSelection[0].id);
            }
        } else if (image?.metadata?.text) {
            const singleText = {
                id: `text_${Date.now()}`,
                content: image.metadata.text,
                color: image.metadata.color || '#4169E1',
                positionX: Math.max(0, image.metadata.textX || 50),
                positionY: Math.max(0, image.metadata.textY || 50),
                rotation: image.metadata.textRotation || 0,
                fontFamily: image.metadata.fontFamily || 'Arial',
                fontSize: image.metadata.fontSize || 24,
                backgroundColor: image.metadata.backgroundColor || '#ffffff',
                isSelected: true
            };
            console.log('Created single text from metadata:', singleText);
            setLocalTexts([singleText]);
            setLocalSelectedTextId(singleText.id);
        } else {
            setLocalTexts([]);
            setLocalSelectedTextId(null);
        }
    }, [textObjects, image]);

    useEffect(() => {
        if (selectedTextId) {
            setLocalSelectedTextId(selectedTextId);
            setLocalTexts(prev =>
                prev.map(text => ({
                    ...text,
                    isSelected: text.id === selectedTextId
                }))
            );
        }
    }, [selectedTextId]);

    useEffect(() => {
        if (image) {
            const defaultMetadata = {
                imageX: image.metadata?.imageX || 0,
                imageY: image.metadata?.imageY || 0,
                flip: image.metadata?.flip || 'none',
                filter: image.metadata?.filter || 'none',
                brightness: image.metadata?.brightness || 100,
                contrast: image.metadata?.contrast || 100,
                saturation: image.metadata?.saturation || 100,
            };
            console.log('Setting metadata:', defaultMetadata);

            if (externalMetadata === null) {
                setInternalMetadata(defaultMetadata);
            } else if (onExternalMetadataChange) {
                onExternalMetadataChange(defaultMetadata);
            }

            setEditing(false);
            setLocalError('');

            if (image.id) {
                const url = getProcessedImageUrl(image.id) + `?t=${new Date().getTime()}`;
                setProcessedImageUrl(url);
            }
        }
    }, [image]);

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
        setTimeout(() => setSnackbar({ open: false, message: '', severity: 'success' }), 3000);
    };

    const handleTextMouseDown = (e, textId) => {
        e.preventDefault();
        e.stopPropagation();

        const textElement = e.currentTarget;
        const textRect = textElement.getBoundingClientRect();
        const containerRect = previewRef.current?.getBoundingClientRect();

        if (containerRect) {
            const offsetX = e.clientX - textRect.left;
            const offsetY = e.clientY - textRect.top;
            setDragOffset({ x: offsetX, y: offsetY });
        }

        if (onTextSelect) {
            onTextSelect(textId);
        }
        setLocalSelectedTextId(textId);

        const textToDrag = localTexts.find(t => t.id === textId);
        if (textToDrag) {
            setTextStartPos({
                x: textToDrag.positionX,
                y: textToDrag.positionY
            });
        }

        setIsDragging(true);
        setIsDraggingText(true);
        setDragStartPos({ x: e.clientX, y: e.clientY });

        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
    };

    const handleTextMouseMove = useCallback((e) => {
        if (!isDragging || !localSelectedTextId || !previewRef.current) return;

        const containerRect = previewRef.current.getBoundingClientRect();
        let newX = e.clientX - containerRect.left - dragOffset.x;
        let newY = e.clientY - containerRect.top - dragOffset.y;

        const constrainedX = Math.max(0, Math.min(containerRect.width - 100, newX));
        const constrainedY = Math.max(0, Math.min(containerRect.height - 50, newY));

        if (constrainedX >= 0 && constrainedY >= 0) {
            setLocalTexts(prevTexts =>
                prevTexts.map(text =>
                    text.id === localSelectedTextId
                        ? { ...text, positionX: constrainedX, positionY: constrainedY }
                        : text
                )
            );

            if (onTextPositionChange) {
                onTextPositionChange(localSelectedTextId, constrainedX, constrainedY);
            }
        }

        setDragStartPos({ x: e.clientX, y: e.clientY });
        setEditing(true);
    }, [isDragging, localSelectedTextId, dragOffset, previewRef, onTextPositionChange]);

    const handleTextMouseUp = useCallback(() => {
        if (isDragging) {
            setIsDragging(false);
            setIsDraggingText(false);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';

            if (localSelectedTextId && onTextSelect) {
                onTextSelect(localSelectedTextId);
            }
        }
    }, [isDragging, localSelectedTextId, onTextSelect]);

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleTextMouseMove);
            document.addEventListener('mouseup', handleTextMouseUp);
        } else {
            document.removeEventListener('mousemove', handleTextMouseMove);
            document.removeEventListener('mouseup', handleTextMouseUp);
        }

        return () => {
            document.removeEventListener('mousemove', handleTextMouseMove);
            document.removeEventListener('mouseup', handleTextMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isDragging, handleTextMouseMove, handleTextMouseUp]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setMetadata(prev => ({
            ...prev,
            [name]: name.includes('X') || name.includes('Y') ||
            ['brightness', 'contrast', 'saturation'].includes(name) ?
                (value === '' ? '' : parseFloat(value)) : value,
        }));
        setEditing(true);
    };

    const handleSliderChange = (name) => (e, value) => {
        setMetadata(prev => ({ ...prev, [name]: value }));
        setEditing(true);
    };

    const handleReset = () => {
        if (image) {
            setMetadata({
                imageX: image.metadata?.imageX || 0,
                imageY: image.metadata?.imageY || 0,
                flip: image.metadata?.flip || 'none',
                filter: image.metadata?.filter || 'none',
                brightness: image.metadata?.brightness || 100,
                contrast: image.metadata?.contrast || 100,
                saturation: image.metadata?.saturation || 100,
            });
            setEditing(false);
            showSnackbar('Settings reset to original values', 'info');
        }
    };

    const handleSelectText = (textId) => {
        setLocalSelectedTextId(textId);

        const updatedTexts = localTexts.map(text => ({
            ...text,
            isSelected: text.id === textId
        }));
        setLocalTexts(updatedTexts);

        if (onTextSelect) {
            onTextSelect(textId);
        }
    };

    const handleDoubleClickText = (e, textId) => {
        e.stopPropagation();
        if (onTextSelect) {
            onTextSelect(textId);
        }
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

        const updatedTexts = localTexts.map(text => {
            if (text.id === selectedTextId) {
                return { ...text, [setting]: validatedValue };
            }
            return text;
        });

        setLocalTexts(updatedTexts);

        if (setting === 'positionX' || setting === 'positionY') {
            const updatedText = updatedTexts.find(t => t.id === selectedTextId);
            if (updatedText && onTextPositionChange) {
                onTextPositionChange(selectedTextId, updatedText.positionX, updatedText.positionY);
            }
        }
    };

    const handleSave = async () => {
        console.log('=== SAVE BUTTON CLICKED ===');
        console.log('Editing:', editing);
        console.log('Image:', image);
        console.log('currentUserId:', currentUserId);
        console.log('Local texts before save:', localTexts.map(t => ({
            id: t.id,
            content: t.content,
            positionX: t.positionX,
            positionY: t.positionY,
            rotation: t.rotation
        })));

        if (!editing || !image) {
            console.log('Cannot save: editing or image is missing');
            return;
        }

        if (!currentUserId || currentUserId === 0) {
            console.error('User ID not available');
            setLocalError('User ID not available. Please refresh the page.');
            return;
        }

        setSaving(true);
        setLocalError('');

        try {
            const containerRect = previewRef.current?.getBoundingClientRect();
            const maxX = containerRect ? containerRect.width - 100 : 800;
            const maxY = containerRect ? containerRect.height - 50 : 600;
            const minX = 0;
            const minY = 0;

            const textElements = localTexts.map(text => {
                let validX = Math.round(text.positionX);
                let validY = Math.round(text.positionY);

                if (validX < minX) {
                    console.warn(`⚠️ Text X position ${validX} was out of bounds, clamping to ${minX}`);
                    validX = minX;
                }
                if (validY < minY) {
                    console.warn(`⚠️ Text Y position ${validY} was out of bounds, clamping to ${minY}`);
                    validY = minY;
                }
                if (validX > maxX) {
                    console.warn(`⚠️ Text X position ${validX} was out of bounds, clamping to ${maxX}`);
                    validX = maxX;
                }
                if (validY > maxY) {
                    console.warn(`⚠️ Text Y position ${validY} was out of bounds, clamping to ${maxY}`);
                    validY = maxY;
                }

                validX = Math.max(0, validX);
                validY = Math.max(0, validY);

                return {
                    content: text.content || "",
                    color: text.color || "#4169E1",
                    x: validX,
                    y: validY,
                    positionX: validX,
                    positionY: validY,
                    rotation: text.rotation || 0,
                    fontFamily: text.fontFamily || "Arial",
                    fontSize: text.fontSize || 24,
                    backgroundColor: text.backgroundColor === 'transparent' ? '#ffffff' : (text.backgroundColor || "#ffffff")
                };
            });

            console.log('📝 Validated text elements being sent:', textElements.map(t => ({x: t.x, y: t.y, rotation: t.rotation, content: t.content})));

            const requestBody = {
                userId: currentUserId,
                logoId: image.id,
                textElements: textElements,
                imageX: metadata.imageX || 0,
                imageY: metadata.imageY || 0,
                flip: metadata.flip || 'none',
                filter: metadata.filter || 'none',
                brightness: metadata.brightness || 100,
                contrast: metadata.contrast || 100,
                saturation: metadata.saturation || 100,
                filename: image.originalFilename || "logo.png",
                fileType: image.fileType || 'image/png',
                filePath: image.fileUrl || ""
            };

            console.log('📤 Saving edited logo - Request body:', JSON.stringify(requestBody, null, 2));

            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:8081/api/public/edited-logos/save', requestBody, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('✅ Edited logo saved successfully:', response.data);

            if (response.data && response.data.id) {
                setSavedEditedLogoId(response.data.id);

                const editedImageUrl = getProcessedImageWithEditsUrl(image.id, response.data.id) + `&t=${Date.now()}`;
                console.log('📸 Setting preview URL:', editedImageUrl);
                setProcessedImageUrl(editedImageUrl);

                showSnackbar('Changes saved successfully!', 'success');
            }

            setEditing(false);

            if (onUpdate) {
                onUpdate({ ...image, metadata: requestBody });
            }

        } catch (error) {
            console.error('❌ Error in handleSave:', error);
            let errorMsg = 'Update failed';

            if (error.response) {
                console.error('Error response:', error.response.data);
                if (error.response.data?.error) {
                    errorMsg = error.response.data.error;
                } else if (error.response.data?.message) {
                    errorMsg = error.response.data.message;
                } else if (typeof error.response.data === 'string') {
                    errorMsg = error.response.data;
                }
            } else if (error.message) {
                errorMsg = error.message;
            }

            setLocalError(`❌ ${errorMsg}`);
            if (onError) onError(errorMsg);
            showSnackbar(errorMsg, 'error');
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 KB';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const getFilterStyle = () => {
        let filter = '';
        switch (metadata.filter) {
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
        filter += `brightness(${metadata.brightness}%) `;
        filter += `contrast(${metadata.contrast}%) `;
        filter += `saturate(${metadata.saturation}%) `;
        return filter;
    };

    const getFlipStyle = () => {
        switch (metadata.flip) {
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

    if (!image) {
        return (
            <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="#ba68c8">Select an image to edit</Typography>
            </Box>
        );
    }

    return (
        <Box>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} sx={{ borderRadius: 2 }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>

            {localError && (
                <Alert severity="error" sx={{
                    mb: 2,
                    borderRadius: 2,
                    bgcolor: '#fff0f5',
                    border: '1px solid #ff69b4',
                    color: '#c2185b'
                }}>
                    {localError}
                </Alert>
            )}

            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <Paper elevation={0} sx={{
                        p: 2,
                        mb: 2,
                        borderRadius: 2,
                        bgcolor: '#fff5fa',
                        border: '1px solid #ffc1e3'
                    }}>
                        <Card sx={{
                            borderRadius: 2,
                            overflow: 'hidden',
                            mb: 2,
                            border: '1px solid #ffb3e6',
                            position: 'relative',
                            minHeight: '450px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: '#fdf2ff',
                            cursor: isDragging ? 'grabbing' : 'default'
                        }}>
                            <Box
                                ref={previewRef}
                                sx={{
                                    position: 'relative',
                                    display: 'inline-block',
                                    minHeight: '400px',
                                    minWidth: '400px'
                                }}
                            >
                                <Box
                                    sx={{
                                        position: 'relative',
                                        display: 'inline-block',
                                        transform: `translate(${metadata.imageX || 0}px, ${metadata.imageY || 0}px)`,
                                        transition: isDragging ? 'none' : 'transform 0.3s',
                                        filter: getFilterStyle(),
                                        zIndex: 1
                                    }}
                                >
                                    <CardMedia
                                        component="img"
                                        image={processedImageUrl || image.fileUrl}
                                        alt={image.originalFilename}
                                        sx={{
                                            maxHeight: 350,
                                            maxWidth: '100%',
                                            objectFit: 'contain',
                                            transform: getFlipStyle(),
                                        }}
                                        onError={(e) => {
                                            console.error('Image load error:', e);
                                            e.target.src = image.fileUrl;
                                        }}
                                    />
                                </Box>

                                {localTexts.map((text) => {
                                    const isSelected = localSelectedTextId === text.id;
                                    const isTextBgTransparent = text.backgroundColor === 'transparent' ||
                                        text.backgroundColor === '#ffffff' || !text.backgroundColor;

                                    return (
                                        <Box
                                            key={text.id}
                                            onMouseDown={(e) => handleTextMouseDown(e, text.id)}
                                            onDoubleClick={(e) => handleDoubleClickText(e, text.id)}
                                            sx={{
                                                position: 'absolute',
                                                left: `${Math.max(0, text.positionX)}px`,
                                                top: `${Math.max(0, text.positionY)}px`,
                                                color: text.color,
                                                fontSize: `${text.fontSize}px`,
                                                fontFamily: text.fontFamily,
                                                transform: `rotate(${text.rotation}deg)`,
                                                backgroundColor: isTextBgTransparent ? 'transparent' : text.backgroundColor,
                                                padding: isTextBgTransparent ? '0' : '4px 8px',
                                                borderRadius: isTextBgTransparent ? '0' : '4px',
                                                whiteSpace: 'nowrap',
                                                zIndex: isSelected ? 20 : 10,
                                                fontWeight: 'bold',
                                                transformOrigin: 'top left',
                                                cursor: isDragging && isSelected ? 'grabbing' : 'grab',
                                                border: isSelected ? '2px solid #FF69B4' : '2px solid transparent',
                                                userSelect: 'none',
                                                transition: isDragging ? 'none' : 'all 0.2s ease',
                                            }}
                                        >
                                            {text.content}
                                        </Box>
                                    );
                                })}
                            </Box>

                            {localTexts.length > 0 && !isDragging && (
                                <Box sx={{
                                    position: 'absolute',
                                    top: '10px',
                                    left: '10px',
                                    bgcolor: 'rgba(255, 105, 180, 0.9)',
                                    color: 'white',
                                    padding: '6px 12px',
                                    borderRadius: '20px',
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                    zIndex: 20,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}>
                                    <DragIndicatorIcon sx={{ fontSize: '14px' }} />
                                    Drag text to move • Double-click to edit
                                </Box>
                            )}
                        </Card>

                        <Box>
                            <Typography variant="subtitle1" gutterBottom sx={{
                                fontWeight: 'bold',
                                color: '#7b1fa2'
                            }}>
                                {image.originalFilename}
                            </Typography>

                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                                <Chip
                                    label={image.fileType?.split('/')[1]?.toUpperCase() || 'IMAGE'}
                                    size="small"
                                    sx={{ bgcolor: '#FF69B4', color: 'white', fontWeight: 'bold' }}
                                />
                                <Chip
                                    label={formatFileSize(image.fileSize)}
                                    size="small"
                                    variant="outlined"
                                    sx={{ borderColor: '#DA70D6', color: '#8e24aa' }}
                                />
                                <Chip
                                    label={`ID: ${image.id}`}
                                    size="small"
                                    variant="outlined"
                                    sx={{ borderColor: '#BA68C8', color: '#7b1fa2' }}
                                />
                                {editing && (
                                    <Chip
                                        label="Live Preview"
                                        size="small"
                                        sx={{ bgcolor: '#f8e3ff', color: '#7b1fa2', border: '1px solid #da70d6' }}
                                    />
                                )}
                                {savedEditedLogoId && (
                                    <Chip
                                        label="Edited Version"
                                        size="small"
                                        sx={{ bgcolor: '#4CAF50', color: 'white', fontWeight: 'bold' }}
                                    />
                                )}
                            </Box>

                            <Typography variant="body2" sx={{ color: '#ba68c8', mb: 1 }}>
                                📅 Created: {formatDate(image.createdAt)}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#ba68c8' }}>
                                🔄 Updated: {formatDate(image.updatedAt)}
                            </Typography>
                        </Box>
                    </Paper>

                    {showImageProperties && (
                        <Paper elevation={0} sx={{
                            p: 3,
                            borderRadius: 2,
                            bgcolor: '#fff5fa',
                            border: '1px solid #ffc1e3'
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="subtitle1" sx={{
                                    fontWeight: 'bold',
                                    color: '#FF69B4',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}>
                                    <DragIndicatorIcon sx={{ mr: 1, fontSize: 20 }} />
                                    Image Properties
                                </Typography>

                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                    <Button
                                        variant="contained"
                                        size="small"
                                        startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                                        onClick={handleSave}
                                        disabled={!editing || saving}
                                        sx={{
                                            borderRadius: 2,
                                            py: 0.75,
                                            px: 2,
                                            bgcolor: '#FF69B4',
                                            '&:hover': { bgcolor: '#E55AA0' },
                                            textTransform: 'uppercase',
                                            fontWeight: 'bold',
                                            fontSize: '0.7rem',
                                            minWidth: '110px'
                                        }}
                                    >
                                        {saving ? 'SAVING...' : 'SAVE CHANGES'}
                                    </Button>

                                    <Tooltip title="Reset to original values">
                                        <IconButton
                                            onClick={handleReset}
                                            disabled={!editing}
                                            size="small"
                                            sx={{
                                                color: editing ? '#DA70D6' : '#9CA3AF',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(218, 112, 214, 0.1)',
                                                }
                                            }}
                                        >
                                            <RefreshIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </Box>

                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Image Position X: {metadata.imageX || 0}px
                                    </InputLabel>
                                    <Slider
                                        value={metadata.imageX || 0}
                                        onChange={handleSliderChange('imageX')}
                                        min={-200}
                                        max={200}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#FF69B4' }}
                                    />
                                </Grid>

                                <Grid item xs={6}>
                                    <InputLabel sx={{ fontSize: '0.75rem', mb: 0.5, color: '#7b1fa2' }}>
                                        Image Position Y: {metadata.imageY || 0}px
                                    </InputLabel>
                                    <Slider
                                        value={metadata.imageY || 0}
                                        onChange={handleSliderChange('imageY')}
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
                                            name="flip"
                                            value={metadata.flip || 'none'}
                                            onChange={handleInputChange}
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
                                            name="filter"
                                            value={metadata.filter || 'none'}
                                            onChange={handleInputChange}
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
                                        Brightness: {metadata.brightness || 100}%
                                    </InputLabel>
                                    <Slider
                                        value={metadata.brightness || 100}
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
                                        Contrast: {metadata.contrast || 100}%
                                    </InputLabel>
                                    <Slider
                                        value={metadata.contrast || 100}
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
                                        Saturation: {metadata.saturation || 100}%
                                    </InputLabel>
                                    <Slider
                                        value={metadata.saturation || 100}
                                        onChange={handleSliderChange('saturation')}
                                        min={0}
                                        max={200}
                                        valueLabelDisplay="auto"
                                        size="small"
                                        sx={{ color: '#FF69B4' }}
                                    />
                                </Grid>
                            </Grid>
                        </Paper>
                    )}
                </Grid>
            </Grid>
        </Box>
    );
};

export default ImageEditor;
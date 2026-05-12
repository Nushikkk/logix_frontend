import React, { useState, useEffect } from 'react';
import {
    Grid,
    Card,
    CardMedia,
    CardContent,
    CardActions,
    Typography,
    IconButton,
    Box,
    Chip,
    Tooltip,
    TextField,
    InputAdornment,
    Pagination,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Alert,
    Skeleton,
    Button,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import ImageIcon from '@mui/icons-material/Image';
import SortIcon from '@mui/icons-material/Sort';
import DownloadIcon from '@mui/icons-material/Download';
import { deleteImage, getProcessedImageUrl } from '../services/api';

const ImageList = ({ images = [], onEdit, onDelete, onError }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredImages, setFilteredImages] = useState([]);
    const [sortBy, setSortBy] = useState('newest');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const itemsPerPage = 8;

    useEffect(() => {
        console.log('ImageList received images:', images);

        if (images && images.length > 0) {
            setLoading(false);
            let result = [...images];

            if (searchTerm.trim()) {
                result = result.filter(img =>
                    img?.originalFilename?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    img?.metadata?.text?.toLowerCase().includes(searchTerm.toLowerCase())
                );
            }

            result.sort((a, b) => {
                const dateA = a?.createdAt ? new Date(a.createdAt) : new Date(0);
                const dateB = b?.createdAt ? new Date(b.createdAt) : new Date(0);

                switch (sortBy) {
                    case 'newest':
                        return dateB - dateA;
                    case 'oldest':
                        return dateA - dateB;
                    case 'name':
                        return (a?.originalFilename || '').localeCompare(b?.originalFilename || '');
                    case 'size':
                        return (b?.fileSize || 0) - (a?.fileSize || 0);
                    default:
                        return 0;
                }
            });

            setFilteredImages(result);
            setPage(1);
        } else {
            setLoading(false);
            setFilteredImages([]);
        }
    }, [images, searchTerm, sortBy]);

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleDelete = async (id, filename) => {
        if (window.confirm(`Delete "${filename}"?`)) {
            try {
                await deleteImage(id);
                onDelete(id);
            } catch (error) {
                onError(error.response?.data || 'Delete failed');
            }
        }
    };

    const handleDownload = (id) => {
        window.open(getProcessedImageUrl(id), '_blank');
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 KB';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const startIndex = (page - 1) * itemsPerPage;
    const paginatedImages = filteredImages.slice(startIndex, startIndex + itemsPerPage);
    const totalPages = Math.ceil(filteredImages.length / itemsPerPage);

    if (loading) {
        return (
            <Grid container spacing={2}>
                {[...Array(4)].map((_, index) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2, bgcolor: '#f8e3ff' }} />
                        <Skeleton variant="text" sx={{ mt: 1, bgcolor: '#f5f0ff' }} />
                        <Skeleton variant="text" width="60%" sx={{ bgcolor: '#f5f0ff' }} />
                    </Grid>
                ))}
            </Grid>
        );
    }

    if (filteredImages.length === 0 && images.length === 0) {
        return (
            <Box sx={{ textAlign: 'center', py: 8 }}>
                <ImageIcon sx={{ fontSize: 80, color: '#ffc1e3', mb: 2 }} />
                <Typography variant="h6" sx={{ color: '#8e24aa' }} gutterBottom>
                    No images yet
                </Typography>
                <Typography variant="body2" sx={{ color: '#ba68c8' }}>
                    Upload your first image using the form above
                </Typography>
            </Box>
        );
    }

    if (filteredImages.length === 0 && searchTerm) {
        return (
            <Box>
                <Alert severity="info" sx={{
                    mb: 3,
                    bgcolor: '#f8e3ff',
                    border: '1px solid #da70d6',
                    color: '#7b1fa2'
                }}>
                    No images found for "{searchTerm}"
                </Alert>
                <Button
                    variant="outlined"
                    onClick={() => setSearchTerm('')}
                    sx={{
                        borderColor: '#DA70D6',
                        color: '#8e24aa',
                        '&:hover': {
                            borderColor: '#BA68C8',
                            bgcolor: '#f8e3ff'
                        }
                    }}
                >
                    Clear Search
                </Button>
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                <TextField
                    placeholder="Search by name or text..."
                    value={searchTerm}
                    onChange={handleSearch}
                    size="small"
                    sx={{
                        flexGrow: 1,
                        minWidth: 200,
                        '& .MuiOutlinedInput-root': {
                            '& fieldset': {
                                borderColor: '#DA70D6',
                            },
                            '&:hover fieldset': {
                                borderColor: '#BA68C8',
                            },
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: '#ba68c8' }} />
                            </InputAdornment>
                        ),
                    }}
                />

                <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel sx={{ color: '#7b1fa2' }}>
                        <SortIcon sx={{ mr: 0.5, fontSize: 16, color: '#ba68c8' }} /> Sort
                    </InputLabel>
                    <Select
                        value={sortBy}
                        label="Sort"
                        onChange={(e) => setSortBy(e.target.value)}
                        sx={{
                            '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#DA70D6',
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#BA68C8',
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#FF69B4',
                            },
                        }}
                    >
                        <MenuItem value="newest" sx={{ color: '#7b1fa2' }}>🆕 Newest First</MenuItem>
                        <MenuItem value="oldest" sx={{ color: '#7b1fa2' }}>🕰️ Oldest First</MenuItem>
                        <MenuItem value="name" sx={{ color: '#7b1fa2' }}>🔤 Name A-Z</MenuItem>
                        <MenuItem value="size" sx={{ color: '#7b1fa2' }}>📊 Size (Largest)</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            <Typography variant="body2" sx={{
                mb: 2,
                color: '#ba68c8'
            }}>
                Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredImages.length)} of {filteredImages.length} images
            </Typography>

            <Grid container spacing={2}>
                {paginatedImages.map((image) => {
                    if (!image || !image.id) return null;

                    return (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={image.id}>
                            <Card
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    border: '1px solid #f0c8ff',
                                    bgcolor: '#fff5ff',
                                    '&:hover': {
                                        boxShadow: '0 8px 32px rgba(255, 105, 180, 0.2)',
                                        borderColor: '#FF69B4',
                                        transform: 'translateY(-4px)',
                                    },
                                    transition: 'all 0.3s ease',
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                }}
                            >
                                <CardMedia
                                    component="img"
                                    height="160"
                                    image={image?.fileUrl || '/placeholder.jpg'}
                                    alt={image?.originalFilename || 'Image'}
                                    sx={{
                                        objectFit: 'cover',
                                        bgcolor: '#fdf2ff',
                                    }}
                                    onError={(e) => {
                                        e.target.src = '/placeholder.jpg';
                                    }}
                                />
                                <CardContent sx={{
                                    flexGrow: 1,
                                    p: 2,
                                    bgcolor: '#fff5fa'
                                }}>
                                    <Tooltip title={image?.originalFilename || 'No filename'} arrow>
                                        <Typography
                                            variant="subtitle2"
                                            noWrap
                                            gutterBottom
                                            sx={{
                                                fontWeight: 'medium',
                                                color: '#7b1fa2'
                                            }}
                                        >
                                            📄 {image?.originalFilename || 'Untitled'}
                                        </Typography>
                                    </Tooltip>

                                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                                        <Chip
                                            label={image?.fileType?.split('/')[1]?.toUpperCase() || 'IMG'}
                                            size="small"
                                            sx={{
                                                bgcolor: '#FF69B4',
                                                color: 'white',
                                                fontWeight: 'bold'
                                            }}
                                        />
                                        <Chip
                                            label={formatFileSize(image?.fileSize)}
                                            size="small"
                                            variant="outlined"
                                            sx={{
                                                borderColor: '#DA70D6',
                                                color: '#8e24aa'
                                            }}
                                        />
                                        {image?.metadata?.text && (
                                            <Chip
                                                label="📝 Text"
                                                size="small"
                                                sx={{
                                                    bgcolor: '#f8e3ff',
                                                    color: '#7b1fa2',
                                                    border: '1px solid #da70d6'
                                                }}
                                            />
                                        )}
                                    </Box>

                                    {image?.metadata?.text && (
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                fontSize: '0.875rem',
                                                fontStyle: 'italic',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                color: '#ba68c8'
                                            }}
                                        >
                                            "{image.metadata.text}"
                                        </Typography>
                                    )}

                                    <Typography variant="caption" sx={{
                                        color: '#ba68c8',
                                        display: 'block',
                                        mt: 1
                                    }}>
                                        📅 {formatDate(image?.createdAt)}
                                    </Typography>
                                </CardContent>

                                <CardActions sx={{
                                    p: 1,
                                    justifyContent: 'space-between',
                                    bgcolor: '#fdf2ff'
                                }}>
                                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                                        <Tooltip title="Edit image" arrow>
                                            <IconButton
                                                size="small"
                                                sx={{
                                                    color: '#FF69B4',
                                                    '&:hover': {
                                                        bgcolor: '#fff0f5'
                                                    }
                                                }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (onEdit && image) onEdit(image);
                                                }}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>

                                        <Tooltip title="Download processed image" arrow>
                                            <IconButton
                                                size="small"
                                                sx={{
                                                    color: '#2196F3',
                                                    '&:hover': {
                                                        bgcolor: '#e3f2fd'
                                                    }
                                                }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (image?.id) handleDownload(image.id);
                                                }}
                                            >
                                                <DownloadIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>

                                    <Tooltip title="Delete image" arrow>
                                        <IconButton
                                            size="small"
                                            sx={{
                                                color: '#ff4081',
                                                '&:hover': {
                                                    bgcolor: '#fff0f5'
                                                }
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (image?.id && image?.originalFilename) {
                                                    handleDelete(image.id, image.originalFilename);
                                                }
                                            }}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </CardActions>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>

            {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <Pagination
                        count={totalPages}
                        page={page}
                        onChange={(e, value) => setPage(value)}
                        sx={{
                            '& .MuiPaginationItem-root': {
                                borderRadius: 1,
                                color: '#7b1fa2',
                                '&.Mui-selected': {
                                    bgcolor: '#FF69B4',
                                    color: 'white',
                                    '&:hover': {
                                        bgcolor: '#E55AA0'
                                    }
                                },
                                '&:hover': {
                                    bgcolor: '#f8e3ff'
                                }
                            }
                        }}
                    />
                </Box>
            )}
        </Box>
    );
};

export default ImageList;
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

api.interceptors.request.use(
    config => {
        console.log(`📤 ${config.method.toUpperCase()} ${config.url}`);
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        console.error('📛 Request error:', error);
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    response => {
        console.log(`📥 Response ${response.status} from ${response.config.url}`);
        return response;
    },
    error => {
        if (error.code === 'ECONNABORTED') {
            console.error('⏰ Request timeout');
            throw new Error('Request timeout. Please check if backend is running.');
        } else if (error.response) {
            console.error(`❌ Server error ${error.response.status}:`, error.response.data);

            if (error.response.status === 401) {
                console.log('Token expired or invalid. Redirecting to login...');
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/';
            }
        } else if (error.request) {
            console.error('🔌 No response from server');
            throw new Error('Cannot connect to server. Please check if backend is running on port 8081.');
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    signUp: async (userData) => {
        try {
            const signupData = {
                userName: userData.userName.trim(),
                email: userData.email.trim().toLowerCase(),
                password: userData.password,
                repeatPassword: userData.repeatPassword
            };
            const response = await api.post('/api/public/user/signUp', signupData);
            if (response.data?.success) {
                localStorage.setItem('verificationEmail', signupData.email);
            }
            return response;
        } catch (error) {
            console.error('Signup API error:', error);
            throw error;
        }
    },

    login: async (credentials) => {
        try {
            const response = await api.post('/account/auth', credentials);
            if (response.data && response.data.token) {
                localStorage.setItem('token', response.data.token);
                const userInfo = {
                    email: credentials.email,
                    userName: response.data.userName || credentials.email.split('@')[0],
                    token: response.data.token
                };
                localStorage.setItem('user', JSON.stringify(userInfo));
            }
            return response;
        } catch (error) {
            console.error('Login API error:', error);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            throw error;
        }
    },

    verifyEmail: async (email, pin) => {
        try {
            const verifyData = { email, pin: pin.toString() };
            const response = await api.put('/api/public/user/verify', verifyData);
            localStorage.removeItem('verificationEmail');
            return response;
        } catch (error) {
            console.error('Verify email API error:', error);
            throw error;
        }
    },

    forgotPassword: async (email) => {
        try {
            const response = await api.post('/api/public/user/forgotPassword', { email });
            return response;
        } catch (error) {
            console.error('Forgot password API error:', error);
            throw error;
        }
    },

    logout: async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                await api.get('/account/profile/logout');
            } catch (error) {
                console.warn('Logout API error:', error);
            }
        }
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('verificationEmail');
        localStorage.removeItem('rememberEmail');
    },

    getProfile: async () => {
        try {
            const response = await api.get('/account/profile');
            return response;
        } catch (error) {
            console.error('Get profile API error:', error);
            throw error;
        }
    },

    resendVerification: async (email) => {
        try {
            const response = await api.post('/api/public/user/resendVerification', { email });
            return response;
        } catch (error) {
            console.error('Resend verification API error:', error);
            throw error;
        }
    },

    updateProfile: async (profileData) => {
        try {
            const response = await api.put('/account/profile', profileData);
            return response;
        } catch (error) {
            console.error('Update profile API error:', error);
            throw error;
        }
    }
};

export const imageAPI = {
    getImages: async (params = {}) => {
        try {
            const response = await api.get('/api/images', { params });
            return response.data;
        } catch (error) {
            console.error('Get images error:', error);
            if (error.response?.status === 404 || error.response?.status === 401) {
                return [];
            }
            throw error;
        }
    },

    uploadImage: async (file, metadata = {}) => {
        try {
            const formData = new FormData();
            formData.append('file', file);
            if (metadata && Object.keys(metadata).length > 0) {
                formData.append('metadata', JSON.stringify(metadata));
            }
            const response = await api.post('/api/images/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    console.log(`Upload progress: ${percentCompleted}%`);
                }
            });
            return response.data;
        } catch (error) {
            console.error('Upload image error:', error);
            throw error;
        }
    },

    getImage: async (id) => {
        try {
            const response = await api.get(`/api/images/${id}`);
            return response.data;
        } catch (error) {
            console.error('Get image error:', error);
            throw error;
        }
    },

    updateMetadata: async (id, metadata) => {
        try {
            const response = await api.put(`/api/images/${id}/metadata`, metadata);
            return response.data;
        } catch (error) {
            console.error('Update metadata error:', error);
            throw error;
        }
    },

    deleteImage: async (id) => {
        try {
            const response = await api.delete(`/api/images/${id}`);
            return response.data;
        } catch (error) {
            console.error('Delete image error:', error);
            throw error;
        }
    },

    getProcessedImageUrl: (id) => {
        return `${API_BASE_URL}/api/images/${id}/processed`;
    },

    getProcessedImageWithEditsUrl: (imageId, editedLogoId) => {
        return `${API_BASE_URL}/api/images/${imageId}/processed-with-edits?editedLogoId=${editedLogoId}`;
    },

    getThumbnailUrl: (id) => {
        return `${API_BASE_URL}/api/images/${id}/thumbnail`;
    },

    searchImages: async (query, filters = {}) => {
        try {
            const response = await api.post('/api/images/search', { query, ...filters });
            return response.data;
        } catch (error) {
            console.error('Search images error:', error);
            throw error;
        }
    },

    batchDeleteImages: async (ids) => {
        try {
            const response = await api.post('/api/images/batch-delete', { ids });
            return response.data;
        } catch (error) {
            console.error('Batch delete images error:', error);
            throw error;
        }
    },

    getImageStats: async () => {
        try {
            const response = await api.get('/api/images/stats');
            return response.data;
        } catch (error) {
            console.error('Get image stats error:', error);
            throw error;
        }
    },

    downloadImage: async (id) => {
        try {
            const response = await api.get(`/api/images/${id}/download`, {
                responseType: 'blob'
            });
            return response;
        } catch (error) {
            console.error('Download image error:', error);
            throw error;
        }
    }
};

export const editedLogoAPI = {
    saveEditedLogo: async (editedLogoData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await api.post('/api/public/edited-logos/save', editedLogoData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Save edited logo error:', error);
            throw error;
        }
    },

    getUserEditedLogos: async (userId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await api.get(`/api/public/edited-logos/user/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Get user edited logos error:', error);
            throw error;
        }
    },

    getEditedLogoById: async (id) => {
        try {
            const token = localStorage.getItem('token');
            const response = await api.get(`/api/public/edited-logos/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Get edited logo error:', error);
            throw error;
        }
    },

    updateEditedLogo: async (id, data) => {
        try {
            const token = localStorage.getItem('token');
            const response = await api.put(`/api/public/edited-logos/${id}`, data, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Update edited logo error:', error);
            throw error;
        }
    },

    deleteEditedLogo: async (id) => {
        try {
            const token = localStorage.getItem('token');
            const response = await api.delete(`/api/public/edited-logos/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Delete edited logo error:', error);
            throw error;
        }
    }
};

// Utility functions
export const formatErrorMessage = (error) => {
    if (!error) return 'An unknown error occurred';

    // If error has response from server
    if (error.response?.data) {
        const data = error.response.data;

        // Handle string response
        if (typeof data === 'string') return data;

        // Handle message field
        if (data.message) return data.message;

        // Handle error field
        if (data.error) return data.error;

        // Handle validation errors array
        if (data.errors && Array.isArray(data.errors)) {
            return data.errors.join(', ');
        }

        // Handle specific field errors
        if (data.field === 'userName') {
            return 'This username is already taken. Please use a different username.';
        }
        if (data.field === 'email') {
            return 'This email is already registered. Please use a different email.';
        }
    }

    // Handle different status codes
    if (error.response?.status === 409) {
        return error.response?.data?.message || 'User with this email or username already exists.';
    }

    if (error.response?.status === 400) {
        return error.response?.data?.message || 'Invalid input data. Please check your information.';
    }

    if (error.response?.status === 500) {
        return 'Server error. Please try again later.';
    }

    // Return error message or default
    return error.message || 'An error occurred';
};

export const isAuthenticated = () => {
    const token = localStorage.getItem('token');
    return !!token;
};

export const getCurrentUser = () => {
    try {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        return null;
    }
};

export const setCurrentUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
};

export const clearAuthData = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('verificationEmail');
    localStorage.removeItem('rememberEmail');
};

export const checkBackendHealth = async () => {
    try {
        const response = await api.get('/health');
        return response.status === 200;
    } catch (error) {
        console.error('Backend health check failed:', error);
        return false;
    }
};

export const testAPIConnection = async () => {
    try {
        const response = await api.get('/api/test');
        return {
            success: true,
            data: response.data,
            status: response.status
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            status: error.response?.status
        };
    }
};

export const decodeJWT = (token) => {
    try {
        if (!token) return null;
        const parts = token.split('.');
        if (parts.length !== 3) return null;
        const payload = parts[1];
        const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const decodedPayload = atob(base64);
        return JSON.parse(decodedPayload);
    } catch (error) {
        console.error('Error decoding JWT:', error);
        return null;
    }
};

export const isTokenExpired = (token) => {
    const payload = decodeJWT(token);
    if (!payload || !payload.exp) return true;
    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
};

export const getRolesFromToken = (token) => {
    const payload = decodeJWT(token);
    return payload?.roles || [];
};

export const hasRole = (token, role) => {
    const roles = getRolesFromToken(token);
    return roles.includes(role);
};

export const isAdmin = (token) => {
    return hasRole(token, 'ADMIN');
};

export const isUser = (token) => {
    return hasRole(token, 'USER');
};

export const getEmailFromToken = (token) => {
    const payload = decodeJWT(token);
    return payload?.sub || payload?.email || null;
};

export const getUsernameFromToken = (token) => {
    const payload = decodeJWT(token);
    return payload?.username || payload?.userName || null;
};

export const getTokenExpiration = (token) => {
    const payload = decodeJWT(token);
    return payload?.exp || null;
};

export const isValidToken = (token) => {
    if (!token) return false;
    return !isTokenExpired(token);
};

// Export all APIs
export const login = authAPI.login;
export const logout = authAPI.logout;
export const signUp = authAPI.signUp;
export const verifyEmail = authAPI.verifyEmail;
export const forgotPassword = authAPI.forgotPassword;
export const resendVerification = authAPI.resendVerification;
export const getProfile = authAPI.getProfile;
export const updateProfile = authAPI.updateProfile;

export const getImages = imageAPI.getImages;
export const uploadImage = imageAPI.uploadImage;
export const getImage = imageAPI.getImage;
export const updateMetadata = imageAPI.updateMetadata;
export const deleteImage = imageAPI.deleteImage;
export const getProcessedImageUrl = imageAPI.getProcessedImageUrl;
export const getProcessedImageWithEditsUrl = imageAPI.getProcessedImageWithEditsUrl;
export const getThumbnailUrl = imageAPI.getThumbnailUrl;
export const searchImages = imageAPI.searchImages;
export const batchDeleteImages = imageAPI.batchDeleteImages;
export const getImageStats = imageAPI.getImageStats;
export const downloadImage = imageAPI.downloadImage;

export const saveEditedLogo = editedLogoAPI.saveEditedLogo;
export const getUserEditedLogos = editedLogoAPI.getUserEditedLogos;
export const getEditedLogoById = editedLogoAPI.getEditedLogoById;
export const updateEditedLogo = editedLogoAPI.updateEditedLogo;
export const deleteEditedLogo = editedLogoAPI.deleteEditedLogo;

export default {
    api,
    authAPI,
    imageAPI,
    editedLogoAPI,
    login,
    logout,
    signUp,
    verifyEmail,
    forgotPassword,
    resendVerification,
    getProfile,
    updateProfile,
    getImages,
    uploadImage,
    getImage,
    updateMetadata,
    deleteImage,
    getProcessedImageUrl,
    getProcessedImageWithEditsUrl,
    getThumbnailUrl,
    searchImages,
    batchDeleteImages,
    getImageStats,
    downloadImage,
    saveEditedLogo,
    getUserEditedLogos,
    getEditedLogoById,
    updateEditedLogo,
    deleteEditedLogo,
    isAuthenticated,
    getCurrentUser,
    setCurrentUser,
    clearAuthData,
    checkBackendHealth,
    testAPIConnection,
    formatErrorMessage,
    decodeJWT,
    isTokenExpired,
    getRolesFromToken,
    hasRole,
    isAdmin,
    isUser,
    getEmailFromToken,
    getUsernameFromToken,
    getTokenExpiration,
    isValidToken
};
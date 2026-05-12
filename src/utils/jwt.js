/**
 * JWT Utility Functions
 * For client-side token decoding (not verification)
 */

/**
 * Decode JWT token without verification
 * Only for client-side display purposes
 */
export const decodeJWT = (token) => {
    try {
        if (!token) return null;
        
        const parts = token.split('.');
        if (parts.length !== 3) {
            console.error('Invalid token format');
            return null;
        }

        const payload = parts[1];
        
        const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const decodedPayload = decodeBase64(base64);
        
        return JSON.parse(decodedPayload);
    } catch (error) {
        console.error('Error decoding JWT:', error);
        return null;
    }
};


const decodeBase64 = (base64) => {
    try {

        return atob(base64);
    } catch (e) {
 
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return new TextDecoder().decode(bytes);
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

export default {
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
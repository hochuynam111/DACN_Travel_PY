import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true); 

    useEffect(() => {
        // ✅ Bắt đầu loading
        setLoading(true);
        
        // Check if user is logged in on mount
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        
        if (storedUser && token) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                setIsAuthenticated(true);
                console.log('[AuthContext] User restored from localStorage:', parsedUser);
            } catch (error) {
                console.error('[AuthContext] Error parsing stored user:', error);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
            }
        }
        
        // ✅ Kết thúc loading
        setLoading(false);
    }, []);

    const getToken = () => {
        return localStorage.getItem('token') || sessionStorage.getItem('token');
    };

    const login = (userData, token, rememberMe = true) => {
        setUser({
            id: userData.id,
            username: userData.username,
            email: userData.email,
            fullName: userData.fullName || userData.full_name,
            phone: userData.phone,
            role: userData.role,
            avatar: userData.avatar 
        });
        setIsAuthenticated(true);
        
        localStorage.setItem('user', JSON.stringify(userData)); 
        
        if (rememberMe) {
            localStorage.setItem('token', token);
        } else {
            sessionStorage.setItem('token', token);
        }

        console.log('[AuthContext] User logged in:', userData);
    };

    const logout = () => {
        setUser(null);
        setIsAuthenticated(false);
        
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('token');
        
        console.log('[AuthContext] User logged out');
    };

    const updateUserAvatar = (avatarUrl) => {
        if (user) {
            const updatedUser = { ...user, avatar: avatarUrl };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
        }
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            isAuthenticated, 
            loading, // ✅ EXPORT LOADING
            login, 
            logout,
            getToken,
            updateUserAvatar,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
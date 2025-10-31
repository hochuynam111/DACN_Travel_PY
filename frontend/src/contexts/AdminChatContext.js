import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const AdminChatContext = createContext();

export const useAdminChat = () => {
    const context = useContext(AdminChatContext);
    if (!context) {
        throw new Error('useAdminChat must be used within AdminChatProvider');
    }
    return context;
};

export const AdminChatProvider = ({ children }) => {
    const { user, isAuthenticated, getToken } = useAuth();
    const [socket, setSocket] = useState(null);
    const [userList, setUserList] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const [loading, setLoading] = useState(false);
    // ✅ THÊM: State lưu trạng thái online
    const [onlineUsers, setOnlineUsers] = useState(new Map());

    const selectedUserRef = useRef(selectedUser);
    const socketRef = useRef(null);
    const fetchUsersCalledRef = useRef(false);
    
    const adminId = user?.id;

    useEffect(() => {
        selectedUserRef.current = selectedUser;
    }, [selectedUser]);

    useEffect(() => {
        socketRef.current = socket;
    }, [socket]);

    useEffect(() => {
        const token = getToken();
        
        if (!isAuthenticated || !token || !adminId || user?.role !== 'admin') {
            return;
        }

        console.log('[AdminChat] Initializing socket connection for admin:', adminId);
        
        const newSocket = io('http://localhost:5000', {
            transports: ['websocket'],
            auth: { token }
        });

        const handleConnect = () => {
            console.log('[AdminChat] Socket connected');
            setIsConnected(true);
            newSocket.emit('join', `user_${adminId}`);
            newSocket.emit('get_online_users');
        };

        const handleDisconnect = () => {
            console.log('[AdminChat] Socket disconnected');
            setIsConnected(false);
        };

        const handleConversationHistory = (conversation) => {
            if (Array.isArray(conversation)) {
                setMessages(conversation);
            } else {
                setMessages([]);
            }
            setLoading(false);
        };

        const handleNewMessage = (messageData) => {
            const currentUser = selectedUserRef.current;
            
            if (currentUser) {
                const currentUserId = currentUser.id || currentUser;
                const { senderId, receiverId } = messageData;
                
                if ((Number(senderId) === Number(currentUserId) && Number(receiverId) === adminId) || 
                    (Number(senderId) === adminId && Number(receiverId) === Number(currentUserId))) {
                    setMessages(prev => [...prev, messageData]);
                }
            }
        };

        // ✅ THÊM: Xử lý thay đổi trạng thái user
        const handleUserStatusChanged = ({ userId, status, lastSeen }) => {
            console.log(`[AdminChat] User ${userId} status: ${status}`);
            
            setOnlineUsers(prev => {
                const newMap = new Map(prev);
                if (status === 'online') {
                    newMap.set(userId, { status: 'online', lastSeen: new Date(lastSeen) });
                } else {
                    newMap.set(userId, { status: 'offline', lastSeen: new Date(lastSeen) });
                }
                return newMap;
            });

            // Cập nhật userList
            setUserList(prevList => prevList.map(u => 
                u.id === userId 
                    ? { ...u, isOnline: status === 'online', lastSeen: new Date(lastSeen) }
                    : u
            ));

            // Cập nhật selectedUser nếu đang chat với user này
            setSelectedUser(prev => 
                prev && prev.id === userId 
                    ? { ...prev, isOnline: status === 'online', lastSeen: new Date(lastSeen) }
                    : prev
            );
        };

        // ✅ THÊM: Nhận danh sách user online
        const handleOnlineUsersList = (onlineUsersList) => {
            const newMap = new Map();
            onlineUsersList.forEach(({ userId, lastSeen }) => {
                newMap.set(userId, { status: 'online', lastSeen: new Date(lastSeen) });
            });
            setOnlineUsers(newMap);
        };

        newSocket.on('connect', handleConnect);
        newSocket.on('disconnect', handleDisconnect);
        newSocket.on('conversation_history_chatadmin', handleConversationHistory);
        newSocket.on('private_message', handleNewMessage);
        newSocket.on('user_status_changed', handleUserStatusChanged);
        newSocket.on('online_users_list', handleOnlineUsersList);

        setSocket(newSocket);

        return () => {
            newSocket.off('connect', handleConnect);
            newSocket.off('disconnect', handleDisconnect);
            newSocket.off('conversation_history_chatadmin', handleConversationHistory);
            newSocket.off('private_message', handleNewMessage);
            newSocket.off('user_status_changed', handleUserStatusChanged);
            newSocket.off('online_users_list', handleOnlineUsersList);
            newSocket.close();
            setSocket(null);
            setIsConnected(false);
        };
    }, [isAuthenticated, adminId, user?.role, getToken]);

    const fetchUsers = async () => {
        const token = getToken();
        
        if (!token || !isAuthenticated) {
            return;
        }

        if (fetchUsersCalledRef.current) {
            return;
        }

        try {
            fetchUsersCalledRef.current = true;
            setLoading(true);
            
            const response = await fetch('http://localhost:5000/api/chatwithadmin/users', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success && Array.isArray(data.users)) {
                // ✅ Cập nhật trạng thái online cho users
                const usersWithStatus = data.users.map(u => {
                    const userStatus = onlineUsers.get(u.id);
                    return {
                        ...u,
                        isOnline: userStatus?.status === 'online',
                        lastSeen: userStatus?.lastSeen || u.lastSeen
                    };
                });
                setUserList(usersWithStatus);
            } else {
                setUserList([]);
            }
        } catch (error) {
            console.error('[AdminChat] Error fetching users:', error);
            setUserList([]);
        } finally {
            setLoading(false);
            fetchUsersCalledRef.current = false;
        }
    };

    const getConversation = async (user) => {
        const token = getToken();
        
        if (!token || !user || !adminId) {
            return;
        }
        
        try {
            setLoading(true);
            setMessages([]);
            
            const userId = user.id || user;
            
            const response = await fetch(
                `http://localhost:5000/api/chatwithadmin/conversation?userId1=${adminId}&userId2=${userId}`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success && Array.isArray(data.conversation)) {
                setMessages(data.conversation);
            } else {
                setMessages([]);
            }
            
        } catch (error) {
            console.error('[AdminChat] Error getting conversation:', error);
            setMessages([]);
        } finally {
            setLoading(false);
        }
    };

    const selectUser = async (user) => {
        console.log('[AdminChat] Selecting user:', user);
        
        // ✅ Cập nhật trạng thái online cho selectedUser
        const userStatus = onlineUsers.get(user.id);
        const userWithStatus = {
            ...user,
            isOnline: userStatus?.status === 'online',
            lastSeen: userStatus?.lastSeen || user.lastSeen
        };
        
        setSelectedUser(userWithStatus);
        setMessages([]);
        
        await getConversation(user);
    };

    const sendMessage = (message, imageUrls = []) => {
        if (!socket || !selectedUser || (!message.trim() && imageUrls.length === 0) || !adminId) {
            return;
        }
        
        const userId = selectedUser.id || selectedUser;
        const messageData = {
            senderId: adminId,
            receiverId: userId,
            message: message.trim(),
            imageUrls: imageUrls
        };
        
        socket.emit('private_message', messageData);
    };

    const value = {
        userList,
        selectedUser,
        messages,
        isConnected,
        loading,
        onlineUsers,
        fetchUsers,
        selectUser,
        sendMessage,
        getConversation
    };

    return (
        <AdminChatContext.Provider value={value}>
            {children}
        </AdminChatContext.Provider>
    );
};

export default AdminChatContext;
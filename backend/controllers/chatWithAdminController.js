const Chat = require('../models/chatWithAdmin');

// Lấy lịch sử chat
exports.getConversation = async (req, res) => {
    try {
        const { userId1, userId2, limit } = req.query;
        const conversation = await Chat.getConversation(userId1, userId2, limit || 50);
        res.json({ success: true, conversation });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi lấy lịch sử chat', error: error.message });
    }
};

// Gửi tin nhắn
exports.sendMessage = async (req, res) => {
    try {
        const { senderId, receiverId, message } = req.body;
        await Chat.saveMessage(senderId, receiverId, message);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi gửi tin nhắn', error: error.message });
    }
};

// ✅ CẬP NHẬT: Lấy danh sách user đã chat với thông tin online/offline
exports.getChatUsers = async (req, res) => {
    try {
        const users = await Chat.getAllChatUsers();
        
        // ✅ THÊM: Lấy thông tin online từ Socket.IO
        const io = req.app.get('io');
        if (io && io.getOnlineUsers) {
            const onlineUserIds = io.getOnlineUsers();
            
            // Thêm trạng thái online vào mỗi user
            const usersWithStatus = users.map(user => ({
                ...user,
                isOnline: onlineUserIds.includes(user.id)
            }));
            
            res.json({ success: true, users: usersWithStatus });
        } else {
            // Fallback nếu không có Socket.IO
            const usersWithStatus = users.map(user => ({
                ...user,
                isOnline: false
            }));
            res.json({ success: true, users: usersWithStatus });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi lấy danh sách user chat', error: error.message });
    }
};

// Lấy ID của admin
exports.getAdminId = async (req, res) => {
    try {
        const adminId = await Chat.getAdminId();
        res.json({ success: true, adminId: adminId });
    } catch (error) {
        res.status(404).json({ success: false, message: 'Không tìm thấy admin', error: error.message });
    }
};

// Tải ảnh lên
exports.uploadImage = (req, res) => {
    if (!req.files || Object.keys(req.files).length === 0) {
        return res.status(400).send('No files were uploaded.');
    }
    
    const imageFile = req.files.image;
    const uploadPath = `uploads/chat_admin_images/${Date.now()}_${imageFile.name}`;
    
    imageFile.mv(uploadPath, (err) => {
        if (err) return res.status(500).send(err);
        res.json({ success: true, url: `/${uploadPath}` });
    });
};
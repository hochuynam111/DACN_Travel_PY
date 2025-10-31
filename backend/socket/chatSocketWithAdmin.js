const Chat = require('../models/chatWithAdmin');

module.exports = (io) => {
  io.on('connection', (socket) => {
    // Tham gia phòng
    socket.on('join', (roomName) => { // Sửa lại để nhận tên phòng trực tiếp
        console.log(`[Socket] User ${socket.id} joined room: ${roomName}`); 
        socket.join(roomName);
    });

    socket.on('private_message', async (data) => {
        const { senderId, receiverId, message, imageUrls } = data;

        // Kiểm tra dữ liệu đầu vào
        if (!senderId || !receiverId) {
            console.error('[Socket] Lỗi: senderId hoặc receiverId bị thiếu.');
            return;
        }

        try {
            console.log(`[Socket] Received message from ${senderId} to ${receiverId}`);
            const messageId = await Chat.saveMessage(senderId, receiverId, message, imageUrls);
            
            const messageData = {
                id: messageId,
                senderId, 
                receiverId, 
                message,
                imageUrls, // Sử dụng imageUrls (số nhiều) cho nhất quán
                is_read: 0,
                time: new Date()
            };

            // Gửi tin nhắn đến phòng của người nhận
            io.to(`user_${receiverId}`).emit('private_message', messageData);
            
            // Nếu người gửi không phải là người nhận (tránh gửi 2 lần cho chính mình)
            if (senderId.toString() !== receiverId.toString()) {
                // Gửi lại tin nhắn cho chính người gửi (để xác nhận và cập nhật UI)
                io.to(`user_${senderId}`).emit('private_message', messageData);
            }
            
            console.log(`[Socket] Message emitted to user_${receiverId} and user_${senderId}`);

        } catch (error) {
            console.error('[Socket] Lỗi khi xử lý private_message:', error);
        }
    });
    // socket.on('private_message', async ({ senderId, receiverId, message, imageUrls }) => {
    //     const messageId = await Chat.saveMessage(senderId, receiverId, message, imageUrls);
        
    //     const messageData = {
    //         id: messageId,
    //         senderId, 
    //         receiverId, 
    //         message,
    //         imageUrls,
    //         is_read: 0,
    //         time: new Date()
    //     };

    //     // ✅ SỬA LẠI DÒNG NÀY
    //     // Gửi tin nhắn đến cả phòng của người nhận VÀ phòng của người gửi
    //     io.to(`user_${receiverId}`).to(`user_${senderId}`).emit('private_message', messageData);
    // });


    // Đánh dấu đã đọc
    socket.on('messages_read', async ({ senderId, receiverId }) => {
        console.log(`[Socket] User ${receiverId} đã đọc tin nhắn từ User ${senderId}`);
        await Chat.markMessagesAsRead(senderId, receiverId);
        // Thông báo cho người gửi rằng tin nhắn đã được đọc
        io.to(`user_${senderId}`).emit('messages_seen_by_user', { readerId: receiverId });
    });

    // Xóa tin nhắn
    socket.on('delete_message', async ({ messageId, userId, receiverId }) => {
        console.log(`[Socket] User ${userId} yêu cầu xóa tin nhắn ID: ${messageId}`);
        const affectedRows = await Chat.deleteMessage(messageId, userId);
        if (affectedRows > 0) {
            // Thông báo cho cả 2 người trong cuộc trò chuyện rằng tin nhắn đã bị xóa
            io.to(`user_${userId}`).to(`user_${receiverId}`).emit('message_deleted', { messageId: messageId });
        }
    });

    // Lấy lịch sử chat
    socket.on('get_conversation_admin', async (payload) => {
        if (!payload || !payload.userId1 || !payload.userId2) return;
        const { userId1, userId2, limit } = payload;
        const conversation = await Chat.getConversation(userId1, userId2, limit);
        socket.emit('conversation_history_chatadmin', conversation);
    });
  });
};
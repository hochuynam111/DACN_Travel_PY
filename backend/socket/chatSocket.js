// const Chat = require('../models/Chat');
// const ChatbotService = require('../utils/chatbotService');
// const jwt = require('jsonwebtoken');
// const jwtConfig = require('../config/jwt');

// const setupChatSocket = (io) => {
//   io.on('connection', (socket) => {
//     console.log('User connected to chat:', socket.id);
    
//     let userId = 0; // Default for anonymous users
    
//     // Authenticate user if token is provided
//     socket.on('authenticate', (token) => {
//       try {
//         if (token) {
//           const decoded = jwt.verify(token, jwtConfig.secret);
//           userId = decoded.id;
//           console.log(`User ${userId} authenticated in chat`);
          
//           // Get conversation history after authentication
//           sendConversationHistory(socket, userId);
//         }
//       } catch (error) {
//         console.error('Socket authentication error:', error);
//       }
//     });
    
//     // Send conversation history when requested
//     socket.on('get_conversation', () => {
//       sendConversationHistory(socket, userId);
//     });

//     // Handle new message - FIX THE BUG HERE
//     socket.on('user_message', async (message) => {
//       try {
//         if (!message || !message.trim()) return;
        
//         console.log(`Received message from user ${userId}: ${message}`);
        
//         // Save user message
//         const userMessageId = await Chat.saveMessage(userId, message, false);
        
//         // Emit the user message back with an ID
//         socket.emit('user_message_sent', {
//           id: userMessageId,
//           sender: 'user',
//           message,
//           time: new Date().toISOString()
//         });
        
//         // Notify client that bot is typing
//         socket.emit('bot_typing');
        
//         try {
//           // Process message and get bot response with a timeout of 5 seconds
//           const botResponse = await Promise.race([
//             ChatbotService.processMessage(userId, message),
//             new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
//           ]);
          
//           // Save and emit bot message
//           const botMessageId = await Chat.saveMessage(userId, botResponse, true);
          
//           socket.emit('bot_message', {
//             id: botMessageId,
//             sender: 'bot',
//             message: botResponse,
//             time: new Date().toISOString()
//           });
//         } catch (error) {
//           console.error('Error processing message:', error);
          
//           // Send fallback response on error - THIS IS IMPORTANT
//           const fallbackMessage = "Xin chào! Tôi là trợ lý du lịch Phú Yên. Tôi có thể giúp bạn tìm hiểu về các địa điểm du lịch như Gành Đá Đĩa, Bãi Xép, Mũi Điện, hoặc tư vấn khi nào nên đi Phú Yên. Bạn cần tư vấn gì về chuyến du lịch Phú Yên?";
//           const botMessageId = await Chat.saveMessage(userId, fallbackMessage, true);
          
//           socket.emit('bot_message', {
//             id: botMessageId,
//             sender: 'bot',
//             message: fallbackMessage,
//             time: new Date().toISOString()
//           });
//         }
//       } catch (error) {
//         console.error('Socket message handling error:', error);
//         // Send error message to client
//         socket.emit('error', {message: 'Đã có lỗi xảy ra, vui lòng thử lại sau'});
//       }
//     });

//     // Handle disconnect
//     socket.on('disconnect', () => {
//       console.log('User disconnected from chat:', socket.id);
//     });
//   });

//   // Helper function to send conversation history
//   async function sendConversationHistory(socket, userId) {
//     try {
//       const conversation = await Chat.getConversationByUserId(userId);
//       socket.emit('conversation_history', conversation || []);
//     } catch (error) {
//       console.error('Error fetching conversation history:', error);
//       // Send empty array on error to prevent frontend issues
//       socket.emit('conversation_history', []);
//       // Notify client about the error
//       socket.emit('error', {
//         message: 'Không thể tải lịch sử trò chuyện. Vui lòng thử lại sau.'
//       });
//     }
//   }
// };

// module.exports = setupChatSocket;

const Chat = require('../models/Chat');
const ChatbotService = require('../utils/chatbotService');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected to chat:', socket.id);
    
    let userId = 0; // Default for anonymous users
    
    // Authenticate user if token is provided
    socket.on('authenticate', (token) => {
      try {
        if (token) {
          const decoded = jwt.verify(token, jwtConfig.secret);
          userId = decoded.id;
          console.log(`User ${userId} authenticated in chat`);
          
          // Get conversation history after authentication
          sendConversationHistory(socket, userId);
        }
      } catch (error) {
        console.error('Socket authentication error:', error);
      }
    });
    
    // Send conversation history when requested
    socket.on('get_conversation', () => {
      sendConversationHistory(socket, userId);
    });

    // Handle new message - FIX THE BUG HERE
    socket.on('user_message', async (message) => {
      try {
        if (!message || !message.trim()) return;
        
        console.log(`Received message from user ${userId}: ${message}`);
        
        // Save user message
        const userMessageId = await Chat.saveMessage(userId, message, false);
        
        // Emit the user message back with an ID
        socket.emit('user_message_sent', {
          id: userMessageId,
          sender: 'user',
          message,
          time: new Date().toISOString()
        });
        
        // Notify client that bot is typing
        socket.emit('bot_typing');
        
        try {
          // Process message and get bot response with a timeout of 5 seconds
          const botResponse = await Promise.race([
            ChatbotService.processMessage(userId, message),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
          ]);
          
          // Save and emit bot message
          const botMessageId = await Chat.saveMessage(userId, botResponse, true);
          
          socket.emit('bot_message', {
            id: botMessageId,
            sender: 'bot',
            message: botResponse,
            time: new Date().toISOString()
          });
        } catch (error) {
          console.error('Error processing message:', error);
          
          // Send fallback response on error - THIS IS IMPORTANT
          const fallbackMessage = "Xin chào! Tôi là trợ lý du lịch Phú Yên. Tôi có thể giúp bạn tìm hiểu về các địa điểm du lịch như Gành Đá Đĩa, Bãi Xép, Mũi Điện, hoặc tư vấn khi nào nên đi Phú Yên. Bạn cần tư vấn gì về chuyến du lịch Phú Yên?";
          const botMessageId = await Chat.saveMessage(userId, fallbackMessage, true);
          
          socket.emit('bot_message', {
            id: botMessageId,
            sender: 'bot',
            message: fallbackMessage,
            time: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error('Socket message handling error:', error);
        // Send error message to client
        socket.emit('error', {message: 'Đã có lỗi xảy ra, vui lòng thử lại sau'});
      }
    });

    // // Gửi thông báo real-time
    // socket.on('send_notification', (data) => {
    //   const { userId, message } = data;
    //   io.to(userId).emit('notification', { message });
    // });
    // SỬA LẠI SỰ KIỆN GỬI THÔNG BÁO
    socket.on('send_notification', (data) => {
        const { userId, message } = data;
        if (userId) {
            // ✅ 1. Dùng đúng tên phòng mà mobile đang tham gia
            const roomName = `user_${userId}`; 
            
            // ✅ 2. Dùng đúng tên sự kiện mà mobile đang lắng nghe
            io.to(roomName).emit('new_notification', { 
                id: Date.now(), 
                message: message,
                created_at: new Date().toISOString()
            });
            console.log(`Notification emitted to room: ${roomName}`);
        }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('User disconnected from chat:', socket.id);
    });
  });

  // Helper function to send conversation history
  async function sendConversationHistory(socket, userId) {
    try {
      const conversation = await Chat.getConversationByUserId(userId);
      socket.emit('conversation_history', conversation || []);
    } catch (error) {
      console.error('Error fetching conversation history:', error);
      // Send empty array on error to prevent frontend issues
      socket.emit('conversation_history', []);
      // Notify client about the error
      socket.emit('error', {
        message: 'Không thể tải lịch sử trò chuyện. Vui lòng thử lại sau.'
      });
    }
  }
};
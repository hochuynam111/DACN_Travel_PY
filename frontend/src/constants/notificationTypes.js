export const NOTIFICATION_TYPES = {
  TOUR_APPROVED: 'tour_approved',
  TOUR_REJECTED: 'tour_rejected',
  NEW_MESSAGE: 'new_message',
  REVIEW_REPLY: 'review_reply',
  NEW_REVIEW: 'new_review', // ✅ THÊM MỚI
  SYSTEM: 'system'
};

/**
 * CẤU HÌNH HIỂN THỊ CHO TỪNG LOẠI NOTIFICATION
 */
export const NOTIFICATION_CONFIG = {
  [NOTIFICATION_TYPES.TOUR_APPROVED]: {
    icon: 'bi-check-circle-fill',
    color: '#28a745',                    // Màu xanh lá (thành công)
    bgColor: '#d4edda',                  // Nền xanh lá
    title: 'Tour được duyệt'
  },
  [NOTIFICATION_TYPES.TOUR_REJECTED]: {
    icon: 'bi-x-circle-fill',
    color: '#dc3545',                    // Màu đỏ (thất bại)
    bgColor: '#f8d7da',                  // Nền đỏ
    title: 'Tour bị từ chối'
  },
  [NOTIFICATION_TYPES.NEW_MESSAGE]: {
    icon: 'bi-chat-dots-fill',
    color: '#007bff',                    // Màu xanh dương (tin nhắn)
    bgColor: '#d1ecf1',                  // Nền xanh dương
    title: 'Tin nhắn mới'
  },
  [NOTIFICATION_TYPES.REVIEW_REPLY]: {
    icon: 'bi-reply-fill',
    color: '#17a2b8',                    // Màu xanh dương nhạt
    bgColor: '#d1ecf1',                  // Nền xanh dương
    title: 'Phản hồi đánh giá'
  },
  // ✅ THÊM CONFIG CHO NEW_REVIEW
  [NOTIFICATION_TYPES.NEW_REVIEW]: {
    icon: 'bi-star-fill',
    color: '#ffc107',                    // Màu vàng
    bgColor: '#fff3cd',                  // Nền vàng
    title: 'Đánh giá mới'
  },
  [NOTIFICATION_TYPES.SYSTEM]: {
    icon: 'bi-info-circle-fill',
    color: '#6c757d',                    // Màu xám (hệ thống)
    bgColor: '#e2e3e5',                  // Nền xám
    title: 'Thông báo hệ thống'
  }
};
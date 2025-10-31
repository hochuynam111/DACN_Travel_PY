import React, { useState, useRef, useEffect } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { NOTIFICATION_CONFIG } from '../../constants/notificationTypes';
import '../../styles/Notification/NotificationDropdown.css';

const NotificationDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useNotification();

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ✅ XỬ LÝ CLICK NOTIFICATION - NAVIGATE ĐẾN ĐÚNG TRANG
  const handleNotificationClick = (notification) => {
    console.log('[NotificationDropdown] Clicked notification:', notification);
    
    // 1. Đánh dấu đã đọc
    if (!notification.is_read) {
      markAsRead(notification.id);
    }
    
    // 2. Navigate đến trang tương ứng
    if (notification.action_url) {
      console.log('[NotificationDropdown] Navigating to:', notification.action_url);
      
      // ✅ Kiểm tra xem action_url có hợp lệ không
      if (notification.action_url.startsWith('/')) {
        navigate(notification.action_url);
        setIsOpen(false); // Đóng dropdown sau khi navigate
      } else {
        console.error('[NotificationDropdown] Invalid action_url:', notification.action_url);
      }
    } else {
      console.warn('[NotificationDropdown] Notification has no action_url:', notification);
      
      // ✅ FALLBACK: Nếu không có action_url, navigate dựa trên type
      const fallbackRoutes = {
        'tour_approved': `/itinerary/${notification.related_id}`,
        'tour_rejected': '/user/my-tours',
        'new_message': '/chat-with-admin',
        'review_reply': `/itinerary/${notification.related_id}`,
        'system': '/'
      };
      
      const fallbackRoute = fallbackRoutes[notification.type];
      if (fallbackRoute) {
        console.log('[NotificationDropdown] Using fallback route:', fallbackRoute);
        navigate(fallbackRoute);
        setIsOpen(false);
      }
    }
  };

  // ✅ LẤY CONFIG THEO TYPE
  const getNotificationConfig = (type) => {
    return NOTIFICATION_CONFIG[type] || NOTIFICATION_CONFIG.system;
  };

  // Format thời gian
  const formatTime = (dateString) => {
    try {
      return formatDistanceToNow(new Date(dateString), { 
        addSuffix: true,
        locale: vi 
      });
    } catch (error) {
      return '';
    }
  };

  return (
    <div className="notification-dropdown" ref={dropdownRef}>
      {/* Bell Icon */}
      <button 
        className="notification-bell" 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Thông báo"
      >
        <i className="bi bi-bell-fill"></i>
        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="notification-menu">
          {/* Header */}
          <div className="notification-header">
            <h3>Thông báo</h3>
            {unreadCount > 0 && (
              <button 
                className="mark-all-read-btn"
                onClick={markAllAsRead}
              >
                Đánh dấu tất cả đã đọc
              </button>
            )}
          </div>

          {/* Notification List */}
          <div className="notification-list">
            {loading ? (
              <div className="notification-loading">
                <div className="spinner"></div>
                <p>Đang tải...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <i className="bi bi-bell-slash"></i>
                <p>Chưa có thông báo nào</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const config = getNotificationConfig(notification.type);
                return (
                  <div
                    key={notification.id}
                    className={`notification-item ${!notification.is_read ? 'unread' : ''}`}
                    onClick={() => handleNotificationClick(notification)}
                    style={{ cursor: 'pointer' }} // ✅ Thêm cursor pointer
                  >
                    {/* Icon với màu sắc theo type */}
                    <div 
                      className="notification-icon"
                      style={{ 
                        color: config.color,
                        backgroundColor: config.bgColor 
                      }}
                    >
                      <i className={`bi ${config.icon}`}></i>
                    </div>

                    {/* Content */}
                    <div className="notification-content">
                      <p className="notification-message">
                        {notification.message}
                      </p>
                      <span className="notification-time">
                        {formatTime(notification.created_at)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="notification-actions">
                      {!notification.is_read && (
                        <button
                          className="mark-read-btn"
                          onClick={(e) => {
                            e.stopPropagation(); // ✅ Ngăn bubble up
                            markAsRead(notification.id);
                          }}
                          aria-label="Đánh dấu đã đọc"
                        >
                          <i className="bi bi-check2"></i>
                        </button>
                      )}
                      <button
                        className="delete-btn"
                        onClick={(e) => {
                          e.stopPropagation(); // ✅ Ngăn bubble up
                          deleteNotification(notification.id);
                        }}
                        aria-label="Xóa"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="notification-footer">
              <button 
                className="view-all-btn"
                onClick={() => {
                  navigate('/notifications');
                  setIsOpen(false);
                }}
              >
                Xem tất cả thông báo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { NOTIFICATION_CONFIG } from '../../constants/notificationTypes';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import '../../styles/admin/NotificationManagement.css'; 

const NotificationManagement = () => {
  const navigate = useNavigate();
  const { getToken, logout } = useAuth();
  
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterType, setFilterType] = useState('all');
  
  // State cho modal gửi thông báo
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendForm, setSendForm] = useState({
    message: '',
    type: 'system',
    actionUrl: '',
    targetUsers: 'all'
  });
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  // Token expired handler
  const handleTokenExpired = useCallback(() => {
    toast.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    logout();
    navigate('/login');
  }, [logout, navigate]);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();
      const response = await axios.get('http://localhost:5000/api/admin/notifications/all', {
        params: { page: currentPage, limit: 20, type: filterType },
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setNotifications(response.data.data);
        setTotalPages(response.data.totalPages);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        handleTokenExpired();
      } else {
        toast.error('Lỗi khi tải danh sách thông báo');
      }
    } finally {
      setLoading(false);
    }
  }, [currentPage, filterType, getToken, handleTokenExpired]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const token = getToken();
      const response = await axios.get('http://localhost:5000/api/admin/notifications/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [getToken]);

  // Fetch all users
  const fetchUsers = useCallback(async () => {
    try {
      const token = getToken();
      const response = await axios.get('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setAllUsers(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }, [getToken]);

  useEffect(() => {
    fetchNotifications();
    fetchStats();
  }, [fetchNotifications, fetchStats]);

  // Delete notification
  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa thông báo này?')) return;
    
    try {
      const token = getToken();
      await axios.delete(`http://localhost:5000/api/admin/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Đã xóa thông báo');
      fetchNotifications();
      fetchStats();
    } catch (error) {
      toast.error('Lỗi khi xóa thông báo');
    }
  };

  // Send bulk notification
  const handleSendNotification = async (e) => {
    e.preventDefault();
    
    if (!sendForm.message.trim()) {
      toast.error('Vui lòng nhập nội dung thông báo');
      return;
    }
    
    try {
      const token = getToken();
      let userIds;
      
      if (sendForm.targetUsers === 'all') {
        if (allUsers.length === 0) {
          await fetchUsers();
        }
        userIds = allUsers.map(u => u.id);
      } else {
        userIds = selectedUserIds;
      }
      
      if (userIds.length === 0) {
        toast.error('Vui lòng chọn người dùng');
        return;
      }
      
      const response = await axios.post(
        'http://localhost:5000/api/admin/notifications/send-bulk',
        {
          userIds,
          message: sendForm.message,
          type: sendForm.type,
          actionUrl: sendForm.actionUrl || null
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success(response.data.message);
        setShowSendModal(false);
        setSendForm({ message: '', type: 'system', actionUrl: '', targetUsers: 'all' });
        setSelectedUserIds([]);
        fetchNotifications();
        fetchStats();
      }
    } catch (error) {
      toast.error('Lỗi khi gửi thông báo');
    }
  };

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

  const getNotificationConfig = (type) => {
    return NOTIFICATION_CONFIG[type] || NOTIFICATION_CONFIG.system;
  };

  return (
    <div className="notification-management">
      {/* ✅ ĐỔI: page-header → nm-page-header */}
      <div className="nm-page-header">
        <h1>Quản lý Thông báo</h1>
        {/* ✅ ĐỔI: btn-send → nm-btn-send */}
        <button 
          className="nm-btn-send"
          onClick={() => {
            fetchUsers();
            setShowSendModal(true);
          }}
        >
          <i className="bi bi-send"></i> Gửi thông báo
        </button>
      </div>

      {/* Statistics */}
      {stats && (
        // ✅ ĐỔI: stats-grid → nm-stats-grid
        <div className="nm-stats-grid">
          {/* ✅ ĐỔI: stat-card → nm-stat-card */}
          <div className="nm-stat-card">
            <div className="nm-stat-icon" style={{ backgroundColor: '#e3f2fd' }}>
              <i className="bi bi-bell" style={{ color: '#1976d2' }}></i>
            </div>
            <div className="nm-stat-content">
              <h3>{stats.total}</h3>
              <p>Tổng thông báo</p>
            </div>
          </div>

          <div className="nm-stat-card">
            <div className="nm-stat-icon" style={{ backgroundColor: '#fff3e0' }}>
              <i className="bi bi-envelope-open" style={{ color: '#f57c00' }}></i>
            </div>
            <div className="nm-stat-content">
              <h3>{stats.unread}</h3>
              <p>Chưa đọc</p>
            </div>
          </div>

          <div className="nm-stat-card">
            <div className="nm-stat-icon" style={{ backgroundColor: '#e8f5e9' }}>
              <i className="bi bi-check-circle" style={{ color: '#388e3c' }}></i>
            </div>
            <div className="nm-stat-content">
              <h3>{stats.read}</h3>
              <p>Đã đọc</p>
            </div>
          </div>

          <div className="nm-stat-card">
            <div className="nm-stat-icon" style={{ backgroundColor: '#fce4ec' }}>
              <i className="bi bi-graph-up" style={{ color: '#c2185b' }}></i>
            </div>
            <div className="nm-stat-content">
              <h3>{stats.byType?.length || 0}</h3>
              <p>Loại thông báo</p>
            </div>
          </div>
        </div>
      )}

      {/* Filter */}
      {/* ✅ ĐỔI: filter-section → nm-filter-section */}
      <div className="nm-filter-section">
        <div className="nm-filter-tabs">
          <button 
            className={filterType === 'all' ? 'active' : ''}
            onClick={() => { setFilterType('all'); setCurrentPage(1); }}
          >
            Tất cả
          </button>
          <button 
            className={filterType === 'tour_approved' ? 'active' : ''}
            onClick={() => { setFilterType('tour_approved'); setCurrentPage(1); }}
          >
            Tour duyệt
          </button>
          <button 
            className={filterType === 'tour_rejected' ? 'active' : ''}
            onClick={() => { setFilterType('tour_rejected'); setCurrentPage(1); }}
          >
            Tour từ chối
          </button>
          <button 
            className={filterType === 'new_message' ? 'active' : ''}
            onClick={() => { setFilterType('new_message'); setCurrentPage(1); }}
          >
            Tin nhắn
          </button>
          <button 
            className={filterType === 'system' ? 'active' : ''}
            onClick={() => { setFilterType('system'); setCurrentPage(1); }}
          >
            Hệ thống
          </button>
        </div>
      </div>

      {/* Table */}
      {/* ✅ ĐỔI: notifications-table → nm-notifications-table */}
      <div className="nm-notifications-table">
        {loading ? (
          <div className="nm-loading-state">Đang tải...</div>
        ) : notifications.length === 0 ? (
          <div className="nm-empty-state">
            <i className="bi bi-bell-slash"></i>
            <p>Chưa có thông báo nào</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Loại</th>
                <th>Người nhận</th>
                <th>Nội dung</th>
                <th>Trạng thái</th>
                <th>Thời gian</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((notification) => {
                const config = getNotificationConfig(notification.type);
                return (
                  <tr key={notification.id}>
                    <td>
                      {/* ✅ ĐỔI: type-badge → nm-type-badge */}
                      <div className="nm-type-badge" style={{ 
                        backgroundColor: config.bgColor,
                        color: config.color 
                      }}>
                        <i className={`bi ${config.icon}`}></i>
                        <span>{config.title}</span>
                      </div>
                    </td>
                    <td>
                      {/* ✅ ĐỔI: user-info → nm-user-info */}
                      <div className="nm-user-info">
                        <strong>{notification.full_name || notification.username}</strong>
                        <small>ID: {notification.user_id}</small>
                      </div>
                    </td>
                    {/* ✅ ĐỔI: message-cell → nm-message-cell */}
                    <td className="nm-message-cell">{notification.message}</td>
                    <td>
                      {/* ✅ ĐỔI: status-badge → nm-status-badge */}
                      {notification.is_read ? (
                        <span className="nm-status-badge read">Đã đọc</span>
                      ) : (
                        <span className="nm-status-badge unread">Chưa đọc</span>
                      )}
                    </td>
                    <td>{formatTime(notification.created_at)}</td>
                    <td>
                      {/* ✅ ĐỔI: btn-delete → nm-btn-delete */}
                      <button 
                        className="nm-btn-delete"
                        onClick={() => handleDelete(notification.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        // ✅ ĐỔI: pagination → nm-pagination
        <div className="nm-pagination">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Trước
          </button>
          <span>Trang {currentPage} / {totalPages}</span>
          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Sau
          </button>
        </div>
      )}

      {/* Modal */}
      {showSendModal && (
        // ✅ ĐỔI: modal-overlay → nm-modal-overlay
        <div className="nm-modal-overlay" onClick={() => setShowSendModal(false)}>
          {/* ✅ ĐỔI: modal-content → nm-modal-content */}
          <div className="nm-modal-content" onClick={(e) => e.stopPropagation()}>
            {/* ✅ ĐỔI: modal-header → nm-modal-header */}
            <div className="nm-modal-header">
              <h2>Gửi thông báo</h2>
              <button onClick={() => setShowSendModal(false)}>×</button>
            </div>
            <form onSubmit={handleSendNotification}>
              {/* ✅ ĐỔI: form-group → nm-form-group */}
              <div className="nm-form-group">
                <label>Người nhận</label>
                <select 
                  value={sendForm.targetUsers}
                  onChange={(e) => setSendForm({ ...sendForm, targetUsers: e.target.value })}
                >
                  <option value="all">Tất cả người dùng</option>
                  <option value="selected">Chọn người dùng</option>
                </select>
              </div>

              {sendForm.targetUsers === 'selected' && (
                <div className="nm-form-group">
                  <label>Chọn người dùng</label>
                  <select 
                    multiple
                    value={selectedUserIds}
                    onChange={(e) => {
                      const values = Array.from(e.target.selectedOptions, opt => parseInt(opt.value));
                      setSelectedUserIds(values);
                    }}
                    style={{ height: '150px' }}
                  >
                    {allUsers.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.full_name || user.username} (ID: {user.id})
                      </option>
                    ))}
                  </select>
                  <small>Giữ Ctrl để chọn nhiều</small>
                </div>
              )}

              <div className="nm-form-group">
                <label>Loại thông báo</label>
                <select 
                  value={sendForm.type}
                  onChange={(e) => setSendForm({ ...sendForm, type: e.target.value })}
                >
                  <option value="system">Hệ thống</option>
                  <option value="tour_approved">Tour được duyệt</option>
                  <option value="tour_rejected">Tour bị từ chối</option>
                  <option value="new_message">Tin nhắn mới</option>
                </select>
              </div>

              <div className="nm-form-group">
                <label>Nội dung *</label>
                <textarea 
                  value={sendForm.message}
                  onChange={(e) => setSendForm({ ...sendForm, message: e.target.value })}
                  placeholder="Nhập nội dung thông báo..."
                  rows={4}
                  required
                />
              </div>

              <div className="nm-form-group">
                <label>Đường dẫn (optional)</label>
                <input 
                  type="text"
                  value={sendForm.actionUrl}
                  onChange={(e) => setSendForm({ ...sendForm, actionUrl: e.target.value })}
                  placeholder="/plan hoặc /user/my-tours"
                />
              </div>

              {/* ✅ ĐỔI: modal-actions → nm-modal-actions */}
              <div className="nm-modal-actions">
                <button type="button" onClick={() => setShowSendModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn-primary">
                  Gửi thông báo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
};

export default NotificationManagement;